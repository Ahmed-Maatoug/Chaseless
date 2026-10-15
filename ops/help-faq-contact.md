# Chaseless – Help, FAQ and Contact page copy
> Prepared by Ops, 15 Oct 2026. Sources: `app/` (routes, `lib/core.mjs`, `lib/flags.mjs`, `components/app/app-shell.tsx`, settings page), `legal/*.md`, `docs/onboarding.md`, `chaseless-copy-pricing.md`.
> Rules: software, you approve every reminder; designed to protect client relationships; no stats, quotes, SLAs or guarantees. No visible placeholders: open items live only in the Designer notes at the end.
> Blocks tagged **[FLAG: name]** describe features behind a feature flag (default OFF, `lib/flags.mjs`). Show them only if that flag is ON in the deployed environment; otherwise hide the block.

---

# HELP — suggested route: `/help`

## Chaseless help

Chaseless is software that drafts polite payment reminders for your business-to-business invoices. You approve every reminder before it goes out, and it's designed to protect client relationships.

Can't find what you need? See the [FAQ](/help#faq) or [contact us](/contact).

## Getting started (about 10 minutes)

1. **Create your account** at `/signup`. Enter your business name (it signs every reminder, so use the name your clients know), your email and a password of 8+ characters.
2. **Import your unpaid invoices** at `/import` (CSV). See *Import invoices* below.
3. **Optional: set your baseline** at `/baseline` so you can compare days-to-pay before and after.
4. **Generate drafts** on the Dashboard (`/dashboard`) with **Generate due reminder drafts**. Nothing is sent at this step.
5. **Review and approve** at `/approvals`. Tick **Still unpaid** for each invoice you want chased, then **Approve ticked reminders**.
6. **Mark outcomes** as clients pay, reply or promise a date. Reminders for that invoice stop.

**[FLAG: onboarding]** Prefer a guided tour? Open the **Setup wizard** (`/onboarding`) from the sidebar or the command menu.

## Help articles

### Import invoices — `/import`
Upload or paste a CSV with these columns (header row optional):
```
debtor_name,debtor_email,invoice_no,amount,currency,due_date
Example Studio Ltd,ap@example.com,INV-100,1200,GBP,2026-09-30
```
- `currency` is a 3-letter code (USD, GBP, EUR…). `due_date` is YYYY-MM-DD.
- Optional `debtor_tz` column with your client's time zone (e.g. `Europe/London`). If you leave it out, UTC is used.
- Import **unpaid** invoices only. A file with a `paid_date` column is rejected; past payments belong in the baseline.
- Rows with errors and duplicate invoice numbers are skipped and listed so you can fix them.
- If a file would take you over your plan's open-invoice limit (Pilot 10, Starter 50; Growth unlimited), nothing in that file is imported. Remove rows, mark invoices paid, or upgrade.
- Only import invoices to **business** clients that are genuinely owed. Don't include sensitive personal data.

### Set your days-to-pay baseline — `/baseline`
Add past paid invoices as two dates each (`due_date,paid_date`). No names, emails, amounts or invoice numbers; any other column is rejected. You can clear the baseline at any time. The Dashboard then compares your average days-to-pay before and after chasing.

### How reminders are scheduled
When you click **Generate due reminder drafts** on `/dashboard`, Chaseless drafts the latest stage that's due for each invoice:

| When | Tone |
|---|---|
| 3 days before due | Friendly heads-up |
| 3 days after due | Friendly reminder |
| 10 days after due | Follow-up |
| 21 days after due | Second follow-up |
| 35 days after due | Second follow-up |

Only the latest due stage is drafted, so a client never gets a pile of catch-up emails. Drafts are written from templates, signed with your business name.

### Review and approve reminders — `/approvals`
1. Read each draft: recipient, subject and body.
2. Edit the subject or body if you like. Edits are saved when you approve. The opt-out link is always kept.
3. Tick **Still unpaid** for each invoice you want chased. Unticked drafts are not sent.
4. Click **Approve ticked reminders**.

Nothing goes out without your approval.

### What happens after you approve — `/outbox`
Approved reminders are sent only when every safety rule passes. If a rule isn't met yet, the reminder waits and the reason is shown:
- **One email per client every 5 days at most.**
- **Business hours only:** Monday–Friday, 09:00–17:00 in your client's time zone.
- **Opted-out addresses are never emailed.**
- **Automatic pause** of your account's sending if bounces go above 2% or spam complaints above 0.1% of sent reminders.

The **Outbox** shows what has been sent.

### Mark an invoice paid, replied or promised — `/invoices`, `/dashboard`
Use the invoice's **Actions** menu. Marking an invoice **paid**, **replied** or **promised** cancels its pending reminders. For promised, add the date the client gave you.
Reply detection isn't automatic yet, so mark replies by hand.

