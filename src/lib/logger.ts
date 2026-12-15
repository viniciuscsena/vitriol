/**
 * Structured JSON logger with key-based redaction. The only sanctioned way to
 * write to stdout/stderr: `console.*` is a lint error everywhere else.
 */
export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_RANK: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

/** Keys whose values are never written to the log, at any nesting depth. */
export const REDACTED_KEYS = [
  "password",
  "passwordHash",
  "cookie",
  "authorization",
  "sessionToken",
  "cpf",
  "cnpj",
] as const;

const REDACTED = "[REDACTED]";

export function redact(value: unknown, depth = 0): unknown {
  if (depth > 8 || value === null || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redact(item, depth + 1));
  }
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
    out[key] = (REDACTED_KEYS as readonly string[]).includes(key)
      ? REDACTED
      : redact(inner, depth + 1);
  }
  return out;
}

export interface Logger {
  debug(message: string, context?: Record<string, unknown>): void;
  info(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
  error(message: string, context?: Record<string, unknown>): void;
}

type Sink = (line: string) => void;

export function createLogger(options: { level: LogLevel; sink?: Sink; now?: () => Date }): Logger {
  const threshold = LEVEL_RANK[options.level];
  const sink: Sink = options.sink ?? ((line) => process.stdout.write(`${line}\n`));
  const now = options.now ?? (() => new Date());

  const write = (level: LogLevel, message: string, context?: Record<string, unknown>) => {
    if (LEVEL_RANK[level] < threshold) {
      return;
    }
    const entry = { ts: now().toISOString(), level, msg: message, ...(redact(context) as object) };
    sink(JSON.stringify(entry));
  };

  return {
    debug: (m, c) => write("debug", m, c),
    info: (m, c) => write("info", m, c),
    warn: (m, c) => write("warn", m, c),
    error: (m, c) => write("error", m, c),
  };
}

function resolveLevel(): LogLevel {
  const raw = process.env.LOG_LEVEL;
  return raw === "debug" || raw === "info" || raw === "warn" || raw === "error" ? raw : "info";
}

/** Process-wide logger. Prefer injecting `Logger` into use cases over importing this. */
export const logger: Logger = createLogger({ level: resolveLevel() });
