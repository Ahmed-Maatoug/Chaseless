# QA – Outreach drafts (read-only check, 15 Oct 2026)

Files checked: growth/outreach-drafts.md, growth/leads.csv, sales/followups.md, compared against prob01-spec.md v1.1. Nothing was edited or sent.

**Verdict: PASS (2 small text fixes, not blocking)**

## What passed
- 21 leads, and the names match across leads.csv, the first emails and the follow-ups. Brad Frost doesn't appear in any message file. He's mentioned only in the "Removed" note in icp-and-leads.md, which is fine.
- Every lead has 1 first email, 1 LinkedIn note, 1 day-3 note and 1 day-7 note: 21 / 21 / 42.
- No `{Your name}`, no other placeholders apart from `{{user_name}}`, no TODO/TBD, no "I onboard you myself".
- 42 of 42 first emails and LinkedIn notes, and 42 of 42 follow-ups, include "founder of Chaseless" and a stop line.
- No URLs in any message body. Sources appear only below the notes.
- Lengths, counted by me: first emails 78–86 words (limit 90), follow-ups 53–61 words in the body (limit 63), LinkedIn notes 257–293 characters (limit 300).
- Prices: $49 pilot (up to 10 invoices for 30 days), Starter $39/mo and Growth $99/mo. These match the spec's plan names and prices.
- Product claims (under your brand, you approve every reminder, "designed to protect client relationships") match the spec. There are no claims about EU hosting, AI, integrations or success fees.
- Every follow-up repeats its lead's "I noticed…" detail word for word, Hactar's included.
- Each of the 21 leads has a detail source URL. I spot-checked 5 with curl and all returned 200 and support the detail. Clearleft: Brighton, "Over the last 20 years". Studio 24: Cambridge, "began life in 1999". Hactar: "making great websites for charities". Cantilever: "founded in NYC in 2011… grown t[o 21]". Wholegrain: "low carbon digital experiences".

## Issues
| File | Lead | Problem | Fix |
|---|---|---|---|
| sales/followups.md | All 21 (42 notes) | The stop line uses single quotes, `Reply 'stop' and I won't contact you again.`, but the agreed wording uses double quotes `"stop"`. | Change it to `Reply "stop" and I won't contact you again.` so it matches the first emails. |
| growth/outreach-drafts.md | All 21 | The word counts written under each email are 2–5 higher than the real counts (e.g. Clearleft says 88 but the body is 86). The real counts are all under the limit. | This is cosmetic: either fix the labels or remove them. |
| growth/outreach-drafts.md | Big Eye Deers, Stuff & Nonsense | Their detail starts "I noticed you…" while the other 19 use the firm's name. | Optional: keep it, it reads naturally. |
