# Security

## Threat model

Internal business application, a handful of trusted users, exposed on the public internet
behind HTTPS so salespeople can use it anywhere. Main risks: credential theft, a leaked
database dump, an attacker reaching the box, and data loss.

## Controls

### Authentication and sessions (Phase 1, ADR-003)

- Passwords hashed with **argon2id** (memory 64 MB, iterations 3, parallelism 1 as a baseline).
- Sessions: random 32-byte token; only its SHA-256 hash is stored. Cookie: `httpOnly`,
  `Secure`, `SameSite=Lax`, path `/`. Expiry 7 days sliding; absolute 30 days.
- Login is rate-limited per email and per IP (simple in-Postgres counters).
- Logout deletes the row. Admin can revoke all sessions of a user.

### Authorisation

- `role` on the user: `admin`, `salesperson`. Every mutating Route Handler calls the auth
  helper first and checks the role. Read routes check at least "authenticated".

### Transport and headers

- Caddy terminates TLS with Let's Encrypt and redirects HTTP → HTTPS.
- Security headers set in `next.config.ts` (Phase 1): `X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options: DENY`, a conservative CSP.

### Secrets

- Live in `.env` on the server (owner-readable only) and `.env.local` locally; both
  gitignored. `.env.example` documents every variable.
- Never in `'use client'` files or `NEXT_PUBLIC_*`.
- The logger redacts `password`, `passwordHash`, `cookie`, `authorization`, `sessionToken`,
  `cpf`, `cnpj`.

### Database

- Postgres is **not** published on the host in production (no `ports:` on the service);
  only the app container reaches it over the compose network.
- Application connects as the owner role for now; a least-privilege role is backlog.
- Daily encrypted backups (GPG symmetric, AES-256) to object storage; passphrase kept
  outside the box.

### Box hygiene (runbook)

- SSH with keys only, no password login; `ufw` allowing 22, 80, 443.
- Unattended security updates.
- Docker images pinned to major versions; rebuild monthly.

### Personal data (LGPD)

Customer records hold CPF/CNPJ, names and contacts. Keep them only as needed for commercial
documents; the logger never writes them; backups are encrypted. A deletion routine
(anonymise customer, keep quote history) is backlog.
