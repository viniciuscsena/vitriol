# Session Log

Running log of development sessions. Most recent session at the top.
Each entry is a compact changelog of decisions made, work done, and open questions.

---

## 2026-12-14 — Session 01: Phase 0 foundations

### Summary

First session. Vini described the project (internal system for Vitriol, his brother's
distribution company: registries, versioned quotes with PDF, sales orders with simple stock)
and asked for the development ecosystem from his other repositories (passar-me, Let-Player)
to be reproduced here. We agreed on a cheap, manual stack: one Linux box running Caddy,
Next.js and Postgres under docker compose, own auth, Drizzle. The repository was scaffolded
with tooling, CI, compose files, docs, Claude agents and a health-check endpoint that proves
the use-case → port → adapter chain.

### Decisions made

- ADR-001 single box with docker compose; Spring Boot rejected for the MVP.
- ADR-002 Clean Architecture with portable domain.
- ADR-003 own auth (argon2id, DB sessions, roles `admin`/`salesperson` from day one).
- ADR-004 Postgres + Drizzle; SQLite to revisit when the machine is chosen.
- ADR-005 versioned quotes; approval creates a sales order and stock movements.
- ADR-006 English in repo, Portuguese in UI and conversation.
- Hosting provider (EC2 vs Lightsail vs other) deferred to Phase 6.
- Maestri canvas not used for now; only `.claude/agents`.

### Work done

- Scaffold: Next.js 15, React 19, TypeScript strict, Tailwind v4, Biome 2, Vitest 3, Playwright.
- `docker-compose.dev.yml` (Postgres only) and `docker-compose.yml` (Caddy + app + Postgres),
  multi-stage `Dockerfile` with a bundled migration runner, `deploy/Caddyfile`,
  `deploy/backup.sh`, `deploy/entrypoint.sh`.
- `src/lib/logger.ts` (structured JSON, key redaction) with tests; `src/lib/env.ts`.
- `Clock` and `DatabasePing` ports, `CheckHealthUseCase` with tests on fakes, `PostgresPing`
  adapter, `GET /api/health`.
- GitHub Actions CI: biome, typecheck, test, build.
- `CLAUDE.md`, `.claude/agents/{implementer,doc-scribe}.md`, `.claude/settings.json`.
- `docs/` tree: for-claude, for-team, for-creator.

### Verified

- `pnpm typecheck`, `pnpm test` (8 tests), `pnpm biome:check`, `pnpm build` green locally.
- `GET /api/health` → 200 `ok` with the dev Postgres up, 503 `degraded` with it stopped.
- Production image built; full stack (`docker compose up`) answered `ok` through Caddy on
  `http://localhost`, with the migration runner reporting "no migrations yet".

### Gotchas found (now documented)

- The machine has a global `DATABASE_URL` (passar-me's). Next.js does not let `.env.local`
  override it, so the app reads `VITRIOL_DATABASE_URL`. Prefix every Vitriol env var.
- Caddy with a bare `localhost` serves HTTPS with a local cert and redirects HTTP (308);
  `APP_DOMAIN=http://localhost` is what gives plain HTTP for local tests.
- Both compose files defaulted to the same project name and shared the `postgres`
  container; they now declare `name: vitriol-dev` and `name: vitriol`.
- Next.js standalone output needs symlinks, which Windows forbids without developer mode;
  `next.config.ts` enables it only off-Windows (the Dockerfile builds on Linux).

### Delegation

- Nothing delegated: first session, no pattern yet for Sonnet to copy. Opus wrote everything.

### Open items (carry to next session)

- [ ] Vini to collect a sample quote (PDF/Excel) his brother sends today — needed for Phase 3/4.
- [ ] Decide whether salespeople see only their own quotes (affects Phase 1 authorization).
- [ ] Phase 1: `users` + `sessions` migrations, login/logout, admin user management.

### Current phase

Phase 0 — Foundations. Scaffold complete; verification results are in the PR description.
