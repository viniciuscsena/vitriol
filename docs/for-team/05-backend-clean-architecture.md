# Backend — Clean Architecture

The backend follows Clean Architecture with a strict, framework-independent domain core.

## Domain layer rules

**Zero framework imports.** Forbidden inside `src/domain/**`:

- `next`, `react`, `drizzle-orm`, `postgres`, `node:*`
- `process.env`, `Date.now()`, `new Date()` for "now" (inject `Clock`)
- `console.*`

Allowed: pure TypeScript, other domain files, `zod` for value-object validation.

### Structure per bounded context

```
src/domain/quoting/
├── quote.ts                  entity (aggregate root)
├── quote-version.ts          entity
├── quote-item.ts             value object
├── quote-status.ts           union type + transitions
├── quoting-errors.ts         domain errors
└── ports/
    └── quote-repository.ts   interface
src/domain/shared/
├── ports/clock.ts
├── ports/database-ping.ts
└── value-objects/money.ts    (Phase 2)
```

### Entities

Entities are classes with a private constructor and named static factories, so an invalid
instance cannot exist:

```typescript
export class Quote {
  private constructor(/* ... */) {}

  static open(input: { id: string; customerId: string; salespersonId: string; now: Date }): Quote {
    // invariants here
  }

  markSent(now: Date): void {
    if (this.status !== "draft") throw new InvalidQuoteTransitionError(this.status, "sent");
    // ...
  }
}
```

Time is always passed in (`now: Date`), never read from the system.

### Ports

Interfaces named by what they do, not by technology: `QuoteRepository`, `PasswordHasher`,
`PdfRenderer`, `TransactionRunner`. They live in `domain/<context>/ports/` when they are
about the model, or `domain/shared/ports/` when cross-cutting.

## Application layer

One class per use case, one public `execute` method, dependencies through the constructor:

```typescript
export class CheckHealthUseCase {
  constructor(private readonly db: DatabasePing, private readonly clock: Clock) {}
  async execute(): Promise<HealthReport> { /* ... */ }
}
```

Use cases:

- take plain input objects (already validated by the controller with Zod),
- call domain methods,
- persist through ports,
- return plain output objects (DTOs), never Drizzle rows.

### Fakes, not mocks

Every port has an in-memory fake in `src/application/testing/`
(`FakeClock`, `FakeDatabasePing`, later `InMemoryQuoteRepository`). Tests exercise real
behaviour through fakes; they do not assert on call counts.

## Infrastructure layer

Implements ports. A Drizzle repository maps rows to domain entities and back; the mapping is
the only place that knows both shapes. Infrastructure may import `domain` and `application`.

## Route Handlers (composition)

```typescript
export async function GET() {
  const report = await new CheckHealthUseCase(new PostgresPing(), new SystemClock()).execute();
  return NextResponse.json(report, { status: report.status === "ok" ? 200 : 503 });
}
```

Controllers:

1. Authenticate and authorise (Phase 1 helper).
2. Parse input with Zod; `400` on failure.
3. Call one use case.
4. Map domain errors to HTTP status.
5. Return JSON.

No business logic in a controller. When wiring grows, a small `src/lib/container.ts`
builds the adapters once per process.

## Error mapping

Domain errors extend a base `DomainError` with a `code`. Controllers map codes to HTTP
statuses in one helper (`src/lib/http-errors.ts`, Phase 1). Unexpected errors become `500`
with a logged request id and no stack in the response.
