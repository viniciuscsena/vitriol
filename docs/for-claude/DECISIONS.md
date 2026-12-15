# DECISIONS — Architectural Decision Records (ADRs)

Each decision is numbered, dated, and has a status. New decisions append to this file.

---

## ADR-001 — Single cheap box: Next.js full-stack + Postgres + Caddy under docker compose

**Status:** Accepted
**Date:** 2026-12-14

### Context

The system serves one small company. The user wants the cheapest viable, most manual stack:
run locally first, then host everything on a single machine (EC2, Lightsail or a VPS, chosen
later). Managed services (Supabase, Vercel, RDS) were used on his other projects and are
explicitly out here. He is a Java/Spring engineer; a Spring Boot backend was considered.

### Decision

One deployable: a Next.js app (pages + Route Handlers) in a container, a Postgres 16
container, and Caddy as reverse proxy with automatic HTTPS, orchestrated by `docker compose`.
The same compose file runs on the developer machine and on the server.

Spring Boot was rejected for the MVP: on a 1 GB machine a JVM next to Postgres and a separate
frontend leaves no headroom, and it would split the system into two deployables. The domain
layer stays portable (ADR-002) so this can be revisited if the box is ever upgraded.

### Consequences

- **+** Monthly cost is the machine plus a domain. No vendor lock-in.
- **+** Local and production are the same topology; "deploy" is `git pull` + `compose up`.
- **−** Single point of failure. Mitigated by a daily encrypted `pg_dump` to object storage and
  a documented restore procedure (`docs/for-team/13-operations-runbook.md`).
- **−** The user operates the box (updates, disk, certificates). Caddy removes the certificate
  burden; the runbook covers the rest.

---

## ADR-002 — Clean Architecture with a portable domain core

**Status:** Accepted
**Date:** 2026-12-14

### Context

Same rationale as the user's other projects: he wants the business logic independent of the
framework so it can be ported to Java if the system grows, and fully unit-testable.

### Decision

Four layers: `domain` (pure TypeScript, zero framework imports), `application` (use cases
over ports, with in-memory fakes for tests), `infrastructure` (Drizzle repositories, argon2,
PDF renderer), and the Next.js edges (Route Handlers, Server Components) as thin composition
points. Dependencies point inward only.

### Consequences

- **+** Domain and use cases test without a database.
- **+** Portable: entities → Java records, use cases → `@Service`, repositories → JPA.
- **−** More files than "put the query in the route". Accepted on purpose.

---

## ADR-003 — Own authentication: argon2id, server-side sessions, roles from day one

**Status:** Accepted
**Date:** 2026-12-14

### Context

No managed auth provider (ADR-001). The app is internal: a handful of users, one company.
Today only the owner uses it; salespeople come later.

### Decision

Passwords hashed with argon2id. Sessions stored in a `sessions` table with an opaque random
token delivered in an httpOnly, `SameSite=Lax`, `Secure` cookie. No JWT in the browser.
Users carry a `role` (`admin` | `salesperson`) from the first migration, even while there is
a single user, so authorization checks exist in every mutating route from Phase 1.

### Consequences

- **+** Simple to reason about, revocable (delete the row), no token-expiry puzzles.
- **+** Roles exist before the second user shows up, so no retrofit.
- **−** Password reset needs email delivery, which is not in the stack yet. Admin-driven reset
  (admin sets a temporary password) covers the MVP; email reset is backlog.

---

## ADR-004 — Postgres 16 in Docker with Drizzle; SQLite kept as a fallback

**Status:** Accepted (SQLite to be revisited when the machine is chosen)
**Date:** 2026-12-14

### Context

Postgres is what the user knows. SQLite would be cheaper in RAM and simpler to back up
(one file), and would comfortably serve this load. The machine size is not yet decided.

### Decision

Postgres 16 in a container, accessed through Drizzle ORM. Schema is declared in
`src/infrastructure/db/schema/*.ts`; `drizzle-kit generate` produces SQL migrations under
`drizzle/`, applied by `src/infrastructure/db/migrate.ts` (bundled into the container by
esbuild and run by the entrypoint before the server starts). Never edit an applied migration.

Drizzle was chosen over raw SQL for typed schema and generated migrations, and over Prisma
for being closer to SQL and lighter at runtime.

If the chosen machine turns out too small, switching to SQLite is a contained change:
Drizzle supports both dialects, repositories stay behind ports, and migrations are regenerated.

### Consequences

- **+** Familiar tooling, identical dev/prod engine.
- **−** One more container and roughly 100–200 MB of RAM. Revisit in Phase 6.

---

## ADR-005 — Quotes are versioned; approval creates a sales order and stock movements

**Status:** Accepted
**Date:** 2026-12-14

### Context

The core business flow: build a quote, send the PDF, renegotiate, approve, deliver. The user
wants history of renegotiations per customer and an approved quote to become a sales order
integrated with a simple stock control.

### Decision

- `Quote` is the negotiation thread (customer, salesperson, status).
- `QuoteVersion` holds the items, discounts, validity and conditions. A version is immutable
  once its status leaves `draft`; renegotiating creates a new version.
- Approving a version creates exactly one `SalesOrder` and the outbound `StockMovement`s in a
  single transaction.
- Stock on hand is always derived from movements; no stored quantity is edited by hand.

Quote statuses: `draft → sent → negotiating → approved | lost | expired`.

### Consequences

- **+** Full audit of what was offered and when; the PDF of any version can be regenerated.
- **+** Stock changes are explainable (movement with reason and author).
- **−** More tables than a single editable quote. Accepted: this is the business's core record.

---

## ADR-006 — English in the repository, Portuguese in the UI and in conversation

**Status:** Accepted
**Date:** 2026-12-14

### Context

Same rule as the user's other repositories.

### Decision

Code, comments, commit messages, docs and identifiers are English. Every user-facing string
lives in `src/presentation/shared/i18n/pt-BR.ts`. Claude converses with the user in pt-BR.

### Consequences

- **+** Consistent with his other projects; no translation drift in code.
- **−** Domain terms need a glossary (orçamento = quote, pedido de venda = sales order,
  movimentação de estoque = stock movement). Kept in `docs/for-team/02-business-context.md`.
