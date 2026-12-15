# API Contract

All endpoints live under `/api` as Next.js Route Handlers. JSON in, JSON out. Errors use the
shape `{ "error": { "code": string, "message": string } }`.

Authentication (from Phase 1): session cookie set by `POST /api/auth/login`. Unauthenticated
requests to protected routes get `401`; wrong role gets `403`.

## Current endpoints

### `GET /api/health`

Liveness and database check. Public.

| Status | Body |
|---|---|
| 200 | `{ "status": "ok", "checkedAt": ISO-8601, "database": "up" }` |
| 503 | `{ "status": "degraded", "checkedAt": ISO-8601, "database": "down" }` |

## Planned endpoints

| Phase | Method and path | Purpose |
|---|---|---|
| 1 | `POST /api/auth/login` | email + password → session cookie |
| 1 | `POST /api/auth/logout` | revoke session |
| 1 | `GET /api/auth/me` | current user |
| 1 | `GET/POST /api/users`, `PATCH /api/users/:id` | admin user management |
| 2 | `GET/POST /api/products`, `GET/PATCH/DELETE /api/products/:id` | catalog |
| 2 | `POST /api/products/:id/stock-movements`, `GET /api/products/:id/stock` | stock |
| 2 | `GET/POST /api/customers`, `GET/PATCH/DELETE /api/customers/:id` | customers |
| 3 | `GET/POST /api/quotes`, `GET /api/quotes/:id` | quotes |
| 3 | `POST /api/quotes/:id/versions` | new version (renegotiation) |
| 3 | `PATCH /api/quotes/:id/versions/:versionId` | edit a draft version |
| 3 | `POST /api/quotes/:id/versions/:versionId/send` | mark sent |
| 4 | `GET /api/quotes/:id/versions/:versionId/pdf` | PDF of a version |
| 5 | `POST /api/quotes/:id/versions/:versionId/approve` | approve → sales order + stock out |
| 5 | `GET /api/sales-orders`, `GET /api/sales-orders/:id` | orders |

Each endpoint is documented here when it ships, with request/response examples. An OpenAPI
file may be introduced if the contract grows enough to justify it.