### Undo a status change — `/invoices`
Marked something by mistake? Use **Undo** on that invoice to restore its previous status. Undo isn't possible if restoring the invoice would take you over your plan's active-invoice limit.

### Clients — `/clients`
See each client and their invoices in one place. Click a client to open their page (`/clients/[client]`).
**[FLAG: health]** Each client shows a payment health indicator.

### Opt-outs
Every reminder ends with an opt-out link. If your client uses it, they get no more automated reminders from your account, and pending reminders to that address are cancelled. You can still email them yourself.

### Wins — `/wins` **[FLAG: wins]**
See invoices that were paid after chasing. **[FLAG: streak]** Keep your streak going by getting invoices paid.

### Weekly digest — `/digest` **[FLAG: digest]**
A weekly summary of your invoices and reminders.

### AI assist (optional, off by default) — `/settings` **[FLAG: copilot + server AI enabled]**
AI assist is off until you turn it on in **Settings → AI assist**.
- When on, your questions and the invoice details they mention are sent to Google (Gemini) to answer them. On Gemini's free tier, Google may use these prompts to improve its products.
- Reminder emails are still written from templates. AI never sends anything.
- Turn it off at any time in Settings.
Open the **Chase copilot** with ⌘J (Ctrl+J on Windows) or from the command menu.

### Keyboard shortcuts and the command menu
Press **⌘K** (Ctrl+K on Windows) to open the command menu. From there you can:
- Go to any page: press **G** then a letter. D Dashboard, I Invoices, C Clients, A Approvals, O Outbox, S Settings (plus W Wins and R Weekly digest where available).
- Import invoices (CSV), review and approve drafts, set your days-to-pay baseline.
- Toggle dark/light theme, or log out.

### Forgot your password — `/forgot`
Enter your email and we'll send a single-use reset link that expires after 1 hour.

### Delete your account — `/account`
**Account → Delete account** permanently erases your account and data. See the FAQ for exactly what's removed.

---

# FAQ — suggested route: `/help#faq` (or `/faq` redirecting there)

## Frequently asked questions

### About Chaseless
**Is Chaseless a debt collection agency?**
No. Chaseless is software for business-to-business invoices. Reminders are written as your business; we never act as a collector or contact consumers.

**Does anything send without me?**
No. It's software, you approve every reminder. Unticked or unapproved drafts are never sent.

**What if a client already paid?**
You confirm each invoice is still unpaid before every batch, and reminders stop as soon as it's marked paid.

**Can I edit drafts?**
Yes. Every draft's subject and body is editable before you approve it. The opt-out link always stays.

**How do you protect my client relationships?**
Chaseless is designed to protect client relationships: polite tone, no threats ever, at most one email per client every 5 days, business hours only in your client's time zone, and an opt-out link in every email.

### Billing
**What does it cost?**
- **Pilot – $49 one-off:** up to 10 invoices over 30 days. We set it up with you, and our team reviews drafts alongside you. Every reminder still needs your approval.
- **Starter – $39/month:** 1 user, up to 50 open invoices, reminder drafts written from templates that you approve, dashboard and cash-in schedule.
- **Growth – $99/month:** everything in Starter, plus unlimited invoices, client health pages, a daily chase list and optional AI chat and voice (off by default; when on, your questions go to Google Gemini). Forecast and weekly digest are coming soon.

Prices are in USD and exclude VAT/sales tax where applicable. No success fees or commission on amounts recovered.

**What counts as an "open" invoice?**
An invoice that's open, replied or promised. Paid invoices don't count toward your limit.

**On the Pilot, who sees my data?**
Our team reviews your drafts with you, so they see your invoice and client contact details. Our reviewers are based in Tunisia. See the [Privacy Policy](/privacy) and [DPA](/dpa) for how that data is protected.

**How do I sign up for a plan?**
Online checkout isn't open yet. [Contact us](/contact) to start a pilot or ask about a plan.

**Can I cancel?**
Yes. You can cancel a monthly plan at any time, and it stays active until the end of the period you've paid for. The Pilot is a one-off payment and doesn't renew.

Cancelling stops future charges. To erase your data as well, delete your account (see below).

### Data and privacy
**Where is my data stored?**
The public demo runs on Vercel in Frankfurt (EU) and uses sample data only. Our subprocessors are listed on the [Subprocessors](/subprocessors) page.

**Is there a data processing agreement?**
Yes. Read the [DPA](/dpa).

**How is my login protected?**
Passwords are stored only as a salted hash, never in plain text, and sessions use random tokens in secure cookies.

