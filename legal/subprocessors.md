> **DRAFT – not legal advice, needs lawyer review.**
> Lists only services that the code in `app/` (verified against `app/AI-PROVIDERS.md`, `app/DEPLOY.md` and `app/vercel.json` on 15 Oct 2026), the PROB-01 spec, `chaseless-copy-pricing.md` or `copilot-spec.md` actually reference. Nothing here is a signed contract yet. Anything not confirmed is marked not yet confirmed. Locations, certifications and DPA status have not been checked and are not yet confirmed. (pending legal review)

# Chaseless Subprocessors

**Last updated:** 16 October 2026
Controller-to-processor terms: see the [DPA](/dpa). Changes are notified as described in DPA Clause 6.2.

## Current status: demo only

The only planned deployment is a free, self-resetting public **demo** on Vercel (`app/DEPLOY.md`). It uses fake `.example` seed data and a fake outbox (no email is delivered), with checkout off. It holds no real customer data. Nothing has been deployed yet. All other rows are candidates that become active only after the user approves them.

## Subprocessors and candidates

| Service | Purpose | Data processed | Source | Status | Location / transfer mechanism |
|---|---|---|---|---|---|
| **Google (Gemini API**, `generativelanguage.googleapis.com`, model `gemini-2.5-flash`) | AI copilot answers. This is the **only default AI provider** | Only for the client who switched it on: the user's question (max 500 characters), the system prompt, and that client's read-only tool results (invoice numbers, debtor names, amounts, currencies, due dates, status, notes, scores and reasons). **No debtor email addresses**; internal IDs stripped. Drafts never use AI (template only) | `lib/llm.mjs`, `lib/copilot.mjs`, `app/AI-PROVIDERS.md` | **Opt-in.** The client's "AI assist" switch in Settings is **off by default** (`copilot_llm_opt_in` = 0). The server switches (`LLM_PROVIDER=gemini`, `COPILOT_LLM_ENABLED=1`) must also be on. Free vs paid tier: not yet confirmed | Calls are made server side from the host region. Google's processing location and transfer mechanism: not yet confirmed. **Free tier: Google may use prompts to improve its products.** No real customer data goes through the free tier. |
| Groq (`api.groq.com`) | Optional alternative AI provider | Same as Gemini | `lib/llm.mjs` (behind `FLAG_GROQ`) | **not yet confirmed – optional, not approved.** Behind a flag that is off by default (`FLAG_GROQ` unset); never called unless the flag and the client opt-in are both on | not yet confirmed |
| **Vercel** | Hosting the demo | Demo data only (fake seed data, the env-defined demo login, request logs) | `app/DEPLOY.md`, `app/vercel.json` | **Demo hosting (Hobby plan).** Not deployed yet. Production host: Vercel, Frankfurt (EU) (spec: Hobby is for staging only; production needs a plan that allows commercial use) | Hosting region: **Demo: Vercel, Frankfurt (EU), fra1. Production: Vercel, Frankfurt (EU).** |
| Database provider (production) | Storing account, invoice, reminder, opt-out and event data | All customer and account data | Demo uses a temporary SQLite file in Vercel's `/tmp`. Spec mentions Supabase; `DEPLOY.md` suggests e.g. Turso/libSQL or Postgres for anything real | not yet confirmed | not yet confirmed |
| Email sending provider | Delivering approved reminders from the customer's domain; bounce/complaint reporting | Recipient email, debtor name, reminder subject and body, delivery events | Spec ("tell email provider up front…", "free-tier cap"); provider not named | not yet confirmed – provider not chosen; demo uses the fake outbox | not yet confirmed |
| OpenAI Realtime **or** ElevenLabs (paid voice) | Cloud voice for copilot commands and spoken replies | Customer's voice audio; spoken invoice and debtor details | `copilot-spec.md` ("Needs the user": approve any paid voice provider) | not yet confirmed – would be another subprocessor; out of scope for v1.1 unless approved. Not in the code: no OpenAI or ElevenLabs path exists | not yet confirmed |
| Browser vendor's cloud speech service | Speech recognition in the browser | Customer's voice audio | `copilot-spec.md`, `components/copilot/use-voice.ts` | **not yet confirmed / not used by default.** Browser speech recognition sends audio to a cloud service unless it runs on the device. The code uses `SpeechRecognition` only with `processLocally=true` and hides the mic otherwise, so no cloud speech is used | n/a while on-device only |
| Paddle | Checkout, payment, invoicing, VAT/sales tax as merchant of record | Purchaser name, email, billing address, payment details, plan | Chief / spec ("Paddle or Lemon Squeezy") | **not yet confirmed – likely choice, not confirmed** | not yet confirmed. Counsel: as merchant of record it may be an independent controller rather than a subprocessor |
| Lemon Squeezy | Backup option for the same payment role | As above | Chief / spec | **not yet confirmed – backup option, not confirmed** | not yet confirmed. Same note as Paddle |

## Staff access outside the EEA/UK (not a third-party vendor)

| Who | Purpose | Data accessed | Location | Transfer mechanism |
|---|---|---|---|---|
| Chaseless Pilot-plan reviewers (engagement type to be confirmed before paid launch) | Reviewing reminder drafts alongside Pilot customers | Debtor names and emails, invoice numbers, amounts, currencies, due dates, reminder drafts | Tunisia (no EU adequacy decision) | EU SCCs + UK Addendum or IDTA – **lawyer to confirm** (DPA Clause 9.2) |

## Data held outside our database

- **Backups:** kept with the hosting / database provider (not yet confirmed) for 30 days. Account deletion erases the live database right away; backup copies expire on that schedule.
- **Email provider message logs:** account deletion doesn't reach these. No email sending provider is used yet; the deletion step will be added once one is picked.

## Not subprocessors

- **OpenAI:** removed and not used. There is no OpenAI code path, and `api.openai.com` appears nowhere in the app code (`app/AI-PROVIDERS.md`, test `qa5.test.mjs`).
- **esm.run (and other CDNs: unpkg, jsdelivr, cdnjs, skypack):** not used. The on-device WebLLM library is installed from npm (pinned version) and bundled into our own app, so it loads from our own domain. The browser's Content-Security-Policy only allows our own origin.
- **WebLLM "privacy mode":** runs entirely in the user's browser. No data goes to any AI host. Off by default, and the model files aren't shipped yet.

- **Analytics:** first-party event log in our own database. No third-party analytics, no cookies, no local-storage identifiers.
- **QuickBooks:** "sync coming" in marketing copy; not built and not used.
- **Customer's own mailbox:** replies to reminders go to the customer's own inbox, not through Chaseless.
