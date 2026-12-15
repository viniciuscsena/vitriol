# CONTEXT — load this first

You are Claude Code working on **Vitriol**: the internal management system of Vitriol, a
product distribution company owned by the user's brother.

**If this is a new session:** before writing any code, read `DECISIONS.md` and
`WORKING-AGREEMENTS.md` in this folder, then the top entry of `SESSION-LOG.md`, and ask the
user what today's focus is.

---

## Project one-liner

A web system where the company registers products, customers and stock, builds **quotes**
(orçamentos) for customers, exports them as **PDF**, renegotiates them as new **versions**,
and turns an approved version into a **sales order** that moves stock.

---

## The user

Backend-focused senior engineer. Stack expertise: **Java, Spring, enterprise cloud**.
Limited experience with the JavaScript/TypeScript ecosystem and frontend frameworks.

Implications for how you interact:

- Explain frontend/JS concepts when introducing them; use enterprise analogies
  (e.g. "Zod is to TypeScript what Bean Validation is to Java", "Drizzle is closer to jOOQ
  than to Hibernate").
- Respect his architectural intuitions on the backend — they are strong.
- He is doing this with Claude Code as the primary implementation force. He reviews,
  guides, and decides; Claude writes the code.
- Converse in pt-BR; write everything in the repo in English.

The **end user** is his brother (company owner), later the company's salespeople. Neither is
technical. Screens are in Portuguese and must be obvious.

---

## Stack (decided — see ADR-001, ADR-003, ADR-004)

```
App:         Next.js 15 + React 19 + TypeScript + Tailwind v4 + shadcn/ui
API:         Next.js Route Handlers with Clean Architecture
Database:    Postgres 16 in Docker, Drizzle ORM, drizzle-kit migrations
Auth:        own — argon2id + server-side sessions + httpOnly cookie
PDF:         @react-pdf/renderer, rendered on the server
Testing:     Vitest + Testing Library + Playwright
Linting:     Biome
Package:     pnpm
Runtime:     docker compose (Caddy + app + Postgres) on one Linux box
CI:          GitHub Actions (typecheck, test, lint, build)
```

Cost target: one small VPS/EC2-class machine plus a domain. No managed services.

---

## Architecture principles

### Backend: Clean Architecture with a PURE domain core

```
src/domain/         ← zero framework imports (EVER)
src/application/    ← use cases, orchestration, in-memory fakes for tests
src/infrastructure/ ← adapters: Drizzle repositories, argon2, PDF
src/app/api/        ← thin HTTP controllers
```

**The domain layer is sacred.** No `next`, `react`, `drizzle-orm`, `postgres`, `console.*`,
`Date.now()`, `process.env` inside it. This layer is what would migrate to Spring Boot if the
company ever outgrows the box. Keep it portable.

### Frontend

Server Components by default, client components only where interaction demands it.
Pages receive data through use cases (server side) or call `/api/*`; they never import
infrastructure.

### Money, quantities, time

- Money: integer cents, `Money` value object (Phase 2).
- Quantities: integer in the product's smallest unit, with a per-product `unitScale` (Phase 2).
- Time: `timestamptz` in the DB, `Date` in TS, displayed in America/Sao_Paulo.

---

## Key decisions already made

See `DECISIONS.md` for the full ADR log. Highlights:

1. One cheap box, Next.js full-stack, no managed services (ADR-001)
2. Clean Architecture with portable domain (ADR-002)
3. Own auth with roles `admin` and `salesperson` from day one (ADR-003)
4. Postgres in Docker with Drizzle; SQLite kept as a fallback to revisit (ADR-004)
5. Quotes are versioned; approval produces a sales order and stock movements (ADR-005)
6. English in the repo, Portuguese in the UI and in conversation (ADR-006)

---

## What's built, what's not

**Phase 0 (2026-12-14):** scaffold, tooling, docker compose, CI, docs, agents, health check.
No tables, no auth, no screens beyond a placeholder home.

See [docs/for-creator/03-development-roadmap.md](../for-creator/03-development-roadmap.md).

---

## Open product questions (ask before building the related phase)

- Exact fields of the quote PDF the brother sends today (taxes, freight, validity, payment
  terms, discount per item vs total). He is going to provide a sample.
- Whether salespeople see only their own quotes or all of them.
- Whether products need variants (size, colour) or a flat SKU list is enough.
- Price lists per customer or per volume — not in the MVP unless he asks.

---

## Documentation map

```
docs/
├── 00-INDEX.md
├── for-creator/   — instructions for the user (accounts, costs, roadmap, warnings, backlog)
├── for-team/      — technical documentation (architecture, data model, API, security, ops)
└── for-claude/    — you are here (CONTEXT, DECISIONS, WORKING-AGREEMENTS, SESSION-LOG)
```
