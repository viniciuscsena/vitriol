# Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript (strict, `noUncheckedIndexedAccess`) | One language end to end; types catch the bugs tests don't |
| Framework | Next.js 15 (App Router) + React 19 | Pages and API in one deployable; Server Components keep secrets on the server |
| Styling | Tailwind v4 + shadcn/ui | Fast, consistent UI without a design team |
| Database | Postgres 16 (Docker) | Familiar, reliable; see ADR-004 for the SQLite fallback |
| ORM / migrations | Drizzle ORM + drizzle-kit | Typed schema close to SQL; generated, reviewable SQL migrations |
| DB driver | `postgres` (postgres.js) | Lightweight, works with Drizzle |
| Validation | Zod 4 | Request and value-object validation; "Bean Validation for TS" |
| Auth | argon2id + own sessions | ADR-003 |
| PDF | `@react-pdf/renderer` (Phase 4) | Server-side, no headless browser on a 1 GB box |
| Logging | own `src/lib/logger.ts` | JSON lines with redaction; no dependency |
| Tests | Vitest 3, Testing Library, Playwright | Unit on fakes, component tests, few E2E |
| Lint/format | Biome 2 | One tool, fast |
| Package manager | pnpm 10 | Fast, strict |
| Proxy / TLS | Caddy 2 | Automatic Let's Encrypt |
| Container | Docker, docker compose | Same topology locally and on the server |
| CI | GitHub Actions | biome, typecheck, test, build on every PR |

## Versions

Pinned by `package.json` ranges and `pnpm-lock.yaml`. Node 22 LTS is the runtime
(Dockerfile and CI both use it).

## Enterprise analogies

- **Drizzle** ≈ jOOQ: you write typed queries that look like SQL; migrations are files you read.
- **Zod** ≈ Bean Validation + Jackson: parses unknown input into typed objects or fails.
- **Route Handler** ≈ `@RestController` method: one file per path, exports `GET`, `POST`.
- **Server Component** ≈ a server-side template that can call services directly; no HTTP hop.
- **Use case** ≈ `@Service` with a single public method.
- **Port** ≈ the repository interface; the Drizzle class ≈ the JPA implementation.
