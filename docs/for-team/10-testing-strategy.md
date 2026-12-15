# Testing Strategy

## Pyramid

```
          ┌───────┐
         /  E2E    \        a handful: login, create quote, PDF, approve
        /───────────\
       /  Integration \     repository adapters against local Postgres
      /───────────────\
     /      Unit        \   domain + use cases on fakes, component tests
    /─────────────────────\
```

## Targets

| Layer | Target | Enforced |
|---|---|---|
| `src/domain/**` | ≥ 90% | yes (vitest coverage, CI from Phase 2) |
| `src/application/**` | ≥ 85% | yes |
| `src/infrastructure/**` | integration tests per repository | per adapter |
| `src/app/api/**` | one test per handler on the happy path + auth failure | yes |
| `src/presentation/**` | meaningful tests, no % | no |

## Unit tests

- Next to the source: `thing.ts` → `thing.test.ts`.
- Vitest, `describe`/`it`, no snapshot tests of business logic.
- Use cases run on fakes from `src/application/testing/`. No mocking libraries.
- Time is controlled with `FakeClock`.

## Integration tests (Phase 2+)

- Named `*.integration.test.ts`; run with `pnpm test:integration` against the local compose
  Postgres; CI runs them with a `postgres:16` service container.
- Each test runs inside a transaction that is rolled back, or truncates the tables it touches.

## E2E (Playwright)

- `e2e/*.spec.ts`; `pnpm test:e2e` against a running app (`E2E_BASE_URL`).
- Critical paths only. Seeded fictional data.

## Rules

- A flaky test is a failing test. No retries.
- Tests are part of the definition of done for every use case.
- CI (`.github/workflows/ci.yml`) runs biome, typecheck, unit tests and build on every PR.
