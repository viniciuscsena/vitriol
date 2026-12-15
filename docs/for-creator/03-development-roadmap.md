# Development Roadmap

Sequence from empty repo to a system the company uses. Each phase has exit criteria.

---

## Phase 0 — Foundations ✅ Done (2026-12-14)

Scaffold (Next.js 15, TypeScript, Tailwind v4, Biome, Vitest, Playwright), docker compose
(dev and production), Dockerfile with migration runner, CI, `CLAUDE.md`, agents, docs tree,
health check proving use case → port → adapter.

**Exit:** `pnpm typecheck`, `pnpm test`, `pnpm biome:check` green; `GET /api/health`
returns `ok` against the local Postgres.

---

## Phase 1 — Identity

- [ ] Migration: `users`, `sessions`
- [ ] Domain: `User`, `Session`, ports `UserRepository`, `SessionRepository`, `PasswordHasher`
- [ ] Use cases: `Login`, `Logout`, `GetCurrentUser`, `CreateUser`, `UpdateUser`, `SetPassword`
- [ ] Infrastructure: Drizzle repositories, argon2 hasher, auth helper for Route Handlers
- [ ] Routes: `/api/auth/*`, `/api/users/*`
- [ ] Screens: login, authenticated shell (sidebar), users list/form (admin)
- [ ] Provisioning script to create/reset the first admin from the box
- [ ] Security headers

**Exit:** owner logs in locally, creates a second user, logs out; all mutating routes
reject anonymous and wrong-role calls.

---

## Phase 2 — Registries and simple stock

- [ ] Migrations: `products`, `stock_movements`, `customers`, `addresses`
- [ ] Domain: `Product`, `StockMovement`, `Customer`, `Address`, `Money`, `Cnpj`/`Cpf`
- [ ] Use cases: CRUD for products and customers; `RegisterStockMovement`; `GetStockOnHand`
- [ ] Screens: products list/form with stock on hand; stock movement form; customers list/form
- [ ] Repository integration tests against local Postgres

**Exit:** owner registers products and customers, records stock in/out, sees stock on hand.

---

## Phase 3 — Quotes with versions

- [ ] Validate quote fields against the owner's current document (sample pending)
- [ ] Migrations: `quotes`, `quote_versions`, `quote_items`
- [ ] Domain: `Quote` state machine, `QuoteVersion` immutability, totals
- [ ] Use cases: `OpenQuote`, `EditDraftVersion`, `SendVersion`, `StartNewVersion`, `MarkLost`
- [ ] Screens: quotes list, quote detail with version history, item editor

**Exit:** owner builds a quote, sends it, creates a renegotiated version, sees history.

---

## Phase 4 — PDF

- [ ] Template with `@react-pdf/renderer` matching the validated layout (company data, logo)
- [ ] `GET /api/quotes/:id/versions/:versionId/pdf`
- [ ] Download button on the quote screen; PDF of past versions

**Exit:** the PDF is good enough for the owner to send to a real customer.

---

## Phase 5 — Sales order and stock integration

- [ ] Migration: `sales_orders`
- [ ] Use case: `ApproveQuoteVersion` (order + outbound movements in one transaction)
- [ ] Screens: orders list/detail; stock reflects approvals
- [ ] Guard: approval blocked or warned when stock is insufficient (decide with owner)

**Exit:** approving a quote produces an order and lowers stock.

---

## Phase 6 — Hosting

- [ ] Choose provider and size (revisit SQLite, ADR-004)
- [ ] Domain, DNS, box provisioning, `.env`, first deploy
- [ ] Backup cron + restore test
- [ ] Owner uses the system for real

**Exit:** production URL with HTTPS, backups verified by a restore.

---

## Later (backlog)

See [05-backlog.md](./05-backlog.md).
