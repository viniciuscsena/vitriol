# Project Overview

**Vitriol** is the internal management system of Vitriol, a product distribution company.
It replaces spreadsheets and hand-made documents with one web application where the team:

1. Registers **products** (with a simple stock control), **customers** (companies and
   individuals) and **users** (admin, salesperson).
2. Builds **quotes** for a customer, exports them as a **PDF** to send, and records each
   renegotiation as a new **version** of the same quote.
3. Approves a quote version, which creates a **sales order** and moves stock.

## Who uses it

| Role | Today | Later |
|---|---|---|
| Owner (admin) | Everything | Everything, plus user management |
| Salesperson | — | Customers, quotes, orders (scope to be decided: own or all) |

Nobody on the user side is technical. Screens are in Portuguese and optimised for a
desktop browser; phone use is secondary but must not break.

## What it is not

- Not a public e-commerce. No customer login, no cart.
- Not an accounting or tax system. Fiscal documents (NF-e) are out of scope; the quote PDF is
  a commercial document.
- Not multi-company. One company, one database.

## Repository layout

```
.
├── CLAUDE.md                  Claude Code session protocol (read first)
├── docs/                      this documentation
├── deploy/                    Caddyfile, entrypoint, backup script
├── drizzle/                   generated SQL migrations
├── e2e/                       Playwright tests
├── src/
│   ├── app/                   Next.js routes (pages + /api handlers)
│   ├── domain/                pure business model
│   ├── application/           use cases + in-memory fakes for tests
│   ├── infrastructure/        Drizzle, argon2, PDF adapters
│   ├── presentation/          shared UI, components, i18n
│   └── lib/                   env, logger, clock, utils
├── docker-compose.yml         production topology (Caddy + app + Postgres)
├── docker-compose.dev.yml     local Postgres only
└── Dockerfile                 multi-stage image of the app
```

## Status

See [the roadmap](../for-creator/03-development-roadmap.md) and the top of
[SESSION-LOG.md](../for-claude/SESSION-LOG.md).
