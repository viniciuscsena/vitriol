# Backlog

Ideas and requests not in the current roadmap. Promote to a phase when the owner asks.

## Product

- Salesperson scoping: own quotes only vs all quotes (decision pending; affects Phase 1 auth)
- Price lists per customer or per volume
- Product variants (size, colour)
- Purchase orders / supplier registry (stock "in" with a source)
- Minimum stock alerts
- Quote expiry automation (`expired` status set by a daily job)
- Email the PDF from the system (needs an email provider)
- Customer anonymisation routine (LGPD)
- Reports: sales by period, by salesperson, by product

## Engineering

- Least-privilege Postgres role for the app
- Password reset by email
- Sentry or similar if file logs prove insufficient
- OpenAPI document if the API grows
- Integration test job in CI with a Postgres service container (Phase 2)
- Evaluate SQLite once the machine is chosen (ADR-004)
