import crypto from "node:crypto";
import { createClient, type RedisClientType } from "redis";
import type { QuotationCustomer, QuotationItem, QuotationSession } from "../types/quotation.js";

const SESSION_TTL_MS = 30 * 60 * 1000;
const SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000;
const SESSION_KEY_PREFIX = "axis:discord:quotation-session:";
const USER_KEY_PREFIX = "axis:discord:quotation-sessions:user:";

const sessions = new Map<string, QuotationSession>();

let redis: RedisClientType | undefined;
let redisReady = false;

function now() {
  return Date.now();
}

function sessionKey(sessionId: string) {
  return `${SESSION_KEY_PREFIX}${sessionId}`;
}

function userKey(userId: string) {
  return `${USER_KEY_PREFIX}${userId}`;
}

function isExpired(session: QuotationSession) {
  return session.createdAt < now() - SESSION_TTL_MS;
}

function pruneExpiredSessions() {
  for (const [sessionId, session] of sessions.entries()) {
    if (isExpired(session)) {
      sessions.delete(sessionId);
    }
  }
}

async function withRedis<T>(operation: (client: RedisClientType) => Promise<T>) {
  if (!redis || !redisReady) return undefined;

  try {
    return await operation(redis);
  } catch (error) {
    redisReady = false;
    console.error("Redis session store unavailable; falling back to memory.", error);
    return undefined;
  }
}

async function saveSession(session: QuotationSession) {
  sessions.set(session.id, session);

  await withRedis(async (client) => {
    await client.setEx(sessionKey(session.id), SESSION_TTL_SECONDS, JSON.stringify(session));
    await client.sAdd(userKey(session.userId), session.id);
    await client.expire(userKey(session.userId), SESSION_TTL_SECONDS);
  });
}

async function readSession(sessionId: string) {
  pruneExpiredSessions();

  const cached = sessions.get(sessionId);
  if (cached && !isExpired(cached)) return cached;

  const raw = await withRedis((client) => client.get(sessionKey(sessionId)));
  if (!raw) return undefined;

  try {
    const session = JSON.parse(raw) as QuotationSession;
    if (isExpired(session)) {
      sessions.delete(sessionId);
      return undefined;
    }

    sessions.set(session.id, session);
    return session;
  } catch (error) {
    console.error("Could not parse persisted quotation session.", error);
    return undefined;
  }
}

export async function initQuotationSessionStore(redisUrl?: string) {
  if (!redisUrl) {
    console.log("Quotation sessions using in-memory store.");
    return;
  }

  redis = createClient({ url: redisUrl });
  redis.on("ready", () => {
    redisReady = true;
  });
  redis.on("end", () => {
    redisReady = false;
  });
  redis.on("error", (error) => {
    redisReady = false;
    console.error("Redis session store error.", error);
  });

  try {
    await redis.connect();
    redisReady = true;
    console.log("Quotation sessions using Redis store.");
  } catch (error) {
    redisReady = false;
    console.error("Could not connect to Redis session store; using in-memory fallback.", error);
  }
}

export async function createQuotationSession(input: {
  channelId: string;
  contactPhone: string;
  customer: QuotationCustomer;
  guildId: string | null;
  userId: string;
  username: string;
}) {
  pruneExpiredSessions();
  await deleteQuotationSessionsForUser(input.userId);

  const session: QuotationSession = {
    channelId: input.channelId,
    contactPhone: input.contactPhone,
    createdAt: now(),
    customer: input.customer,
    guildId: input.guildId,
    id: crypto.randomUUID().slice(0, 8),
    items: [],
    notes: "",
    userId: input.userId,
    username: input.username
  };

  await saveSession(session);
  return session;
}

export async function getQuotationSession(sessionId: string) {
  return readSession(sessionId);
}

export async function deleteQuotationSession(sessionId: string) {
  const session = await readSession(sessionId);
  sessions.delete(sessionId);

  await withRedis(async (client) => {
    await client.del(sessionKey(sessionId));
    if (session) {
      await client.sRem(userKey(session.userId), sessionId);
    }
  });
}

export async function deleteQuotationSessionsForUser(userId: string) {
  for (const [sessionId, session] of sessions.entries()) {
    if (session.userId === userId) {
      sessions.delete(sessionId);
    }
  }

  const redisSessionIds = await withRedis((client) => client.sMembers(userKey(userId)));
  if (!redisSessionIds?.length) return;

  await withRedis(async (client) => {
    await client.del(redisSessionIds.map(sessionKey));
    await client.del(userKey(userId));
  });
}

export async function addQuotationItem(sessionId: string, item: Omit<QuotationItem, "id">) {
  const session = await getQuotationSession(sessionId);
  if (!session) return undefined;

  const newItem: QuotationItem = {
    ...item,
    id: crypto.randomUUID().slice(0, 8)
  };

  session.items.push(newItem);
  await saveSession(session);
  return newItem;
}

export async function removeQuotationItem(sessionId: string, itemId: string) {
  const session = await getQuotationSession(sessionId);
  if (!session) return false;

  const originalLength = session.items.length;
  session.items = session.items.filter((item) => item.id !== itemId);

  if (session.items.length !== originalLength) {
    await saveSession(session);
    return true;
  }

  return false;
}
