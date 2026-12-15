# CLAUDE.md — project instructions

**This file is auto-loaded by Claude Code in every session. Read it first.**

---

## What this project is

**Vitriol** — internal management system for Vitriol, a product distribution company
(the user's brother's business). Registries (products, customers, stock), **quotes with
versions and PDF export**, and sales orders that move stock. Web app with ordinary login,
used by the company owner today and by salespeople later.

## At the start of every session

1. Read `docs/for-claude/CONTEXT.md` (full project context)
2. Read `docs/for-claude/WORKING-AGREEMENTS.md` (non-negotiable rules)
3. Read `docs/for-claude/SESSION-LOG.md` (latest session — current phase and open items)
4. Skim `docs/for-claude/DECISIONS.md`; read it in full before proposing a structural change
5. Check `docs/for-creator/03-development-roadmap.md` for the current phase
6. **Ask the user which feature/phase is today's focus.** Never start coding on assumption.
7. Produce a **written plan** — files, tests, migrations, what is delegated to which model —
   and get explicit confirmation before writing code

## At the end of every session

Two things must happen before the conversation closes.

### 1. Update SESSION-LOG

Prepend a new entry to `docs/for-claude/SESSION-LOG.md` (most recent at top):

```markdown
## YYYY-MM-DD — Session NN: <short title>

### Summary
One paragraph describing what happened in the session.

### Decisions made
- Bullet list of architectural or product decisions, referencing ADRs if applicable.

### Work done
- Bullet list of code written, files created, infra configured, etc.

### Delegation
- What was delegated to Sonnet/Haiku, and what Opus kept and reviewed.

### Open items (carry to next session)
- [ ] Uncompleted tasks or follow-ups

### Current phase
Phase N — <name>. <one sentence on status>.
```

Keep each entry compact — it is context for future sessions, not a diary.
Commit with message: `docs: session log YYYY-MM-DD`

### 2. Update durable docs

For every change that affects how the system works, update the doc that owns it:

| Change | Doc to update |
|---|---|
| New table, column, or schema change | `docs/for-team/07-data-model.md` |
| New or changed API route | `docs/for-team/08-api-contract.md` |
| New architectural decision | `docs/for-claude/DECISIONS.md` (new ADR) |
| New external account or integration | `docs/for-creator/01-external-accounts.md` |
| New env var | `.env.example` + `docs/for-team/12-deployment.md` |
| New pattern or convention | `docs/for-team/05-backend-clean-architecture.md` or `06-frontend-patterns.md` |
| New security-relevant control | `docs/for-team/09-security.md` |
| New operational procedure (backup, restore, deploy) | `docs/for-team/13-operations-runbook.md` |
| Phase status changed | `docs/for-creator/03-development-roadmap.md` |

`SESSION-LOG.md` is the *what happened*; the team docs are the *what is true now*.
Both must move forward. Commit doc updates separately from code where it makes the
diff cleaner — message style: `docs: <section> — <what changed>`.

## Critical rules (from WORKING-AGREEMENTS.md — summary)

- **Domain layer is pure.** `src/domain/**` has zero framework imports. No `next`, `react`,
  `drizzle-orm`, `postgres`, `process.env`, `Date.now()`, `console.*`. Inject a `Clock`.
- **Dependency direction is inward only.** `application` imports `domain`; never `infrastructure`.
- **Frontend never touches the database.** Pages and components call `/api/*` or receive
  data from a Server Component that goes through a use case.
- **Money is integer cents.** Never float reais. Quantities are integers in the product's unit scale.
- **All code and docs in English.** User-facing strings in `src/presentation/shared/i18n/pt-BR.ts`.
- **No `any`.** No `console.*` (use `logger` from `src/lib/logger.ts`). No `dangerouslySetInnerHTML`.
- **Tests are mandatory.** Every use case has a unit test on in-memory fakes. Domain ≥90% coverage.
- **Never edit an applied migration.** Generate a new one with `pnpm db:generate`.
- **Never log PII or secrets.** The logger redacts known keys; do not bypass it.
- **Quote versions are immutable once sent.** Renegotiation creates a new version.
- **Stock is derived from movements.** Never update a stock quantity column by hand.

## Standard workflow

```
plan → user confirms → code → pnpm typecheck → pnpm test → pnpm biome:check
     → Opus reviews the diff → show the user → commit → push → gh pr create
     → SESSION-LOG + durable docs
```

Schema changes: edit `src/infrastructure/db/schema/*.ts`, run `pnpm db:generate` (produces SQL
under `drizzle/`), review the SQL, apply locally with `pnpm db:migrate`, update
`docs/for-team/07-data-model.md`.

## Delegation — Opus plans, Sonnet and Haiku execute

Opus owns the conversation, the plan, architecture, review, and the final diff. Execution is
delegated to cheaper models through the Agent tool. The saving is mostly indirect: a
subagent's file reads die with the subagent instead of inflating the main context.

