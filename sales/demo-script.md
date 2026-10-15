# Chaseless — 15-minute demo script (DRAFT, for user approval)
Source: /workspace/startup/prob01-spec.md (v1.1). Unknowns marked TBD. Demo runs on the preview at {{demo_link}} (fake outbox; no real emails are sent). App facts are from QA-REPORT.md Round 6, app/AI-PROVIDERS.md and the app source, as of 15 Oct 2026 at 21:45 (UTC+1).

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

## 4:00–11:00 Walkthrough (7 min: 0.5+1+1+1+1+0.5+1.5+0.5 optional voice) on the current app (v2/v3), at {{demo_link}}
Use the preview at {{demo_link}} (Vercel URL TBD, needs the user's approval to deploy) with the demo account and test data only. There's no real sending: everything goes to a fake outbox. Tie each step to their discovery answers. Only show what's built.

1. **Import (30s):** upload a CSV with debtor name, email, invoice no., amount, currency and due date. Plan caps are enforced on import (Pilot 10 / Starter 30 / Growth 150).
2. **Dashboard (1 min):** the key numbers are shown **per currency**, with no mixing of £/$/€ (overdue total with an 8-week trend, plus paid per week). Then:
   - **Cash-in forecast:** "Unpaid amounts by due date (or promised date), next 8 weeks. Late invoices count in this week. A schedule, not a prediction."
   - **Aging bar:** invoices by stage.
3. **/invoices row actions (1 min):** open a row's menu and show **Mark paid / Mark replied / Mark promised / Reopen**. Line: "Marking paid, replied or promised stops that invoice's pending reminders." Stop is manual in v1; replies aren't read automatically.
4. **/clients and /clients/[debtor] (1 min):** the list shows "everyone who owes you, worst first", each with a health badge and days overdue on the oldest invoice. Open a client to see the health score with **"Why this score"**, their invoices, and the **Activity** timeline. (Health scores show once scoring is enabled.)
5. **Approvals: the safety core (1 min):**
   - **Approval gating:** nothing sends until you approve it. Batch approval needs the per-invoice "still unpaid" tick.
   - **Send caps:** max 1 email per debtor every 5 days, sent only in the debtor's business hours.
   - **Stop rules:** a reminder stops on paid, replied or promised.
   - **Opt-out:** an opt-out link is in every email, including edited ones, and it cancels pending drafts.
   - It also auto-pauses on a high bounce or spam rate.
6. **/wins (30s):** "Money you got back and promises you secured": recovered (all time), a feed, and a review streak.
7. **⌘J Chase panel (1.5 min):** press ⌘J/Ctrl+J. It shows today's cards (Approve opens /approvals; Mark paid). Then the chat: "Answers come from your own invoices. Chase never sends anything."
   - Ask "Draft a firmer reminder for INV-1002". It returns a **preview only** ("Proposed draft (not saved)"). Nothing is saved until you click **Save draft**, and even then it's just a draft that still needs approval to send.
   - AI answers (Google Gemini) are **off by default**. Without them, the chat answers from rules only and nothing leaves the server. Show the **AI assist** switch in **Settings**. Note: on the demo link, AI is ON (banner "Sample data, AI on") because the data is fake; say that real accounts start with it off.
   - **Optional voice (30s):** press and hold **Hold to talk** (or hold Space/Enter on the button) and ask "Who should I chase today?". It shows "Listening… release to send", and the question is sent when you let go. Speech recognition runs on the device only. If the browser can't do that, the mic button is hidden, so check the demo browser beforehand and skip this step if there's no mic. "Speak replies aloud" is off by default. Voice is behind a flag, so it needs to be on for {{demo_link}}.
   - On-device privacy mode is off by default. Don't demo it (it isn't shippable yet).
Line: "It's designed to protect your client relationships."

### Talking point: AI and privacy
- AI is **off by default**. Turning it on is your choice in Settings ("Use AI to answer questions in Chase"), and the consent text names Google (Gemini) and the free-tier caveat that Google may use prompts to improve its products. [Quote the exact consent line from the live Settings page; it was just reworded.] Reminder emails are written from templates, not by AI.
- Gemini is the only AI provider that can be called. It only sees your own data. [HOLD until QA live check: do not claim "debtor email addresses are never included" yet.] Nothing goes from the browser to third-party hosts.
- The AI never sends email: drafts are previews until you save them, and sending still needs your approval.
- The subprocessor list and DPA are drafts pending lawyer review (link from Settings).

## 11:00–13:00 Objections
- **"It'll annoy my clients."** You approve every email, it's capped at 1 per 5 days, and it stops on reply/payment/promise. It's written as your business, never a collector.
- **"I can just send reminders myself."** You can, but who's tracking stages and remembering day +21? Chaseless drafts the reminders and you approve them in one batch.
- **"Integrates with Xero/QuickBooks/etc.?"** CSV import in v1. Integrations TBD.
- **"Is my data safe / GDPR?"** AI is off by default, only Gemini can ever be called, and only after you opt in. The DPA and subprocessor list are drafts pending lawyer review. Hosting TBD.
- **"Will the AI email my clients?"** No. The Chase panel has no send path. Drafts are previews until you click Save draft, and sending still needs your approval.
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
