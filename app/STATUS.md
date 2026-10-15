# STATUS — Chaseless MVP (2026-10-15 ~20:45 Tunis, updated 20:45)

**State:** green. Dev server on :3000 (`setsid nohup npm run dev > dev.log`), local only: SQLite + fake outbox. Nothing deployed, pushed, emailed, tunnelled or paid for.

## Results
- Build: `npm run build` (→ `.next-build`, safe alongside dev) exit 0, also built in a copy (`/tmp/chaseless-build`) exit 0; 19 routes.
- `npm test`: unit 36/36, Postgres+RLS 6/6 (embedded local Postgres), e2e 22/22 (incl. HTTP smoke on :3000).
- `npm audit`: 0 vulnerabilities (next 15.5.28, postcss override ^8.5.30).
- curl :3000: `/` `/login` `/signup` `/forgot` `/privacy` 200; signed-in `/dashboard` `/import` `/approvals` `/outbox` `/baseline` `/account` 200; `/admin` 404 for non-admin. dev.log: no errors.
- Preview mode checked on a throwaway `next start` :3101 (stopped): banner shown, sign-up closed.

## QA-REPORT.md items
1. Session expiry: 7-day server-side check (expired rows deleted), revoked on password reset; cookie HttpOnly, SameSite=Lax, maxAge 7d, Secure when NODE_ENV=production or x-forwarded-proto=https. ✔ tested
2. Rate limiting (in-memory): login 10/15 min, reset 5/h, sign-up 5/h, per IP + per email. ✔ tested (lib); UI shows a message
3. Account deletion: `/account` (type email to confirm) deletes every row with that client's id in all tables + drafts; logs anonymous `account_deleted`. ✔ tested across all tables
4. Labels: 7 dashboard promised-date inputs + action buttons have aria-labels; import file/textarea have `<label>`s; also approvals, baseline, forgot, reset, login, signup, account. No styling changed.
5. /admin heading order: section headings are h2.
6. Build clash: distDir from `NEXT_DIST_DIR`; `build`/`start` use `.next-build`, dev uses `.next`; `build:safe` builds in /tmp. README: never `npm install` in place while dev is up.
7. Plan caps (pilot 10 / starter 30 / growth 150): enforced at import (whole file blocked with message) and on reopening a paid invoice. ✔ tested

## Also done this round
Password reset (hashed single-use 1h token, fake outbox); health-check alerts (alert row, admin banner + resolve, fake email to ADMIN_ALERT_EMAIL / admin@example.com); Postgres schema with per-client RLS (FORCE RLS, app role without BYPASSRLS, `app.client_id` setting); baseline moved to its own `baseline` table (due_date, paid_date only) via `/baseline`, main import is unpaid-only and rejects a paid_date column; PREVIEW_MODE (banner, sign-up off, seed requires random ADMIN_PASSWORD); exact pins next 15.5.28, react/react-dom 19.1.1.

