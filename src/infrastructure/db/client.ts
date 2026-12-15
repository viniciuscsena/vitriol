import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

/**
 * One connection pool per process. Next.js reloads modules in dev, so the pool
 * is cached on globalThis to avoid leaking connections on every hot reload.
 */
const globalForDb = globalThis as unknown as { __vitriolSql?: ReturnType<typeof postgres> };

function createSql() {
  return postgres(getEnv().VITRIOL_DATABASE_URL, { max: 10, idle_timeout: 20, connect_timeout: 5 });
}

export const sql = globalForDb.__vitriolSql ?? createSql();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__vitriolSql = sql;
}

export const db = drizzle(sql, { schema });
export type Db = typeof db;
