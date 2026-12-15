# Personal Warnings & Reminders

Things that bit on other projects or will bite here.

## Working with Claude Code

- **Start every session by asking Claude to read `CLAUDE.md` and the top of
  `SESSION-LOG.md`.** It does so automatically for `CLAUDE.md`; the log is where the state is.
- **Approve the written plan before code.** Changing a plan is cheap; redoing code is not.
- **Read the diff in the PR, not just in the terminal.** The PR is the review surface.
- **End the session with the docs update.** `SESSION-LOG` plus the durable docs. Drift here
  cost real time on passar-me.

## Windows specifics

- **Your machine has a global `DATABASE_URL` pointing at another project's database.**
  Next.js does not let `.env.local` override a variable that already exists in the
  environment, so this project reads `VITRIOL_DATABASE_URL` instead. Found on 2026-12-14 when
  the health check silently tried to reach the passar-me host. Keep every Vitriol variable
  prefixed if the same situation could repeat.

- Line endings: `.gitattributes` forces LF in the repo. If a shell script in `deploy/` ever
  fails on the server with `\r` errors, the file was saved with CRLF; `git add --renormalize .`.
- Docker Desktop must be running before `pnpm db:up`. The error is a confusing pipe message,
  not "Docker is off".

## Data

- Never put real customers, products or prices in seeds, tests or docs. Use fictional ones.
- The first real data enters only in Phase 6, on the production box.

## Operations

- A single box means **the backup is the system**. Test a restore before go-live and
  put a quarterly reminder in your calendar.
- Keep the backup passphrase out of the box (password manager).
