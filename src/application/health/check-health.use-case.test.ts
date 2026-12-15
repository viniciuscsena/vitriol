import { describe, expect, it } from "vitest";
import { FakeClock } from "@/application/testing/fake-clock";
import { FakeDatabasePing } from "@/application/testing/fake-database-ping";
import { CheckHealthUseCase } from "./check-health.use-case";

describe("CheckHealthUseCase", () => {
  const at = new Date("2026-12-14T12:00:00.000Z");

  it("reports ok when the database answers", async () => {
    const useCase = new CheckHealthUseCase(new FakeDatabasePing(true), new FakeClock(at));
    await expect(useCase.execute()).resolves.toEqual({
      status: "ok",
      checkedAt: at,
      database: "up",
    });
  });

  it("reports degraded instead of throwing when the database is down", async () => {
    const useCase = new CheckHealthUseCase(new FakeDatabasePing(false), new FakeClock(at));
    await expect(useCase.execute()).resolves.toEqual({
      status: "degraded",
      checkedAt: at,
      database: "down",
    });
  });
});
