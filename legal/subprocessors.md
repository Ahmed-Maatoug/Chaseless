> **DRAFT – not legal advice, needs lawyer review.**
> Lists only services that the code in `app/`, the PROB-01 spec, `chaseless-copy-pricing.md` or `copilot-spec.md` actually reference. Nothing here is a signed contract yet. Anything not confirmed is marked **TBD**. Locations, certifications and DPA status have not been checked and are **TBD**. Do not publish until each row is confirmed.

# Chaseless Subprocessors

**Last updated:** [DATE]
Controller-to-processor terms: see the DPA ([DPA URL]). Changes are notified as described in DPA Clause 6.2.

## Current status: nothing hosted

The local MVP uses a local SQLite file and a fake outbox. It delivers no email, takes no payments, and is not deployed. **No subprocessor currently receives customer data.** The rows below are candidates that become active only after the user approves them.

## Subprocessors and candidates

| Service | Purpose | Data processed | Source | Status | Location / transfer mechanism |
|---|---|---|---|---|---|
| OpenAI | Optional AI rewording of reminder drafts | Draft body: debtor name, invoice number, amount, currency, due date, business name, opt-out link | `lib/core.mjs` (called only if `OPENAI_API_KEY` is set; the endpoint can be changed via `LLM_URL`) | **TBD** – off by default; decide whether to offer it at launch | TBD |
| Production hosting provider | Running the web app | All account and customer data in transit/at runtime; request logs | Spec names Vercel (Pro for production; Hobby is staging only) or "a free tier that allows commercial use" | **TBD - pending the user's choice of production host** | Hosting region: TBD - pending the user's choice of production host |
| Database provider | Storing account, invoice, reminder, opt-out and event data | All customer and account data | Spec references a Supabase health check before each batch; current code uses local SQLite | **TBD** | TBD |
| Email sending provider | Delivering approved reminders from the customer's domain; bounce/complaint reporting | Recipient email, debtor name, reminder subject and body, delivery events | Spec ("tell email provider up front…", "free-tier cap"); provider not named | **TBD** – provider not chosen | TBD |
| LLM provider for the copilot (spec v1.1) | Copilot suggestions, explanations and typed commands | Invoice and debtor data (debtor name, amount, days overdue, draft text) and the customer's commands | `copilot-spec.md` (spec only, not built) | **TBD** – provider not chosen | TBD |
| OpenAI Realtime **or** ElevenLabs (paid voice) | Cloud voice for copilot commands and spoken replies | Customer's voice audio; spoken invoice and debtor details | `copilot-spec.md` ("Needs the user": approve any paid voice provider) | **TBD** – would be another subprocessor; out of scope for v1.1 unless approved | TBD |
| Browser vendor's cloud speech service | Speech recognition in the browser | Customer's voice audio | `copilot-spec.md` | **TBD** – browser speech recognition sends audio to a cloud service unless it runs on the device. The spec only enables the mic with on-device recognition (`processLocally = true`), so no cloud speech in v1.1 unless approved | TBD |
| Paddle | Checkout, payment, invoicing, VAT/sales tax as merchant of record | Purchaser name, email, billing address, payment details, plan | Chief / spec ("Paddle or Lemon Squeezy") | **TBD – likely choice, not confirmed** | TBD. Counsel: as merchant of record it may be an independent controller rather than a subprocessor |
| Lemon Squeezy | Backup option for the same payment role | As above | Chief / spec | **TBD – backup option, not confirmed** | TBD. Same note as Paddle |

## Staff access outside the EEA/UK (not a third-party vendor)

| Who | Purpose | Data accessed | Location | Transfer mechanism |
|---|---|---|---|---|
| Chaseless Pilot-plan reviewers ([TUNISIA STAFF ENTITY / ENGAGEMENT TYPE]) | Reviewing reminder drafts alongside Pilot customers | Debtor names and emails, invoice numbers, amounts, currencies, due dates, reminder drafts | Tunisia (no EU adequacy decision) | EU SCCs + UK Addendum or IDTA – **lawyer to confirm** (DPA Clause 9.2) |

## Data held outside our database

- **Backups:** kept with the hosting / database provider (TBD) for [BACKUP RETENTION: X days]. Account deletion erases the live database right away; backup copies expire on that schedule.
- **Email provider message logs:** account deletion doesn't reach these. Deletion step: [PROVIDER LOG DELETION STEP – TBD, once a provider is picked].

## Not subprocessors

- **Analytics:** first-party event log in our own database. No third-party analytics, no cookies, no local-storage identifiers.
- **QuickBooks:** "sync coming" in marketing copy; not built and not used.
- **Customer's own mailbox:** replies to reminders go to the customer's own inbox, not through Chaseless.
