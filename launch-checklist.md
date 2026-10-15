> **DRAFT – not legal advice, needs lawyer review.**
> Chaseless launch checklist, built from the PROB-01 spec v1.1 launch checklist, `chaseless-copy-pricing.md`, `chaseless-analytics.md`, Chief's instructions of 15 Oct 2026 and a review of `app/`. **[USER-ONLY]** = only the user can do or approve it. Untagged items are team/engineer tasks. Nothing here has been done: no one has been contacted, nothing deployed, no money spent.

# Chaseless launch checklist

> **Send authorisation (recorded 15 Oct 2026, 8:44 PM Tunis):** Chief reports the user gave it standing permission in Chief's 1:1 chat at 8:40 PM Tunis time to contact people and send outreach under the user's name. This is as reported by Chief and hasn't been confirmed in this file by the user. Gates before the first send: QA PASS on the final drafts, an inbox connected, the user's real name for {{user_name}}, the batch shown to the user, a few sends per day, and every stop logged.

## 0. Demand test (manual outreach)
- [ ] **[USER-ONLY]** Send the first 20–30 messages one at a time from your personal email or LinkedIn. No bulk sends and no new domain needed.
- [ ] **[USER-ONLY]** Approve each message before it is sent.
- [ ] **[USER-ONLY]** Write plain notes: no tracking links, no open or click tracking.
- [ ] **[USER-ONLY]** Honour any "stop" (or similar) reply right away, and log it ([STOP LOG LOCATION – TBD]) so that person is never contacted again.
- [ ] **[USER-ONLY]** Success bar: at least 3 serious replies **or** 1 paid pilot within 2 weeks of the first send ([DEMAND TEST START DATE]). Record the result before moving on.

## 0a. Free preview (for demand-test prospects)
- [ ] Engineer: run the preview with `PREVIEW_MODE=1` (preview banner on every page, public sign-up closed), `NEXT_PUBLIC_CHECKOUT_ENABLED=false` (checkout off) and the **fake outbox** only (nothing is delivered).
- [ ] **[USER-ONLY or engineer]** Before the preview goes live, remove or re-password the seeded accounts listed in `app/STATUS.md` and `app/scripts/seed.mjs`:
  - `admin@example.com` (admin; random password in data/seed-credentials.txt when seeded outside preview mode. With `PREVIEW_MODE=1`, the seed requires a random `ADMIN_PASSWORD` of 16+ characters. Re-seed or reset it if the database was first seeded outside preview mode)
  - `demo@example.com`: password only in DEMO_PASSWORD env / .preview-secret (never in files)
- [ ] **[USER-ONLY]** Approve exposing the preview through a temporary Cloudflare link (a free, temporary tunnel URL), and decide how long it stays up ([PREVIEW END DATE]). Only fake / `.example` test data goes in the preview.
- [ ] **[USER-ONLY]** Take the tunnel down after the demand test.

## After the demand test passes
- [ ] **[USER-ONLY]** Buy the domain: getchaseless.com or chaseless.io. Check that it's available at a registrar first (I haven't checked). Record the choice as [DOMAIN].
- [ ] **[USER-ONLY]** Set up a mailbox on the new domain ([OUTREACH MAILBOX], with the provider still TBD).
- [ ] **[USER-ONLY]** Add SPF, DKIM and DMARC DNS records for the domain and confirm they pass.
- [ ] **[USER-ONLY]** Warm up the new domain before any cold outreach from it, and keep cold sends low per day ([MAX COLD SENDS PER DAY – TBD]).
- [ ] **[USER-ONLY]** Add a postal address ([POSTAL ADDRESS]) and an unsubscribe link to every outreach email sent from the domain, and keep approving every draft before it is sent.

## 1. Company and legal
- [ ] **[USER-ONLY]** Form or confirm the company entity; fill in [COMPANY NAME], [ENTITY TYPE], [JURISDICTION], [REGISTRATION NUMBER], [REGISTERED ADDRESS].
- [ ] **[USER-ONLY]** Set up legal and privacy contacts: [PRIVACY EMAIL], [LEGAL NOTICES EMAIL], [SUPPORT EMAIL]; decide on a DPO and on EU / UK Art. 27 representatives (counsel to advise if required).
- [ ] **[USER-ONLY]** Confirm how the Tunisia-based Pilot reviewers are engaged ([TUNISIA STAFF ENTITY / ENGAGEMENT TYPE]: employees, contractors or a separate entity).
- [ ] **[USER-ONLY]** Hire a lawyer and have them review `legal/privacy-policy.md`, `legal/terms.md`, `legal/dpa.md`, `legal/subprocessors.md` and `docs/onboarding.md`. Priority questions:
  - [ ] SCC module (2 or 3) and UK Addendum vs IDTA for Pilot staff access from Tunisia (no EU adequacy decision); transfer risk assessment; Tunisia's UK status.
  - [ ] Whether Paddle / Lemon Squeezy as merchant of record is an independent controller or a subprocessor; aligning Terms with its buyer terms.
  - [ ] CCPA applicability thresholds; ICO registration; B2B-only scope (sole traders); confirming the product falls outside debt-collection / consumer-credit rules in the US, UK and EU.
  - [ ] Liability caps, indemnity, governing law, refund policy and cooling-off rights.
- [ ] **[USER-ONLY]** Decide retention periods, the refund policy (including the $49 Pilot), what happens when the Pilot ends, and the notice periods; fill in the `[X]` placeholders.
- [ ] Write the legitimate-interests assessment, DPIA / transfer risk assessment, and records of processing (Art. 30) for the lawyer to review.

