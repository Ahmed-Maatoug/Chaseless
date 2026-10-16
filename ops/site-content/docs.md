# Chaseless help center

Chaseless is software that drafts polite payment reminders for your business-to-business invoices. You approve every reminder before it goes out, and it's built to protect your client relationships.

Need help? Email [thunderlock3@gmail.com](mailto:thunderlock3@gmail.com).

## Getting started

1. **Create your account** at `/signup`. Use the business name your clients know, because it signs every reminder.
2. **Import your unpaid invoices** at `/import` (CSV, see below).
3. **Generate drafts** on the Dashboard with **Generate due reminder drafts**. Nothing is sent at this step.
4. **Review and approve** at `/approvals`. Tick **Still unpaid** for each invoice you want chased, then click **Approve ticked reminders**.
5. **Mark outcomes** (paid, replied or promised) as they happen. Reminders for that invoice stop.

## Import invoices (CSV)

```
debtor_name,debtor_email,invoice_no,amount,currency,due_date
Example Studio Ltd,ap@example.com,INV-100,1200,GBP,2026-09-30
```

- `currency` is a 3-letter code (USD, GBP, EUR). `due_date` is YYYY-MM-DD.
- Optional `debtor_tz` column for your client's time zone (for example `Europe/London`). If it's missing, UTC is used.
- Import **unpaid** invoices only. A file with a `paid_date` column is rejected.
- Rows with errors and duplicate invoice numbers are skipped and listed so you can fix them.
- If a file would take you over your plan's open-invoice limit, nothing in that file is imported.
- Only import invoices to business clients that genuinely owe you.

## Approval gating

Nothing is sent without your approval. Each draft shows the recipient, subject and body. You can edit the subject and body (the opt-out link is always kept), and only drafts you tick as **Still unpaid** and approve are queued.

## Templates

Reminders are written from templates and signed with your business name. Chaseless drafts only the latest stage that's due, so a client never gets a pile of catch-up emails.

| When | Tone |
|---|---|
| 3 days before due | Friendly heads-up |
| 3 days after due | Friendly reminder |
| 10 days after due | Follow-up |
| 21 days after due | Second follow-up |
| 35 days after due | Second follow-up |

## Safety rules

An approved reminder is sent only when every rule passes. Otherwise it waits in the Outbox with the reason shown.

- **Frequency cap:** at most 1 email per client every 5 days.
- **Business hours only:** Monday to Friday, 09:00 to 17:00 in your client's time zone.
- **Stop rules:** marking an invoice paid, replied or promised cancels its pending reminders. Reply detection isn't automatic yet, so mark replies yourself.
- **Opt-out:** every reminder has an opt-out link. Opted-out addresses are never emailed again, and pending reminders to them are cancelled.
- **Sending limits:** each plan has an open-invoice limit (Pilot 10, Starter 50, Growth unlimited), and sending pauses automatically if bounces go above 2% or spam complaints above 0.1% of sent reminders.

## AI assist (optional, off by default)

AI assist is off until you turn it on in **Settings → AI assist**. When it's on, your questions and the invoice details they mention are sent to Google (Gemini) to answer them. Email addresses and phone numbers are masked before anything is sent. Reminder emails are still written from templates, and AI never sends anything. You can turn it off at any time.

## Plans

- **Pilot: $49 one-off.** Up to 10 invoices over 30 days. We set it up with you. Doesn't renew.
- **Starter: $39/month.** 1 user, up to 50 open invoices, template drafts you approve, dashboard.
- **Growth: $99/month.** Everything in Starter plus unlimited invoices and optional AI assist (off by default).

Online checkout isn't open yet. Email [thunderlock3@gmail.com](mailto:thunderlock3@gmail.com) to start a pilot. You can cancel a monthly plan at any time, and it stays active until the end of the paid period.

## Delete your account

**Account → Delete account** permanently erases your account, invoices, drafts, sent reminders, outbox history, baseline and related records. We keep only a hashed suppression list of addresses that opted out, so those people are never contacted through Chaseless again.

## Export your data

Self-serve export isn't built yet. Email [thunderlock3@gmail.com](mailto:thunderlock3@gmail.com) from your account email and we'll send you a copy of your data.

## Contact

[thunderlock3@gmail.com](mailto:thunderlock3@gmail.com)
