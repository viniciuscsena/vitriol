import { defineConfig } from "drizzle-kit";

// drizzle-kit reads VITRIOL_DATABASE_URL from the environment. Load .env.local manually
// when running locally: `set -a && . ./.env.local && set +a` (bash) or use the
// pnpm scripts, which go through tsx with dotenv-style loading in migrate.ts.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/infrastructure/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.VITRIOL_DATABASE_URL ?? "postgresql://vitriol:vitriol@localhost:5432/vitriol",
  },
  strict: true,
  verbose: true,
});