**What's deleted when I delete my account?**
Account → Delete account permanently erases from our database: your account, invoices, drafts, sent reminders, outbox history, opt-out records, baseline, digest links, client preferences and analytics events linked to you.
We keep only a **hashed suppression list** of email addresses that opted out of reminders, so those people are never contacted through Chaseless again. The addresses aren't stored in readable form and the list isn't used for anything else.

### AI
**Does Chaseless use AI to write my reminders?**
No. Reminder emails are written from templates. AI never sends anything.

**What's AI assist?** **[FLAG: copilot]**
An optional assistant that answers questions about your invoices. It's off by default; you turn it on in Settings. When on, your questions and the invoice details they mention are sent to Google (Gemini). On Gemini's free tier, Google may use these prompts to improve its products. You can turn it off at any time.

### Deliverability
**Will emails land in spam?**
Your reminders are capped at one per client every 5 days and only go out in business hours. Sending pauses automatically if bounces exceed 2% or spam complaints exceed 0.1%.

**What happens when someone opts out?**
They're never emailed by your account again, and any pending reminders to them are cancelled.

---

# CONTACT — suggested route: `/contact`

## Contact us

We're a small team and happy to help.

**Interested in the pilot or have a question? Reply to the email you received from us.**

New here? Email us at [thunderlock3@gmail.com](mailto:thunderlock3@gmail.com?subject=Chaseless%20pilot) with your business name and roughly how many unpaid invoices you would like chased.

The $49 pilot covers up to 10 invoices over 30 days, and we set it up with you. Chaseless is software, you approve every reminder, and it's designed to protect client relationships.

Before you write, the [Help](/help) and [FAQ](/help#faq) pages may already have your answer.

**Legal**
- [Privacy Policy](/privacy)
- [Data Processing Agreement](/dpa)
- [Subprocessors](/subprocessors)
- [Terms](/terms)

---

# For Designer: features to HIDE or keep out of these pages

## Placeholders kept out of the visible copy (do not render)
- **[SUPPORT EMAIL]** – needs Ahmed's approval before it appears anywhere (no mailto until then). Same for [PRIVACY EMAIL].
- **[COMPANY NAME], [POSTAL ADDRESS], [COMPANY REGISTRATION NUMBER]** – add to /contact only once confirmed (company-formation.md).
- **Refund policy** – terms 5.5 TBD; add a "Can I get a refund?" FAQ once decided. Cancellation answer also pending [CONFIRM] in terms 5.3/5.4.
- **Production hosting region** – TBD; add to "Where is my data stored?".
- **Suppression list retention, backup retention, email provider log deletion** – TBD; add to the deletion FAQ.
- **Sending domain verification (SPF/DKIM/DMARC)** – add to deliverability FAQ when built.
- **Checkout** – the FAQ "How do I sign up?" links to /contact, which is a live page (not a placeholder).
- `[FLAG: …]` tags are build notes, not visible text: render the block without the tag, or hide it if the flag is off.

## Features

Not built / not live (no copy written; hide any link or button):
1. **Sending domain verification (SPF/DKIM/DMARC)** – coming soon, provider TBD.
2. **Real email delivery** – outbox is fake/non-delivering; background sender disabled on Vercel (`dispatchAllHeld`).
3. **Checkout / payments** – `NEXT_PUBLIC_CHECKOUT_ENABLED=false`; no cancel/billing portal. Pricing CTAs go to /contact.
4. **QuickBooks sync** – not built.
5. **Automatic reply detection** – replies marked by hand.
6. **Forecast and weekly digest** – Growth features marked "coming soon"; flags `forecast`/`digest` off.
7. **Plan limits in code** – `PLAN_CAPS` is still pilot 10 / starter 30 / growth 150; approved split is Starter 50 / Growth unlimited (Engineer). No per-plan feature gating or 1-user limit exists in code.
8. **Contact form** – intentionally none.
9. **Waitlist** – off on the demo.

Flag-gated (default OFF in `lib/flags.mjs`); show the tagged blocks only if ON in production:
`copilot` (Chase copilot, ⌘J, AI assist; also needs `COPILOT_LLM_ENABLED=1` + `LLM_PROVIDER=gemini`), `voice`, `webllm`, `priorities`, `insights`, `forecast`, `onboarding` (/onboarding), `digest` (/digest), `wins` (/wins), `streak`, `health`.
Note: ⌘K always lists "Open Chase copilot" and "Setup wizard"; hide them when those flags are off.

Engineering notes for the docs:
- Suppression: `optOut()` already hashes the address into a global suppression table that isn't deleted on account deletion. Privacy policy line 128 says "NOT YET IN CODE"; that note looks outdated, so Engineer/lawyer should confirm and update.
- `/admin` is admin-only; it's left out of the help copy.
