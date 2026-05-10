import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const databaseUrl =
  process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";

type GlobalWithDb = typeof globalThis & {
  axisSqlClient?: ReturnType<typeof postgres>;
};

const globalWithDb = globalThis as GlobalWithDb;

export const sqlClient =
  globalWithDb.axisSqlClient ??
  postgres(databaseUrl, {
    max: 5,
    prepare: false
  });

if (process.env.NODE_ENV !== "production") {
  globalWithDb.axisSqlClient = sqlClient;
}

export const db = drizzle(sqlClient, { schema });
