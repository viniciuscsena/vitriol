import { describe, expect, it } from "vitest";
import { createLogger, redact } from "./logger";

describe("redact", () => {
  it("replaces sensitive keys at any depth", () => {
    const input = { user: { email: "a@b.c", password: "secret", nested: { cpf: "123" } } };
    expect(redact(input)).toEqual({
      user: { email: "a@b.c", password: "[REDACTED]", nested: { cpf: "[REDACTED]" } },
    });
  });

  it("walks arrays", () => {
    expect(redact([{ authorization: "Bearer x" }])).toEqual([{ authorization: "[REDACTED]" }]);
  });

  it("leaves primitives untouched", () => {
    expect(redact("plain")).toBe("plain");
    expect(redact(42)).toBe(42);
    expect(redact(null)).toBeNull();
  });
});

describe("createLogger", () => {
  it("writes one JSON line per call with ts, level and msg", () => {
    const lines: string[] = [];
    const log = createLogger({
      level: "info",
      sink: (l) => lines.push(l),
      now: () => new Date("2026-01-01T00:00:00.000Z"),
    });
    log.info("hello", { requestId: "r1" });
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "")).toEqual({
      ts: "2026-01-01T00:00:00.000Z",
      level: "info",
      msg: "hello",
      requestId: "r1",
    });
  });

  it("drops entries below the configured level", () => {
    const lines: string[] = [];
    const log = createLogger({ level: "warn", sink: (l) => lines.push(l) });
    log.debug("no");
    log.info("no");
    log.warn("yes");
    log.error("yes");
    expect(lines).toHaveLength(2);
  });

  it("redacts context before writing", () => {
    const lines: string[] = [];
    const log = createLogger({ level: "debug", sink: (l) => lines.push(l) });
    log.debug("login", { password: "hunter2" });
    expect(lines[0]).not.toContain("hunter2");
    expect(lines[0]).toContain("[REDACTED]");
  });
});
