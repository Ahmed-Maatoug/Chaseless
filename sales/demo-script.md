# Chaseless — 15-minute demo script (DRAFT, for user approval)
Source: /workspace/startup/prob01-spec.md (v1.1). Unknowns marked TBD. Demo runs on local app with fake outbox; no real emails are sent.

## 0:00–1:00 Open
"Thanks, {{first_name}}. Plan: a few questions about how {{company}} handles late invoices, a 7-minute walkthrough, then whether a pilot makes sense. OK?"

## 1:00–4:00 Discovery
1. How many invoices are overdue right now, and roughly what total?
2. Who chases them today, and how many hours a month does it take?
3. What do you use for invoicing? (CSV export available? Direct integrations: TBD/not in v1)
4. What's stopped you chasing harder? (Usually fear of damaging the relationship.)
5. Have you lost a client or had a bad moment over a reminder?
6. Where are your clients: US, UK, EU? Which currencies?
7. Who else would sign off on trying a tool like this?

## 4:00–11:00 Walkthrough (tie each step to their answers)
1. **CSV import:** debtor name, email, invoice no., amount, currency, due date.
2. **Dashboard:** overdue total, invoices by stage, drafts awaiting approval, paid count.
3. **Schedule:** reminders at 3 days before due, then +3, +10, +21, +35 days overdue. Polite, under your own brand. We never threaten and never act as a debt collector.
4. **Approval gating:** "Nothing sends until you approve it." Show batch approval and the per-invoice "still unpaid" tick.
5. **Send caps:** max 1 email per client every 5 days, so no one gets spammed.
6. **Stop rules:** a sequence stops automatically when the client pays, replies, or promises to pay. (Promise-to-pay tracking is on Growth.)
7. **Opt-out:** every email carries an opt-out link.
Line: "It's designed to protect your client relationships."

## 11:00–13:00 Objections
- **"It'll annoy my clients."** You approve every email, it's capped at 1 per 5 days, and it stops on reply/payment/promise. It's written as your business, never a collector.
- **"I can just send reminders myself."** You can, but who's tracking stages and remembering day +21? Chaseless drafts the reminders and you approve them in one batch.
- **"Integrates with Xero/QuickBooks/etc.?"** CSV import in v1. Integrations TBD.
- **"Is my data safe / GDPR?"** DPA and subprocessor list are being prepared (TBD, pending lawyer review). Hosting TBD.
- **"Do you take a cut of what we recover?"** No success fees in v1.
- **"Too expensive."** Start with the $49 pilot on 10 invoices and compare against the hours you spend chasing.
- **Results/ROI claims:** none yet. Don't quote numbers (TBD after pilots).

## 13:00–14:00 Pricing (per spec; assumptions under test)
- **Pilot:** $49 one-off, up to 10 overdue invoices, 30 days
- **Starter:** $39/mo, up to 30 active invoices
- **Growth:** $99/mo, up to 150 invoices + promise-to-pay tracking
- GBP/EUR pricing: TBD. Checkout: TBD (payment provider pending user choice).

## 14:00–15:00 Close
"Based on the [N] overdue invoices you mentioned, the pilot fits. Send me a CSV of up to 10, and you'll have drafts to approve within [TBD]. Shall we start the pilot?"
- Yes: agree CSV handoff and kickoff date. Payment link TBD (checkout flag off until user approves the provider).
- Not yet: book a follow-up date; note the objection.
- No: thank them, and stop all outreach to them.
