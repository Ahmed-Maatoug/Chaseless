> This list shows the services Chaseless uses or plans to use. Nothing here is a signed contract yet. Details marked "not yet confirmed" are still being checked (pending legal review).

# Chaseless Subprocessors

**Last updated:** 16 October 2026
Controller-to-processor terms: see the [DPA](/dpa). Changes are notified as described in DPA Clause 6.2.

## Current status: demo only

The only live deployment is a free, self-resetting public **demo** hosted on Vercel, Frankfurt (EU). It uses fake `.example` seed data and a fake outbox (no email is delivered), with checkout off. It holds no real customer data. All other rows are candidates that become active only after the user approves them.

## Subprocessors and candidates

| Service | Purpose | Data processed | Source | Status | Location / transfer mechanism |
|---|---|---|---|---|---|
| **Google (Gemini API**, `generativelanguage.googleapis.com`) | AI assist (copilot answers) | **Planned, not in use.** No data is sent today. AI assist will come with paid plans; it's off and unavailable today. | `lib/llm.mjs`, `app/AI-PROVIDERS.md` | **Planned, not in use.** When AI assist launches on paid plans it will be opt-in, with email address and phone number masking; we will update this list and notify customers first | n/a while not in use |
| Groq (`api.groq.com`) | Alternative AI provider | **Planned, not in use.** No data is sent | `lib/llm.mjs` | **Planned, not in use.** Not approved | n/a |
| **Vercel** | Hosting the demo | Demo data only (fake seed data, the env-defined demo login, request logs) | Hosting configuration | **Demo hosting: Vercel, Frankfurt (EU).** Production hosting plan not yet confirmed | Hosting region: **Demo: Vercel, Frankfurt (EU), fra1. Production: Vercel, Frankfurt (EU).** |
| Database provider (production) | Storing account, invoice, reminder, opt-out and event data | All customer and account data | Demo uses a temporary SQLite file in Vercel's `/tmp`. Production database not yet chosen | not yet confirmed | not yet confirmed |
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
