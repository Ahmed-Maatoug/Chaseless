# Chaseless MVP (PROB-01, spec v1.1) — LOCAL ONLY

Next.js 15.5.28 + React 19.1.1 (pinned exactly) + Tailwind v4 + shadcn/ui setup, SQLite (better-sqlite3). **Fake outbox only**: no email is ever delivered; "sent" mail goes to the `outbox` table and `data/outbox.log`.

## Commands
    npm install
    npm run seed        # demo@example.com (Growth) + admin@example.com; random passwords go to data/seed-credentials.txt (chmod 600, gitignored), or set SEED_DEMO_PASSWORD / ADMIN_PASSWORD
    npm run dev         # http://localhost:3000
    npm test            # node:test unit tests (lib rules) + scripts/e2e.mjs
    npm run build       # outputs to .next-build (dev keeps .next) — safe while dev runs
    npm run build:safe  # builds a full copy in /tmp/chaseless-build (zero contact with this folder)
    npm run start       # serves the .next-build output
    npm run test:pg     # schema + RLS against a throwaway local embedded Postgres

## Shared-folder rules (several agents work here)
- **Never run `npm install` / `npm audit fix` in this folder while the dev server on :3000 is up.** Stop dev first, install, then restart it. Reinstalling next mid-run broke :3000 before.
- Never run `next build` without `NEXT_DIST_DIR` here; use `npm run build` or `npm run build:safe`.
- Restart dev: `setsid nohup npm run dev > dev.log 2>&1 < /dev/null &`

## Layout
- `lib/core.mjs` — all business rules (schedule -3/+3/+10/+21/+35, approval + "still unpaid" tick, stop rules, 5-day per-debtor cap, debtor business hours Mon–Fri 09–17 in debtor tz, opt-out, DB health check before each batch, events, auto-pause, days-to-pay baseline).
- `lib/db/index.mjs` — env-switched data layer (`DB_DRIVER=sqlite` default; `postgres` prepared, not connected). `lib/db/schema.pg.sql` — Postgres migration 001 (not applied).
- `lib/copy.ts` — landing copy from `../chaseless-copy-pricing.md`. `components/ui/` — shadcn components (Designer owns visuals).
- `app/` — pages: `/` landing+pricing (checkout behind `NEXT_PUBLIC_CHECKOUT_ENABLED=false`), `/signup`, `/login`, `/dashboard`, `/import`, `/approvals`, `/outbox`, `/admin`, `/optout/[token]`.

## CSV
`debtor_name,debtor_email,invoice_no,amount,currency,due_date[,debtor_tz]` — unpaid invoices only (see `sample-invoices.csv`). Optional baseline on `/baseline`: `due_date,paid_date` only, stored in its own `baseline` table (see `sample-baseline.csv`).

## Rules recap
- Stop rules are manual: the client marks an invoice *paid / replied / promised* in the dashboard. No inbound reply parsing. Promise dates stored only on the Growth plan.
- Admin auto-pause: bounce rate > 2% or spam complaints > 0.1% of sent (bounces/complaints simulated locally from /admin).
- Analytics: one `events` table (id, client_id, type, props JSON, utm_source, created_at). No analytics cookies or localStorage; only the `sid` auth cookie.
- `FORCE_DB_DOWN=1` simulates a failed health check (batch held).

## Preview mode
`PREVIEW_MODE=1` shows the preview banner on every page, closes public sign-up, and makes `npm run seed` require `ADMIN_PASSWORD` (random, 16+ chars). No tunnel/public exposure is set up.

## Security basics
Sessions expire after 7 days (server-checked) and are revoked on password reset; cookie is HttpOnly, SameSite=Lax, Secure in production or behind https. In-memory rate limits: login 10/15 min, reset 5/h, sign-up 5/h (per IP and per email). `/account` deletes the client and all their rows (invoices, drafts, outbox, events, baseline, opt-outs, sessions, reset tokens) and logs an anonymous `account_deleted` event. LLM prompts are never stored.
