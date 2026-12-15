/**
 * Applies pending SQL migrations from ./drizzle. Run with `pnpm db:migrate`.
 * Used both locally and inside the production container before the app starts.
 */
import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { logger } from "@/lib/logger";

const MIGRATIONS_FOLDER = "./drizzle";

async function main() {
  const url = process.env.VITRIOL_DATABASE_URL;
  if (!url) {
    throw new Error("VITRIOL_DATABASE_URL is not set");
  }
  if (!existsSync(`${MIGRATIONS_FOLDER}/meta/_journal.json`)) {
    logger.info("db.migrate.skipped", { reason: "no migrations generated yet" });
    return;
  }
  const sql = postgres(url, { max: 1 });
  try {
    await migrate(drizzle(sql), { migrationsFolder: MIGRATIONS_FOLDER });
    logger.info("db.migrate.done");
  } finally {
    await sql.end();
  }
}

main().catch((error: unknown) => {
  logger.error("db.migrate.failed", { error: error instanceof Error ? error.message : error });
  process.exit(1);
});
