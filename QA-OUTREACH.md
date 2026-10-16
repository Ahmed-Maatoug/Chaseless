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

---
# Final batch check (16 Oct 2026, ~00:15 Tunis, read-only, nothing sent)
Files: growth/outreach-drafts.md (21 first emails + 21 LinkedIn notes), sales/followups.md (42 follow-ups), growth/leads.csv, growth/lead-emails.csv, and the *.pre-name.md copies. Pricing was compared against the live https://chaseless-nine.vercel.app/pricing.

**Verdict: BLOCK.** The copy is clean, but 4 compliance and sender items have to be fixed before any send. Fixes are listed at the end.

## Passed
- **Diff vs pre-name copies:** only `{{user_name}}` → `Ahmed`. That's 43 changed lines in the drafts (21 sign-offs + 21 LinkedIn notes + 1 header line) and 42 in the follow-ups. Nothing else changed.
- **Placeholders:** 0 `{{`, 0 TODO/TBD, 0 `[ ]` or `[BRACKET]` in either file.
- **Recipients:** 21 leads in leads.csv (10 UK, 11 US), all `draft - not contacted`. Every lead has a public detail source and contact URL, and lead-emails.csv covers the same 21 names. No duplicate companies or addresses. 17 are role addresses (info@, hello@, hi@, workwith@, ask@, friends@, eat@, howdy@). 4 have no published email and use a contact form: HeadChannel, Mightybytes, Four Kitchens, Palantir.net. Personal and billing addresses were avoided (Hactar uses hello@ rather than gemma@; Mightybytes doesn't use accounts@). Stuff & Nonsense's howdy@ reaches a solo owner, which is acceptable.
- **Stop line:** `Reply "stop" and I won't contact you again.` appears in 42/42 first emails and LinkedIn notes and 42/42 follow-ups. The earlier single-quote issue is fixed.
- **Stop rules:** followups.md says no follow-up after "stop" or after any reply, step 2 on day 3 and step 3 on day 7 only if there's no reply, same thread, all logged in the Stop / reply log (21 rows, empty).
- **Claims vs the live site:** $49 one-time pilot, up to 10 invoices over 30 days, "we set it up with you", Starter $39/mo, Growth $99/mo. All match /pricing. The 10/50/unlimited caps aren't stated in the emails, so nothing conflicts. "You approve every reminder" and "designed to protect client relationships" match. No stats, testimonials, AI claims or success fees.
- **Demo link:** no links at all, by design ("No links, no tracking"), so there's no wrong demo URL. If one is added, it must be exactly https://chaseless-nine.vercel.app.
- **DRAFT – NOT SENT** headers on both files. Sending is manual, one at a time, only after approval.

## Fixes required (BLOCK until 1–4 are done)
| # | File | Problem | Fix | Owner |
|---|---|---|---|---|
| 1 | growth/outreach-drafts.md (21 emails), sales/followups.md (42) | **No sender display or address given.** "'Ahmed from Chaseless' <thunderlock3@gmail.com>" appears nowhere | Add `From: Ahmed from Chaseless <thunderlock3@gmail.com>` to the header of each file (or above each email) | Growth (drafts), Sales Manager (follow-ups) |
| 2 | Both files, the 11 US leads (Happy Cog, Sparkbox, Mightybytes, Four Kitchens, Palantir.net, Cantilever, Highland, Mule Design, SuperFriendly, Sanctuary Computer, Fictive Kin) | **CAN-SPAM: no physical postal address** in the emails. outreach-sequence.md still has `{{sender_postal_address}} (TBD)` | The user provides a valid postal address (a PO box or registered-agent address is fine), and it's added under the signature of every US email and follow-up | **User** (address), then Growth / Sales Manager |
| 3 | Both files, the 10 UK leads and any EU leads | **GDPR/PECR: no notice about where the address came from or the legitimate-interest basis** | Add one line under the signature, e.g. "I found your address on your website. I'm writing because Chaseless may be relevant to your business; reply "stop" and I'll delete your details." Also make the privacy page mention outreach contacts | Growth (copy), Ops (privacy note) |
| 4 | growth/outreach-drafts.md header | **No explicit send cap.** It only says "one at a time" | Add "Max 5 first emails per day; batch 1 = the 21 leads over about 5 working days; follow-ups only per the day-3/day-7 rule" | Growth |
| 5 | growth/outreach-drafts.md line 3 | The name swap broke the instruction: "Replace Ahmed." | Change to "Signed as Ahmed." or delete the sentence | Growth |
| 6 | growth/outreach-drafts.md, 4 form-only leads (HeadChannel, Mightybytes, Four Kitchens, Palantir.net) | Sending means submitting a third-party contact form, which is a manual user action. The emails' "Subject" line doesn't apply | Mark these 4 "contact form, paste body manually" and keep them under the same cap and stop rules | Growth |
| 7 | growth/leads.csv | Studio 24 is flagged "~56, OVER ~50" (outside the small-firm ideal customer profile) | Keep it or drop it, user's call; optional | Sales Manager |
| 8 | sales/outreach-sequence.md (not in the batch files, but still referenced) | Still has `{{first_name}}`, `{{sender_name}} (TBD)`, `{{sender_postal_address}} (TBD)`, "Booking link: TBD" | Fill these in, or mark the file superseded by outreach-drafts.md and followups.md | Sales Manager |

---
# Final batch re-check (16 Oct 2026, ~00:20 Tunis, read-only, nothing sent)
Diffs: growth/outreach-drafts.md vs outreach-drafts.pre-qa-final.md, and sales/followups.md vs followups.pre-qa-final.md.

## Verified
- **From line:** `**From:** Ahmed from Chaseless <thunderlock3@gmail.com>` in the header of both files ✔
- **Cap and schedule:** drafts header says at most 4 first emails per batch per day, UK batch at 11:30 and US batch at 15:00 Tunis, follow-ups only on day 3 and day 7 and never after a reply or "stop", with same-day logging. The follow-ups header points to the same cap ✔. The 9 UK leads take 3 send days.
- **UK notice:** "I found your address on your company website. I'm contacting you as a business under legitimate interests; you can object at any time by replying "stop", and I'll delete your details." It covers where the address came from, legitimate interests, the right to object and deletion. It's in **all 9 remaining UK first emails** and **all 18 UK follow-ups** ✔. Studio 24's dropped first email also still carries it, which is harmless.
- **US:** `[POSTAL ADDRESS]` appears in all 11 US first emails and all 22 US follow-ups ✔. Each US first email is marked held, and the follow-ups header says US follow-ups are held until the address is filled in ✔.
- **Studio 24:** the first email is marked "DROPPED … Do not send". Both follow-ups were removed, and the header is marked DROPPED ✔.
- **Contact-form leads:** HeadChannel, Mightybytes, Four Kitchens and Palantir.net are marked "Contact form only: paste the body … by hand" ✔
- **"Replace Ahmed."** is gone ✔
- **sales/outreach-sequence.md** is marked "SUPERSEDED" at the top ✔
- **No other content changed.** Every diff line is one of the additions above or the removed Studio 24 follow-ups. Message bodies, prices, stop lines and sources are unchanged ✔
- Both files still say **DRAFT – NOT SENT**. The only TODO is the intended `[POSTAL ADDRESS]` marker, and there are 0 `{{` placeholders ✔

## Still open
| # | Item | Severity | Owner |
|---|---|---|---|
| 1 | **The privacy policy has no outreach-contacts section** (in neither legal/privacy-policy.md nor app/content/legal/privacy-policy.md). The UK notice promises "legitimate interests… object… I'll delete your details", but the policy only covers customers and site visitors. Add a section: business contact details collected from public company websites; purpose, B2B introductions; basis, legitimate interests (Art. 6(1)(f)) with the LIA; right to object by replying "stop"; deletion on objection, keeping only a suppression entry so we never contact them again; retention, e.g. deleted within 6 months if there's no reply. Then deploy the live /privacy page. | **Blocks UK** | Ops (copy), Engineer (redeploy) |
| 2 | HeadChannel is contact-form only, so "I found your address on your company website" is inaccurate. Change it to "I found your contact form on your company website" | Low | Growth |
| 3 | US follow-ups are held only through the file header. Optionally add "HELD" to each US follow-up heading, as in the first emails | Low | Sales Manager |
| 4 | The Stop / reply log still lists Studio 24. Mark it "dropped" | Low | Growth |
| 5 | US `[POSTAL ADDRESS]` | Blocks US | **User (Ahmed)** |

## Verdicts
- **UK batch (9 leads): BLOCK.** The emails themselves are ready. The one remaining dependency is the privacy policy's outreach-contacts section (item 1). Items 2 and 4 are quick text fixes.
- **US batch (11 leads): HELD** until Ahmed supplies the postal address.

# Live /privacy check (dpl_DkbehAfqDHX1sfsdnnvZEK8JJUWe, 16 Oct 2026 ~00:35 Tunis)
Live Section 3.C now exists, but it's an older draft than legal/privacy-policy.md:
- ✔ It covers public company websites, legitimate interests (Art. 6(1)(f)), the hashed do-not-contact entry, sending by hand from Gmail with no tracking pixels, and the US postal address.
- ✘ "Right to object" lacks "**right away**", so it doesn't promise immediate deletion.
- ✘ "How long we keep it" shows the placeholder **"within [X DAYS – suggest 90] of the last email"**, not "no later than 6 months".

## Verdicts
- **UK batch: BLOCK.** The live /privacy page doesn't yet match the notice's promises (immediate deletion, 6-month retention). Fix: redeploy with the current privacy policy (Engineer), then re-check /privacy. This is a quick check once deployed.
- **US batch: HELD** until Ahmed supplies the postal address.
- Low items 2–4 from the final batch check are unchanged.

# Live /privacy re-check (16 Oct 2026 ~07:25 Tunis, Chief, read-only)
- ✔ Live Section 3.C now says "delete your details **right away**" and "no later than 6 months after our last email". No `[X DAYS` placeholder remains. It matches legal/privacy-policy.md.
- ✔ Low item 2 (HeadChannel "contact form" wording) and item 4 (Studio 24 marked DROPPED in the Stop / reply log) are done.
- **UK batch: CLEAR** for 11:30 Tunis today (max 4, per the cap).
- **US batch: still HELD** until Ahmed supplies the postal address.
