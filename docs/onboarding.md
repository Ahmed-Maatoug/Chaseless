> **DRAFT – not legal advice, needs lawyer review.**
> Customer onboarding guide. Prepared from `chaseless-copy-pricing.md` (copy and pricing source), the PROB-01 spec v1.1 and the local MVP in `app/` as of 15 Oct 2026. Steps marked *(coming soon)* are not built yet. `[BRACKETED]` items are open placeholders.

# Getting started with Chaseless

**Get paid without the awkward follow-ups.** Chaseless drafts polite, escalating payment reminders under your brand. You approve every one before it goes out.

Chaseless is for business-to-business invoices only. Reminders are written as your business. We never act as a debt collector, never threaten, and never contact consumers.

## 1. Pick a plan

| Plan | Price | What you get |
|---|---|---|
| Pilot | $49 one-off | Chase up to 10 overdue invoices for 30 days, with our team reviewing drafts alongside you |
| Starter | $39/month | Up to 50 open invoices, full reminder sequences, dashboard. Starter: 1 user |
| Growth | $99/month | Unlimited invoices, promise-to-pay tracking, client health, daily chase list, cash-flow forecast, weekly digest, AI chat and voice (opt-in), priority support |

Cancel anytime. Prices exclude VAT/sales tax where applicable. *(Checkout coming soon. Join the waitlist on the home page in the meantime.)*

**Pilot note:** on the Pilot, our team reviews your drafts with you, so they will see your invoice and client contact details. Our reviewers are based in Tunisia; see our Privacy Policy and DPA for how that data is protected.

## 2. Create your account

1. Go to [APP URL]/signup.
2. Enter your **business name**. This is how every reminder is signed, so use the name your clients know.
3. Enter your email and a password (8+ characters).

## 3. Verify your sending domain *(coming soon)*

Emails will come from your own domain and replies will land in your own inbox. You'll add SPF, DKIM and DMARC records at your domain host so reminders are trusted and stay out of spam. [STEP-BY-STEP INSTRUCTIONS – TBD once the email provider is chosen]

## 4. Import your invoices

1. Open **Import**.
2. Upload a CSV, or paste it in, with these columns (header row optional):

```
debtor_name,debtor_email,invoice_no,amount,currency,due_date
Acme Ltd,ap@acme.example,INV-100,1200,GBP,2026-09-30
```

- `currency`: 3-letter code (USD, GBP, EUR…)
- `due_date`: YYYY-MM-DD
- Optional `debtor_tz` column: your client's time zone (e.g. `Europe/London`, `America/New_York`). If left out, UTC is used.
- This import is for **unpaid** invoices only. A file with a `paid_date` column is rejected; past payments go in the optional baseline (step 4b).
- Imports that would exceed your plan's limit (Pilot 10, Starter 50 open invoices; Growth unlimited) are blocked as a whole.
- Invalid rows and duplicate invoice numbers are skipped and listed so you can fix them.
- Only import **business** clients' invoices that are genuinely owed and unpaid. Don't include sensitive personal data.

*(QuickBooks sync coming.)*

## 4b. Set your baseline (optional)

To compare your average days-to-pay before and after Chaseless, open **Set your baseline** and add past paid invoices as just two dates each:

```
due_date,paid_date
2026-07-01,2026-08-04
```

No client names, emails, amounts or invoice numbers. Any other column is rejected. You can clear the baseline at any time.

## 5. Generate drafts

On the **Dashboard**, click **Generate due reminder drafts**. Reminders follow this schedule:

| When | Tone |
|---|---|
| 3 days before due | Friendly heads-up |
| 3 days after due | Friendly reminder |
| 10 days after due | Follow-up |
| 21 days after due | Second follow-up |
| 35 days after due | Second follow-up |

Only the latest due stage is drafted, so a client never gets a pile of catch-up emails. Nothing is sent at this step.

## 6. Approve a batch

1. Open **Approvals**.
2. Read each draft (recipient, subject, body) and edit the subject or body if you want. Your edits are saved when you approve. The opt-out link is always kept.
3. Tick **Still unpaid** for each invoice you want chased. Unticked drafts are not sent.
4. Click **Approve ticked reminders**.

## 7. What protects your client relationships

- **You approve every reminder.** Nothing sends without you.
- **Max one email per client every 5 days.** Extra approved reminders wait until the gap has passed.
- **Automatic stop.** On the Dashboard, mark an invoice **paid**, **replied** or **promised** and its pending reminders are cancelled. *(Automatic reply detection coming soon; mark replies by hand for now.)*
- **Opt-out link in every email.** If a client opts out, they get no more automated reminders from you.
- **Polite tone, no threats ever.**
- **Business hours only.** Reminders go out Monday–Friday, 09:00–17:00 in your client's time zone. Approved reminders outside those hours wait for the next window.
- **Automatic pause** if bounces exceed 2% or spam complaints exceed 0.1%.

## 8. Track results

The Dashboard shows your overdue total (per currency), invoices by stage, drafts awaiting approval, paid count, and average days-to-pay (your baseline compared with invoices paid after chasing). *(Promise-to-pay tracking on Growth coming soon.)*

## Deleting your account

Account → Delete account permanently erases your account, invoices, drafts, sent reminders, outbox history, opt-out records, baseline and analytics events from our database. We keep only a hashed list of opted-out email addresses so those people are never contacted again. Backups expire within [BACKUP RETENTION: X days]. Email provider logs: [PROVIDER LOG DELETION – TBD].

## Help

[SUPPORT EMAIL] · Privacy Policy: [PRIVACY POLICY URL] · Terms: [TERMS URL] · DPA: [DPA URL] · Subprocessors: [SUBPROCESSOR LIST URL]
