# WORKING-AGREEMENTS — rules for generating code in this project

These are the non-negotiable rules when writing code for Vitriol. Violate them and the PR
will be rejected.

---

## Architecture rules

1. **`src/domain/**` has zero framework imports.** Not `next`, not `react`, not `drizzle-orm`,
   not `postgres`, not `node:*` APIs, not `process.env`, not `Date.now()`. Only `zod` is
   allowed (for value object validation). If you need time, inject the `Clock` port.

2. **`src/application/**` depends only on `domain` via ports.** Never import from
   `infrastructure` or `presentation`. In-memory fakes of ports live in `src/application/testing/`.

3. **`src/infrastructure/**` implements domain ports.** It may import from `domain` and
   `application`. It must not be imported by `domain` or `application`.

4. **Route Handlers and Server Components are the only composition points.** They instantiate
   adapters and use cases (or take them from `src/lib/container.ts` once it exists). Nothing
   else imports `infrastructure`.

5. **Client components never touch the database and never import server-only modules.**
   They call `/api/*` with `fetch` or receive props from a Server Component.

---

## Code quality rules

6. **All code is in English.** User-facing strings are in `src/presentation/shared/i18n/pt-BR.ts`.

7. **No `any`.** Use `unknown` and narrow. Use generics. Use `never` for exhaustiveness.

8. **No `console.*` in committed code.** Use `logger` from `src/lib/logger.ts`.

9. **No `dangerouslySetInnerHTML`.**

10. **No default exports** except in Next.js page/layout/route/config files where the framework
    requires it.

11. **Monetary values are always integer cents.** Never a `number` representing reais directly.

12. **Quantities are integers** in the product's smallest unit (`unitScale` per product).
    Never floats for stock.

13. **Timestamps are `timestamptz` in the DB and `Date` in TS.** Display uses America/Sao_Paulo.

14. **Configuration is read through `src/lib/env.ts`.** No other `process.env` access, except
    the logger's own level lookup.

---

## Domain rules (business invariants that code must enforce)

15. **A quote version is immutable once its status leaves `draft`.** Renegotiating creates a
    new version; the previous one stays as history.

16. **Stock on hand is derived from `stock_movements`.** No column is ever updated to "set"
    stock; every change is a movement with a reason and an author.

17. **Approving a quote version creates exactly one sales order** and the corresponding
    outbound stock movements, in one transaction.

---

## Testing rules

18. **Domain code has ≥90% test coverage.** No exceptions.

19. **Every use case has a unit test** using in-memory fakes of ports, not mocks.

20. **Repository adapters get an integration test against local Postgres** (Phase 2 onwards,
    tagged so CI can run them with a service container).

21. **E2E tests cover critical paths only.** Target list: login, create quote, export PDF,
    approve quote.

22. **A flaky test is a failing test.** Do not add retries. Fix or delete.

23. **CI must be green to merge.**

---

## Security rules

24. **Never log secrets or personal data.** The logger redacts `password`, `passwordHash`,
    `cookie`, `authorization`, `sessionToken`, `cpf`, `cnpj` — do not bypass it.

25. **Passwords are hashed with argon2id.** Never stored, never logged, never compared in plain text.

26. **Sessions are server-side** (table + opaque token in an httpOnly, SameSite=Lax, Secure cookie).
    No JWT in the browser.

27. **Every Route Handler that mutates data authenticates first** and checks the role.

28. **Secrets never appear in `'use client'` files or in `NEXT_PUBLIC_*` variables.**

---

## Data rules

29. **Never edit an applied migration.** Generate a new one.

30. **Never drop a column in the same release that removes its usage.** Deprecate first.

31. **Soft delete via `deleted_at`** for business records (products, customers). Hard deletes
    only for sessions and similar tombstones.

32. **Seed data is fictional.** No real customers, products, prices or people in the repo.

---

## Workflow rules

33. **One feature per branch.** Naming: `feat/short-slug`, `fix/`, `chore/`, `docs/`.

34. **Commits follow Conventional Commits.**

35. **PRs explain why, not just what.**

36. **Schema changed? Then `drizzle/` has a new file and `docs/for-team/07-data-model.md` moved.**

---

## When uncertain

- **Domain or application?** "Does this need any external resource?" Yes → application. No → domain.
- **Over-engineering?** "Will we need this within the next 4 weeks?" No → defer.
- **Enough tests?** Run coverage. Below 90% on domain → add tests.

## Things the user is particular about

- Clean Architecture fidelity. He'll notice if domain imports something it shouldn't.
- Test coverage. Skipping tests to save time is not acceptable.
- Security defaults. Be ready to explain the threat model.
- Documentation freshness. Update `DECISIONS.md` when making an architectural choice.

## Things the user is NOT particular about (don't over-engineer)

- Microservices boundaries
- Caching layers (unless a measured bottleneck exists)
- Custom UI components when shadcn primitives suffice
- Fancy state management
- 100% coverage on boilerplate