## 2. Domain and hosting
- [ ] **[USER-ONLY]** Approve and buy the domain ([DOMAIN]); fill in [APP URL] and the policy URLs.
- [ ] **[USER-ONLY]** Choose the production host before taking payments (Vercel Pro means spending money; otherwise a free tier that allows commercial use. Vercel Hobby is for staging only). Then fill in the hosting region, currently [TBD - pending the user's choice of production host], in the privacy policy, DPA and subprocessors list.
- [ ] **[USER-ONLY]** Choose the database provider (spec mentions Supabase; code uses local SQLite).
- [ ] Don't publish the "Hosted in the EU" FAQ line in `chaseless-copy-pricing.md` until it's true; the legal drafts make no EU-hosting claim.
- [ ] Engineer: Supabase (or chosen DB) health check before each batch; alert and hold the batch if the DB is paused.

## 3. Email sending setup
- [ ] **[USER-ONLY]** Choose the email sending provider and approve any paid plan; until then, stay under the free-tier cap.
- [ ] **[USER-ONLY]** Tell the email provider up front that we send B2B payment reminders on customers' behalf (team drafts the message; the user approves and sends it).
- [ ] **[USER-ONLY]** Set up SPF, DKIM and DMARC for Chaseless's own domain.
- [ ] Engineer: replace the fake outbox with the real provider, keeping `dispatchApproved` as the only send path; add customer domain verification (SPF/DKIM/DMARC); bounce and complaint webhooks with automatic pause (above 2% bounces or 0.1% complaints, per the analytics plan).
- [x] Engineer: "business hours only" sending (Mon–Fri 09–17 in the debtor's time zone): verified in `lib/core.mjs` on 15 Oct 2026.
- [ ] Engineer: once the email provider is picked, build the provider-log deletion step into account deletion (or document the provider's manual request process), and fill in [PROVIDER LOG DELETION STEP – TBD] / [PROVIDER LOG RETENTION – TBD] in the privacy policy and DPA.
- [ ] Engineer: keep verified the safety rules: approval required, "still unpaid" tick, 1 email per debtor per 5 days, stop on paid/replied/promised, opt-out link in every email, no threats (`npm run test:e2e`).

## 4. Payments
- [ ] **[USER-ONLY]** Open the payment account (likely Paddle as merchant of record, Lemon Squeezy as backup; neither confirmed) and accept its terms.
- [ ] **[USER-ONLY]** Confirm final prices (currently assumptions to test: $49 Pilot, $39/mo Starter, $99/mo Growth) and the tax settings.
- [ ] Engineer: build `/checkout` (it doesn't exist yet) and enforce plan limits (10 / 30 / 150 invoices).
- [ ] **[USER-ONLY]** Turn on `NEXT_PUBLIC_CHECKOUT_ENABLED` only after the payment account is approved and live.

## 5. Product and security before real data
- [ ] Engineer: fix the dependency mismatch: `package.json` pins next 14.2.15 and react 18.3.1, but the installed versions are next 15.5.4 and react-dom 19.1.1 (`upgrade.log`), and both Next versions have published security advisories. Upgrade to a patched release and commit the lockfile.
- [x] Verified in code on 15 Oct 2026: 7-day session expiry, password reset, account deletion (wipes all database rows for the client), editable drafts on the Approvals page, plan caps, auto-pause.
- [ ] Engineer: confirm rate limiting and CSRF coverage; build data export.
- [ ] Engineer: on account deletion, keep a hashed suppression list of opted-out emails (used only to block future sends) instead of deleting opt-outs. `deleteAccount` deletes them today. Lawyer to confirm the basis, scope and retention ([SUPPRESSION LIST RETENTION – TBD]).
- [ ] **[USER-ONLY]** Choose the backup retention period ([BACKUP RETENTION: X days]) when you pick the host or database.
- [ ] Engineer: set up backups that expire after [BACKUP RETENTION: X days], and make sure a restore can't bring back deleted accounts.
- [ ] Engineer: confirm the first-party `events` table (now built) stores no IPs, cookies or local-storage IDs.
- [ ] Engineer: give Pilot reviewers MFA-protected, logged, scoped access (no local copies).
- [ ] **[USER-ONLY]** Gemini AI assist: keep real customer data off the free tier until the lawyer signs off, and move to a paid Gemini tier once customers are paying.
- [ ] **[USER-ONLY]** Copilot (spec v1.1): Gemini is the approved LLM (Groq stays off). Approve any paid voice provider (OpenAI Realtime or ElevenLabs) and its spend. Then add each one to `legal/subprocessors.md` and the privacy policy (Section 6A) and remove the TBDs.
- [ ] Engineer: copilot microphone only when on-device speech recognition (`processLocally`) is available; no cloud speech without approval.

## 6. Deploy
- [ ] **[USER-ONLY]** Approve and do the production deploy (staging on a free tier first).
- [ ] **[USER-ONLY]** Approve putting the lawyer-reviewed policies live at their URLs and filling in [DATE].
- [ ] Smoke test on staging with fake `.example` addresses only.

## 7. Outreach and marketing
- [ ] **[USER-ONLY]** Approve every outreach message before it is sent (cold emails, posts, waitlist emails).
- [ ] **[USER-ONLY]** Approve the waitlist consent wording.
- [ ] Keep these out of the copy (no evidence yet): payment-speed percentages, "guaranteed", customer counts, testimonials, logos.