## Known gaps
- No cron: reminders held by the 5-day cap or business hours go out on the next approval run.
- Rate limiter is per process, in memory (resets on restart; not for multi-instance).
- The app itself still runs on SQLite; Postgres is tested at schema/RLS level only (core logic is synchronous better-sqlite3; a pg adapter for the app code isn't written).
- Events not wired: pricing_view, checkout_*, domain_verified, client_cancelled; bounces/complaints simulated only.
- Alert notification = fake-outbox email only. No /account link in Designer's header yet (Designer to add). `app/not-found.tsx` added (fixed a Next 15.5 build invariant); Designer may restyle.
- No CSRF tokens beyond Next server-action origin checks. Demo passwords: none in the repo. Hosted demo uses DEMO_PASSWORD env (rotated 15 Oct 2026) plus the one-click 'Try the demo'; local seeds use random passwords in data/seed-credentials.txt.

## Preview server (20:43 Tunis)
- :3000 now serves the PRODUCTION build (`.next-build2`) via `scripts/start-preview.sh`: PREVIEW_MODE=1, checkout off, fake outbox, sign-up closed, DB `data/preview.db`, NODE_ENV=production (Secure cookie). Dev server stopped. Background sender (`scripts/sender.mjs`, every 15 min, fake outbox) runs alongside; logs in preview.log / sender.log.
- Preview DB has no admin account (deleted); demo account password is random and stored only in /workspace/startup/.preview-secret (600).
- Public tunnel: cloudflared installed at ~/.local/bin/cloudflared, NOT started (pending explicit user confirmation).
- Rebuild without downtime: `NEXT_DIST_DIR=.next-buildN ALLOWED_ORIGINS='*.trycloudflare.com' npx next build` then `DIST=.next-buildN scripts/start-preview.sh` (~1 s swap).

## Added (queued items)
- Login lockout message links to /forgot.
- Background sender for held reminders (`dispatchAllHeld`): same health/pause/suppression/stop/5-day/business-hours rules. ✔ tested
- Global suppression list: `suppression(email_hash)` = SHA-256 of lowercased email; written on opt-out; survives account deletion; checked by scheduler and sender. Note: global = an opt-out from one client also blocks other clients' reminders to that address. ✔ tested
- README already says main import is unpaid-only (baseline on /baseline); verified.
- Mutating routes: all server actions are POST with Next's Origin/Host CSRF check (tunnel origin allowed via ALLOWED_ORIGINS); logout ignores cross-site requests (Sec-Fetch-Site). Rate limits: login/reset/signup, waitlist 5/h, opt-out 20/h per IP, every signed-in write 120/min per user, admin actions.
- Tests: unit 39/39, pg 6/6, e2e 22/22.

## Copilot batch (2026-10-15 ~21:35 Tunis) — all behind flags, default OFF
- Flags: `lib/flags.mjs` — env `FLAG_<NAME>=1|0` overrides a `flags` table; names: copilot, voice, priorities, insights, onboarding, digest, streak. Public preview on :3000 has them all OFF (`/api/copilot` → 404).
- Contract: `lib/contracts.ts` (agreed with Designer). Implementations: `lib/priorities.mjs` (getTodayCards, pin/exclude), `lib/copilot.mjs` (tools + rule intents + LLM loop), `lib/llm.mjs` (OpenAI-compatible provider, env key; none set → rules), `lib/insights.mjs` (forecast, health, timeline, wins, streak, digest preview, onboarding; TODOs: domain step, tone step, recap email).
- API: `POST /api/copilot` {message, mode?} → {reply, actions, cards?, speech?, intent}; `GET/POST /api/priorities` (cards; pin/exclude/clear; snooze/edit review events). Both: session required, same-origin (CSRF) check, rate limited (copilot 30/min/user).
- Copilot tools: get_overdue, top_debtors, explain_reminder, get_today_cards, draft_firmer_reminder (editable DRAFT only), open_batch_for_review (navigation only). No send/approve/paid/delete tool; unknown tool calls refused. Tool output is wrapped in <data> tags and the system prompt says it is never an instruction. Events: copilot_opened, copilot_query (mode/intent/matched), llm_tokens (tokens, cost_usd), card_shown, card_action, why_viewed, debtor_pref, draft_firmer.
- Voice: `components/copilot/use-voice.ts` — SpeechRecognition with processLocally=true only when `SpeechRecognition.available({processLocally:true})` says available; otherwise mic hidden (webkit cloud recognition deliberately unused). Speech output off by default, separate toggle; spoken summary carries no names/amounts; details only after "Read details aloud?" click.
- Priorities: score 0–100 = amount (35, relative to largest open invoice in that currency) + days overdue (30, full at 35d) + debtor history (20, avg days late) + promise past due (15). Skips paid, replied, promised (unless date passed), not overdue, opted out/suppressed, excluded, 5-day cooldown. Pinned first. Reasons shown per card.
- Minimal UI: `/copilot` page + `components/copilot/copilot-panel.tsx` (Designer may restyle/replace).
- Tests: unit 39, copilot 22, pg 6, e2e 22 — all pass. Lighthouse (prod build, flags on, :3102): landing 95/100/96/100, /copilot 95/100/96/100 (perf/a11y/BP/SEO).
- Screenshots: /workspace/startup/design/v3/copilot-empty.png, priorities-why-score.png, copilot-conversation.png, copilot-speech-confirm.png, copilot-mobile.png.
- Gaps: no LLM key → only the rule engine was exercised live (LLM path tested with mocks); mic never shown in headless Chrome (no on-device model), so push-to-talk is untested in a real browser; spec says copilot build waits for the first paid pilot (built behind flags anyway); card Approve/Mark-paid buttons not on cards (use dashboard/approvals); Designer's components/app/priorities.ts is a separate older rule list — not yet switched to getTodayCards.
