# Deployment

## Environments

| Environment | Where | How |
|---|---|---|
| Local dev | developer machine | `pnpm db:up` + `pnpm dev` |
| Local full stack | developer machine | `docker compose up -d --build` with `APP_DOMAIN=http://localhost` |
| Production | one Linux box (provider chosen in Phase 6) | `docker compose up -d --build` |

There is no staging environment in the MVP; the full local stack is the rehearsal.

The two compose files carry different project names (`vitriol-dev` and `vitriol`) so the
local Postgres and the full-stack Postgres never share a container or a volume.

## Environment variables

| Variable | Used by | Notes |
|---|---|---|
| `VITRIOL_DATABASE_URL` | app | Composed by compose in production from the `POSTGRES_*` values |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | postgres, app | Production only |
| `APP_DOMAIN` | caddy | Bare public hostname → automatic HTTPS; `http://localhost` → plain HTTP for local tests |
| `LOG_LEVEL` | app | `debug` / `info` / `warn` / `error` |
| `BACKUP_PASSPHRASE`, `BACKUP_BUCKET` | `deploy/backup.sh` | Only on the server |

Every variable is documented in `.env.example`. The database variable is prefixed
(`VITRIOL_DATABASE_URL`, not `DATABASE_URL`) because a global `DATABASE_URL` on a developer
machine would otherwise win over `.env.local` and point the app at the wrong database.

## Build

`Dockerfile` is multi-stage:

1. `deps`: `pnpm install --frozen-lockfile`.
2. `build`: `pnpm build` → Next.js standalone output + `esbuild` bundle of the migration
   runner at `.next/migrate.mjs`.
3. `runner`: `node:22-alpine`, non-root user, standalone server, static assets, `drizzle/`
   SQL files and the migration bundle.

`deploy/entrypoint.sh` runs the migrations, then `node server.js`.

## First deploy (procedure, Phase 6)

1. Provision the box (Ubuntu LTS), install Docker Engine + compose plugin, create a
   non-root user, SSH keys only, `ufw allow 22,80,443`.
2. Point the DNS `A` record of `APP_DOMAIN` to the box.
3. `git clone` the repo into `/opt/vitriol`; create `.env` from `.env.example` with strong
   passwords.
4. `docker compose up -d --build`. Caddy obtains the certificate on first request.
5. Create the first admin user with the provisioning script (Phase 1 deliverable).
6. Install the backup cron (`deploy/backup.sh`) and run it once by hand; verify the object
   appears in the bucket; test a restore (runbook).

## Updates

```
ssh box
cd /opt/vitriol && git pull && docker compose up -d --build
docker compose logs -f app   # watch migrations + startup
```

Rollback: `git checkout <previous tag>` and rebuild. Migrations are forward-only; a rollback
that needs a schema change is a new migration.

## CI

`.github/workflows/ci.yml` runs biome, typecheck, tests and the production build on every
pull request and on `main`. Deploy is manual by design (ADR-001).
