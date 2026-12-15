# External Accounts

What you need to open or own, by phase. Nothing beyond GitHub is required until Phase 6.

| Account | Needed by | Purpose | Status |
|---|---|---|---|
| GitHub (`viniciuscsena/vitriol`) | Phase 0 | repository, CI | done |
| Docker Desktop (local) | Phase 0 | local Postgres | installed |
| Domain registrar (any) | Phase 6 | the public hostname for `APP_DOMAIN` | pending |
| Hosting (EC2 / Lightsail / Hetzner / other) | Phase 6 | the box | decision pending |
| Object storage for backups (S3 or Backblaze B2) | Phase 6 | encrypted dumps | pending |

Optional, later:

| Account | Purpose |
|---|---|
| Sentry (free tier) | error reporting if log files prove insufficient |
| Transactional email (Resend or SES) | password reset by email; admin reset covers the MVP |

Keep credentials in your password manager. Nothing from this table goes into the repo.
