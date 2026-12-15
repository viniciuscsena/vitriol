# Costs and Billing

Target: the cheapest setup that a small company can rely on. Approximate monthly figures
as of 2026-12; re-check prices when choosing in Phase 6.

| Item | Option | Approx. / month |
|---|---|---|
| Machine (1–2 GB RAM) | AWS Lightsail smallest plan | US$ 5–7 |
| | EC2 t4g.micro + 20 GB EBS + public IPv4 | US$ 10–12 (free tier for 12 months on a new account) |
| | Hetzner CX22 / CAX11 | US$ 4–5 |
| Domain | `.com.br` at Registro.br | ~R$ 40 / year |
| Backups | S3 or B2, a few GB | < US$ 1 |
| GitHub, Docker Desktop, Caddy, Postgres, Let's Encrypt | — | 0 |

Expected total: **US$ 5–12 per month plus the domain**.

## What could raise it

- Choosing SQLite instead of Postgres lowers RAM needs and may allow the smallest tier
  (ADR-004).
- A second box for staging doubles the machine cost; not planned.
- Email provider if password reset by email becomes necessary (free tiers exist).

## Development cost

Claude Code usage is the real cost of the project. The delegation policy in `CLAUDE.md`
exists to keep it down: Opus plans and reviews, Sonnet and Haiku execute precise briefs.
