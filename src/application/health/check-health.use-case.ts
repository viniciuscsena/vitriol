import type { Clock } from "@/domain/shared/ports/clock";
import type { DatabasePing } from "@/domain/shared/ports/database-ping";

export type HealthStatus = "ok" | "degraded";

export interface HealthReport {
  status: HealthStatus;
  checkedAt: Date;
  database: "up" | "down";
}

export class CheckHealthUseCase {
  constructor(
    private readonly db: DatabasePing,
    private readonly clock: Clock,
  ) {}

  async execute(): Promise<HealthReport> {
    const checkedAt = this.clock.now();
    try {
      await this.db.ping();
      return { status: "ok", checkedAt, database: "up" };
    } catch {
      return { status: "degraded", checkedAt, database: "down" };
    }
  }
}
