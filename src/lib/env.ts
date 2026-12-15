import { z } from "zod";

/**
 * Single place that reads process.env. Everything else receives values from here,
 * so a missing variable fails loudly at startup instead of deep inside a request.
 */
const envSchema = z.object({
  VITRIOL_DATABASE_URL: z.string().url(),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

export function getEnv(): Env {
  if (!cached) {
    cached = envSchema.parse(process.env);
  }
  return cached;
}
