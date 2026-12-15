import type { DatabasePing } from "@/domain/shared/ports/database-ping";
import { logger } from "@/lib/logger";
import { sql } from "./client";

export class PostgresPing implements DatabasePing {
  async ping(): Promise<void> {
    try {
      await sql`select 1`;
    } catch (error: unknown) {
      logger.warn("db.ping.failed", { error: error instanceof Error ? error.message : error });
      throw error;
    }
  }
}
