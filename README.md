# Vitriol

Internal management system for Vitriol, a product distribution company: products and
simple stock, customers, **versioned quotes with PDF export**, and sales orders.

Everything runs on one Linux box with `docker compose` (Caddy + Next.js + Postgres).

## Quick start (local)

```
pnpm install
cp .env.example .env.local
pnpm db:up            # Postgres 16 in Docker (needs Docker Desktop running)
pnpm db:migrate       # apply migrations (none yet in Phase 0)
pnpm dev              # http://localhost:3000
curl http://localhost:3000/api/health
```

Quality gates: `pnpm typecheck && pnpm test && pnpm biome:check`.

## Full stack locally (production topology)

```
cp .env.example .env   # APP_DOMAIN=http://localhost keeps Caddy on plain HTTP
docker compose up -d --build
curl http://localhost/api/health
```

## Documentation

| Audience | Where |
|---|---|
| Project creator | [docs/for-creator/](./docs/for-creator/) — accounts, costs, roadmap |
| Team members | [docs/for-team/](./docs/for-team/) — architecture, data model, API, security, ops |
| Claude Code sessions | [docs/for-claude/](./docs/for-claude/) — context, decisions, working agreements, session log |
| Index | [docs/00-INDEX.md](./docs/00-INDEX.md) |

## Stack

Next.js 15 · React 19 · TypeScript · Tailwind v4 · shadcn/ui · Postgres 16 · Drizzle ·
Vitest · Playwright · Biome · pnpm · Docker · Caddy
