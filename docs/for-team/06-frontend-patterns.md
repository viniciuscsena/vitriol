# Frontend Patterns

## Principles

- **Server Components by default.** A page fetches its data on the server by calling a use
  case (through the same composition helpers the Route Handlers use) and renders HTML.
  No loading spinners for the first paint.
- **Client Components only for interaction**: forms, dialogs, tables with client-side
  sorting. Mark them with `'use client'` and keep them small.
- **Mutations go through `/api/*` Route Handlers**, called with `fetch` from client
  components. This keeps the HTTP contract explicit and testable (ADR: no server actions
  for business logic).
- **Every string the user sees comes from `src/presentation/shared/i18n/pt-BR.ts`.**

## Layout

```
src/app/
├── (auth)/login/page.tsx          public
├── (app)/layout.tsx               authenticated shell: sidebar, header
├── (app)/produtos/...             pt-BR URL segments (what the user types)
├── (app)/clientes/...
├── (app)/orcamentos/...
└── api/...                        English route names
src/presentation/
├── shared/ui/                     shadcn primitives (button, input, table, dialog)
├── shared/components/             app-wide components (page header, empty state, money)
└── <feature>/                     components specific to a screen, when they grow
```

URL segments shown to the user are Portuguese; code identifiers and API paths are English.

## Forms

- `react-hook-form` + Zod resolver when forms arrive (Phase 1). The same Zod schema that
  validates the request on the server is imported by the client for instant feedback.
- Money inputs edit reais with a mask but submit integer cents.

## Data display

- Dates: `Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" })`.
- Money: `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })` over cents / 100.
- Tables: shadcn `Table`; pagination server-side when a list can exceed a few hundred rows.

## Styling

Tailwind v4 utility classes; design tokens as CSS variables in `globals.css`. Use shadcn
components before writing a custom one.

## Testing

Component tests with Testing Library for anything with logic (a money input, a quote item
row). Pure layout is not unit-tested; Playwright covers the critical paths end to end.
