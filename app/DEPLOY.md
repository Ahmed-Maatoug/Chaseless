# Deploy: Vercel Hobby, resetting public demo

**What it is:** a free demo that resets itself. On every cold start the server creates a fresh SQLite DB in `/tmp` and seeds it from `seed/demo-invoices.csv` (`lib/demo.mjs`, enabled by `VERCEL=1` or `DEMO_RESET=1`). No admin account. The only login is the one defined by env. Email goes to the fake outbox only (`/tmp`). Checkout is off. The background sender is a no-op on Vercel.

Project settings: Root Directory `app`, framework Next.js, Node 20.x. `vercel.json` sets `next build` with `NODE_ENV=production` (default `.next` output) and region `fra1`.

## Env vars (Production), names only
| Name | Purpose |
|---|---|
| `PREVIEW_MODE` | `1`: banner on every page, sign-up closed |
| `DEMO_RESET` | `1`: fresh /tmp DB + seed on cold start (also implied by Vercel's `VERCEL=1`) |
| `DEMO_EMAIL` | demo login email |
| `DEMO_PASSWORD` | demo login password (12+ chars; set from `.preview-secret` via CLI pipe, never in git) |
| `DEMO_COPILOT_OPT_IN` | `1`: demo account opted in to AI answers |
| `SENDER_DISABLED` | `1` (belt and braces; Vercel already disables it) |
| `NEXT_PUBLIC_CHECKOUT_ENABLED` | `false` (build-time) |
| `FLAG_PRIORITIES` | `1` |
| `FLAG_COPILOT` | `1` |
| `FLAG_VOICE` | `1` (mic is shown only with on-device recognition) |
| `COPILOT_LLM_ENABLED` | `1` |
| `LLM_PROVIDER` | `gemini` |
| `LLM_MODEL` | `gemini-2.5-flash` |
| `GEMINI_API_KEY` | secret; add with `printf %s "$GEMINI_API_KEY" \| vercel env add GEMINI_API_KEY production` |
| `BASE_URL` | `https://chaseless-nine.vercel.app` (opt-out and digest links) |
| `SESSION_SECRET` | secret; random 32+ bytes, piped via CLI. Signs stateless sessions so login works across Vercel functions |

Not set (stay off): `FLAG_GROQ`, `FLAG_ONBOARDING`, `FLAG_DIGEST`, `FLAG_FORECAST`, `FLAG_WEBLLM`, `ADMIN_EMAILS`.

## Limits of the demo
- Each serverless instance has its own `/tmp` DB. Sessions and changes live only in that instance, so a request routed to a fresh instance shows the reset seed and asks you to log in again. Fine for a demo; a shared DB (e.g. Turso/libSQL or Postgres) is needed for anything real.
- In-memory rate limits are per instance.
- better-sqlite3 is a native module. Vercel installs its linux-x64 prebuilt binary for Node 20 during `npm ci`; `serverExternalPackages` keeps it out of the bundle.

## Steps
1. `vercel link` (project `chaseless`, root `app`), then add the env vars above.
2. `vercel deploy --prod` (or connect the GitHub repo with Root Directory `app`).
3. Smoke test: banner, login with the demo env login, `/copilot` answer from Gemini (`engine: llm`), checkout button disabled, outbox fake only.
