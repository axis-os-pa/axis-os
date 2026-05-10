import crypto from "node:crypto";
import type { QuotationCustomer, QuotationItem, QuotationSession } from "../types/quotation.js";

const SESSION_TTL_MS = 30 * 60 * 1000;
const sessions = new Map<string, QuotationSession>();
const pendingItems = new Map<
  string,
  {
    createdAt: number;
    notes: string;
    productId: string;
    quantity: number;
    sessionId: string;
  }
>();

function now() {
  return Date.now();
}

function pruneExpiredSessions() {
  const expiresBefore = now() - SESSION_TTL_MS;

  for (const [sessionId, session] of sessions.entries()) {
    if (session.createdAt < expiresBefore) {
      sessions.delete(sessionId);
    }
  }

  for (const [pendingId, pendingItem] of pendingItems.entries()) {
    if (pendingItem.createdAt < expiresBefore) {
      pendingItems.delete(pendingId);
    }
  }
}

export function createQuotationSession(input: {
  channelId: string;
  contactPhone: string;
  customer: QuotationCustomer;
  guildId: string | null;
  userId: string;
  username: string;
}) {
  pruneExpiredSessions();
  deleteQuotationSessionsForUser(input.userId);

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

  sessions.set(session.id, session);
  return session;
}

export function getQuotationSession(sessionId: string) {
  pruneExpiredSessions();
  return sessions.get(sessionId);
}

export function deleteQuotationSession(sessionId: string) {
  sessions.delete(sessionId);
}

export function deleteQuotationSessionsForUser(userId: string) {
  for (const [sessionId, session] of sessions.entries()) {
    if (session.userId === userId) {
      sessions.delete(sessionId);
    }
  }

  for (const [pendingId, pendingItem] of pendingItems.entries()) {
    const session = sessions.get(pendingItem.sessionId);
    if (!session || session.userId === userId) {
      pendingItems.delete(pendingId);
    }
  }
}

export function addQuotationItem(sessionId: string, item: Omit<QuotationItem, "id">) {
  const session = getQuotationSession(sessionId);
  if (!session) return undefined;

  const newItem: QuotationItem = {
    ...item,
    id: crypto.randomUUID().slice(0, 8)
  };

  session.items.push(newItem);
  return newItem;
}

export function removeQuotationItem(sessionId: string, itemId: string) {
  const session = getQuotationSession(sessionId);
  if (!session) return false;

  const originalLength = session.items.length;
  session.items = session.items.filter((item) => item.id !== itemId);
  return session.items.length !== originalLength;
}

export function createPendingQuotationItem(input: {
  notes: string;
  productId: string;
  quantity: number;
  sessionId: string;
}) {
  pruneExpiredSessions();

  const id = crypto.randomUUID().slice(0, 8);
  pendingItems.set(id, {
    ...input,
    createdAt: now()
  });
  return id;
}

export function consumePendingQuotationItem(pendingItemId: string) {
  pruneExpiredSessions();

  const pendingItem = pendingItems.get(pendingItemId);
  if (!pendingItem) return undefined;

  pendingItems.delete(pendingItemId);
  return pendingItem;
}
