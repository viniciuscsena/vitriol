import type { DatabasePing } from "@/domain/shared/ports/database-ping";

export class FakeDatabasePing implements DatabasePing {
  constructor(private healthy = true) {}

  setHealthy(value: boolean): void {
    this.healthy = value;
  }

  async ping(): Promise<void> {
    if (!this.healthy) {
      throw new Error("database unreachable");
    }
  }
}