### Delegate when

- The task touches ≥3 files, **or**
- It is mechanical given a precise plan (templates, tests, doc updates, refactor-by-pattern), **or**
- It is a broad search whose file dumps would bloat the main context.

Below that bar, do it directly. A subagent starts cold and re-reads `CLAUDE.md` and
`WORKING-AGREEMENTS.md`, so delegating a two-line edit costs more total tokens.

### Never delegate

- `src/domain/**` — the purity rules are exactly what a cheaper model gets wrong.
- Migrations and anything under `drizzle/` or `src/infrastructure/db/schema/`.
- Authentication, sessions, password hashing, anything touching secrets or env vars.
- The quote state machine and the stock movement logic (money and stock correctness).
- ADRs and architectural decisions.
- The final read of the diff before commit. Opus reads it.

### The handoff contract

A task is delegable only if the prompt carries all five:

1. Exact paths of the files to create and modify.
2. Exact exported signatures, or the existing file to copy the shape of.
3. The tests to write, by case name.
4. Acceptance: `pnpm typecheck`, `pnpm test`, `pnpm biome:check` all clean.
5. The standing rule: *"If you hit a decision this prompt does not answer, stop and report.
   Do not decide it yourself."*

If the plan cannot be written that precisely, it is not ready to delegate — Opus does it.

### Agents

| Agent | Model | For |
|---|---|---|
| `implementer` | Sonnet | Code + tests from a file-level plan |
| `doc-scribe` | Sonnet | SESSION-LOG, roadmap checkboxes, ADR formatting |
| `Explore` (built-in) | Haiku | Read-only search fan-out |

**Before spawning any agent, run `git fetch && git status`.** Agents pin their base at spawn
time, so a stale local branch produces a diff against the wrong base.

## Stack

- Next.js 15 + React 19 + TypeScript + Tailwind v4 + shadcn/ui
- Postgres 16 in Docker + Drizzle ORM (migrations generated by drizzle-kit)
- Own authentication: argon2id password hashes, server-side sessions, httpOnly cookie
- PDF: `@react-pdf/renderer` on the server (Phase 4)
- Vitest + Testing Library + Playwright
- Biome (formatter + linter), pnpm
- Deploy: docker compose (Caddy + app + Postgres) on a single Linux box; provider decided in Phase 6

## Architecture

```
src/domain/         ← pure TypeScript, no frameworks (portable to Java)
src/application/    ← use cases depending on domain ports; in-memory fakes in application/testing
src/infrastructure/ ← adapters: Drizzle repositories, argon2, PDF renderer
src/app/api/        ← Next.js Route Handlers (thin HTTP controllers)
src/app/*           ← Next.js pages (Server Components by default)
src/presentation/   ← shared UI, components, i18n
src/lib/            ← env, logger, clock, composition helpers
```

Dependency direction: **inward only.** Never break this.

## Commands

```
pnpm db:up          # start local Postgres (docker-compose.dev.yml)
pnpm dev            # Next.js with Turbopack on :3000
pnpm db:generate    # drizzle-kit generate → drizzle/*.sql
pnpm db:migrate     # apply pending migrations
pnpm typecheck && pnpm test && pnpm biome:check
docker compose up -d --build   # full stack (Caddy + app + Postgres), production topology
```

## Documentation

- `docs/00-INDEX.md` — master index
- `docs/for-claude/CONTEXT.md` — load first in any session
- `docs/for-team/03-architecture.md` — system design
- `docs/for-team/07-data-model.md` — schema
- `docs/for-team/08-api-contract.md` — HTTP contract
- `docs/for-team/13-operations-runbook.md` — deploy, backup, restore

## Don't do these things

- Don't suggest managed services (Supabase, Vercel, RDS) — the whole point is one cheap box.
- Don't suggest microservices, Redux, ORM-agnostic abstractions over Drizzle, or custom frameworks.
- Don't mix server-only code with `'use client'` code (secrets leak this way).
- Don't use server actions for business logic — Route Handlers keep the contract explicit.
- Don't add new dependencies without flagging it.
- Don't skip tests to "ship faster."
- Don't import `drizzle-orm` or `postgres` inside `src/domain` or `src/application`.
- Don't commit real customer, product or price data. Fictional seeds only.

## The user

Refer to him as **Vini the Creator**.

Senior backend engineer, Java/Spring/enterprise cloud background. Limited familiarity with the
JS/TS frontend ecosystem. Using Claude Code as primary implementation partner. Wants solid
fundamentals (Clean Architecture, tests, security) without startup-style over-engineering.

When introducing JS/TS concepts new to him, use enterprise analogies. When he pushes back on
a simplification as "too lean," listen — he often spots real risks.

**Converse with him in Portuguese (pt-BR). Everything written into the repo — code, comments,
commits, docs — stays in English** (ADR-006).
