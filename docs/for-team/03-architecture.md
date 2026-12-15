# Architecture

## Runtime topology

One machine, three containers, one compose file (`docker-compose.yml`):

```
                 ┌──────────────────────────────────────────────┐
  HTTPS :443 ───▶│ caddy      reverse proxy, Let's Encrypt       │
                 │   │                                           │
                 │   ▼                                           │
                 │ app        Next.js standalone server :3000    │
                 │   │        (pages + /api route handlers)      │
                 │   ▼                                           │
                 │ postgres   Postgres 16, named volume          │
                 └──────────────────────────────────────────────┘
                     cron → deploy/backup.sh → encrypted dump → object storage
```

The app container applies pending migrations on start (`deploy/entrypoint.sh`) and then
serves. Locally, only Postgres runs in Docker (`docker-compose.dev.yml`); the app runs with
`pnpm dev`.

## Code architecture: Clean Architecture

```
                    ┌──────────────────────┐
                    │  Route Handlers /    │   Next.js edge (HTTP, pages)
                    │  Server Components   │
                    └───────────┬──────────┘
                                │
                    ┌───────────▼──────────┐
                    │      Use Cases       │   src/application
                    └───────────┬──────────┘
                                │
                    ┌───────────▼──────────┐
                    │       Domain         │   src/domain (pure)
                    └───────────▲──────────┘
                                │
                    ┌───────────┴──────────┐
                    │   Infrastructure     │   src/infrastructure (Drizzle, argon2, PDF)
                    └──────────────────────┘
```

Dependencies point inward. `domain` knows nothing about the outside; `application`
depends on `domain` ports; `infrastructure` implements those ports; the Next.js edge wires
everything together.

### Where things live

| Concern | Location |
|---|---|
| Entities, value objects, domain errors, ports | `src/domain/<context>/` and `src/domain/shared/` |
| Use cases | `src/application/<context>/<name>.use-case.ts` |
| In-memory fakes for tests | `src/application/testing/` |
| Drizzle schema | `src/infrastructure/db/schema/*.ts` |
| Repositories (Drizzle) | `src/infrastructure/db/repositories/` |
| Password hashing, PDF rendering | `src/infrastructure/<adapter>/` |
| HTTP controllers | `src/app/api/**/route.ts` |
| Pages | `src/app/**/page.tsx` |
| UI primitives (shadcn) and shared components | `src/presentation/shared/` |
| Strings shown to users | `src/presentation/shared/i18n/pt-BR.ts` |
| Env, logger, clock, composition | `src/lib/` |

### Example: the health check (Phase 0)

The only vertical slice today, kept as the reference shape:

- Port: `src/domain/shared/ports/database-ping.ts`
- Use case: `src/application/health/check-health.use-case.ts` (+ test on fakes)
- Adapter: `src/infrastructure/db/postgres-ping.ts`
- Controller: `src/app/api/health/route.ts`

## Bounded contexts (planned)

| Context | Entities | Phase |
|---|---|---|
| identity | User, Session | 1 |
| catalog | Product, StockMovement | 2 |
| customers | Customer, Address | 2 |
| quoting | Quote, QuoteVersion, QuoteItem | 3–4 |
| orders | SalesOrder | 5 |

One Postgres database, one schema. Contexts are folders, not services.

## Transactions

Use cases that must be atomic (approve quote → create order → stock movements) receive a
`TransactionRunner` port; the Drizzle adapter implements it with `db.transaction`. Domain
and application code never see a connection.
