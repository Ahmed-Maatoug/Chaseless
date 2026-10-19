# Lawyer review list (16 October 2026)

Covers `privacy-policy.md`, `terms.md`, `dpa.md` and `subprocessors.md`. All drafts keep their DRAFT header. Prepared by Ops; not legal advice.

## Needs Ahmed

- **Legal name: Ahmed must confirm himself** that the controller/contracting party is "Ahmed Maatoug, trading as Chaseless" (Chief's instruction; this implies a sole trader set-up, see `company-formation.md`).
- Entity type and registration number (left out of all public pages).
- Full registered/postal address (pages say "Tunisia (full postal address available on request at thunderlock3@gmail.com)").
- UK ICO registration number / fee status (left out of the public page).
- Engagement type of Tunisia-based Pilot reviewers (employees, contractors or separate entity).
- Lead supervisory authority, if any.
- Governing law and courts (terms.md had no value set; now "to be confirmed before paid launch").
- Payment provider (refund policy and no-rollover decided 19 Oct 2026; see terms 5.3, 5.5).

## Lawyer must confirm

- Public pages now say a DPO, an EU representative (GDPR Art. 27) and a UK representative (UK GDPR Art. 27) are **not appointed and not currently required**. Lawyer must confirm this.
- `dpa.md` 10.4 previously said the suppression list was not yet in code; it now follows Engineer's 16 Oct 2026 confirmation that hashed opt-outs survive account deletion.

- **Pilot refund and B2B status (added 19 Oct 2026):** terms 5.5 presents the full no-questions Pilot refund within 30 days as a voluntary policy and states that EU Consumer Rights Directive / UK Consumer Contracts Regulations 2013 cooling-off rights do not apply because the Service is B2B only. Lawyer must confirm both points (including sole-trader customers, terms 1.3).

## Values chosen by Ops (defaults to check)

| Item | Value | Where |
|---|---|---|
| Waitlist retention | until launch + 6 months, or unsubscribe | privacy 8 |
| Account data after closure | deleted within 30 days | privacy 8 |
| Customer data return/delete after term | 30 days | privacy 8, DPA 10.1 |
| Suppression list | as long as needed to honour the opt-out | privacy 8, DPA 10.4 |
| Backups | 30 days | privacy 8, terms 9, DPA 10.2 / Annexes, subprocessors |
| Billing records | 6 years (UK tax law) | privacy 8 |
| Logs and usage events | 30 days | privacy 8 |
| Notice of policy / terms / price changes | 30 days | privacy 12, terms 5.6 & 13 |
| Subprocessor change notice | 30 days by email to account owner | DPA 6.2 |
| Breach notice to customer | 48 hours (existing draft value) | DPA 8 |
| Audit notice | 30 days (existing draft value) | DPA 11 |
| Liability cap | 12 months' fees (existing draft value) + statutory carve-out sentence | terms 10 |
| CCPA verification | confirm from the email linked to the account/data | privacy 10 |

Facts from the code (15–16 Oct 2026): `events` table has no IP column; IPs are only held in memory for rate limits; app logs are errors/alerts only; cookies are `sid` (7 days), `cq` (demo AI counter, 2 days), `owner` (founder only); no analytics cookies or local storage; no app email sending; no payment provider; AI assist is locked off for everyone (COPILOT_LLM_ENABLED=0 in production since 16 Oct 2026, no outbound AI calls verified by QA); Gemini is planned for paid plans only.

## Original notes moved out of the public text (word for word)

- privacy-policy.md §1 (Who we are): [DPO NAME AND CONTACT, or "Not appointed – not required" once confirmed by counsel]
- privacy-policy.md §1 (Who we are): [EU REPRESENTATIVE NAME AND ADDRESS, or "Not required" once confirmed]
- privacy-policy.md §1 (Who we are): [UK REPRESENTATIVE NAME AND ADDRESS, or "Not required" once confirmed]
- privacy-policy.md §2 (Billing data row): [PAYMENT PROVIDER – TBD: likely Paddle as merchant of record, Lemon Squeezy as backup; not yet confirmed]
- privacy-policy.md §2 (Usage events row): [CONFIRM BEFORE LAUNCH – not yet built; confirm whether IP address is stored with events]
- privacy-policy.md §2 (Technical logs row): [CONFIRM LOG CONTENTS AND RETENTION]
- privacy-policy.md §3.C: [LAWYER TO CONFIRM: legitimate-interests assessment; PECR position for UK corporate subscribers; CAN-SPAM for US recipients]
- privacy-policy.md §4 (Waitlist updates): [CONFIRM consent wording on form]
- privacy-policy.md §4 (Measure and improve): [LIA TO BE DOCUMENTED]
- privacy-policy.md §5: [CONFIRM COOKIE AND STORAGE LIST AT LAUNCH]
- privacy-policy.md §6A (AI assist): [LAWYER FLAG: AI is off today. Before enabling Gemini on paid plans, confirm Google's paid-tier data processing terms, processing location and transfer mechanism, and the customer notice wording.]
- privacy-policy.md §7 (Hosting): [TBD – LAWYER TO CONFIRM]
- privacy-policy.md §7 (Staff access from Tunisia): [LAWYER TO CONFIRM: Tunisia's status under UK adequacy regulations ("data bridges").]
- privacy-policy.md §7 (Staff access from Tunisia): [LAWYER TO CONFIRM transfer mechanism, module(s), and whether the Tunisian entity or individuals are employees, contractors or a separate legal entity: [TUNISIA STAFF ENTITY / ENGAGEMENT TYPE].]
- privacy-policy.md §8 (Suppression list): [LAWYER TO CONFIRM: lawful basis, whether hashed addresses are still personal data (pseudonymised), retention period and scope. Implemented: opt-outs are stored as a SHA-256 hash of the trimmed, lowercased address, and account deletion does not remove them (Engineer confirmed 16 Oct 2026).]
- privacy-policy.md §9 (Security): [CONFIRM AT LAUNCH]
- privacy-policy.md §10 (Rights, EEA/UK): [LEAD SUPERVISORY AUTHORITY IF ANY]
- privacy-policy.md §10 (California): [COUNSEL TO CONFIRM THRESHOLDS]
- terms.md §1.3: [COUNSEL TO CONFIRM SCOPE FOR SOLE TRADERS / SOLE PROPRIETORS]
- terms.md §5.2: [PAYMENT PROVIDER – TBD: likely Paddle as merchant of record, with Lemon Squeezy as backup; not confirmed.]
- terms.md §5.2: [COUNSEL: align Sections 5.3–5.5 with the chosen provider's buyer terms.]
- terms.md §5.3: [CONFIRM whether Pilot converts to a monthly plan or simply ends.]
- terms.md §5.4: paid period. [CONFIRM]
- terms.md §5.5: [REFUND POLICY – TBD, including whether the $49 Pilot is refundable and any statutory cooling-off rights.]
- terms.md §10: [COUNSEL: set caps, carve-outs (e.g. fraud, death or personal injury caused by negligence, your indemnity, your payment obligations) and data-protection liability.]
- terms.md §11: [COUNSEL TO REVIEW]
- terms.md §14: Governing law: [GOVERNING LAW]. Courts: [JURISDICTION / VENUE]. [COUNSEL: consider mandatory local law for UK/EU business customers.]
- dpa.md §6.2: [COUNSEL TO CONFIRM]
- dpa.md §8: [COUNSEL TO CONFIRM TIMEFRAME]
- dpa.md §9.2(a): [LAWYER TO CONFIRM which module applies, based on [ENTITY JURISDICTION] and [TUNISIA STAFF ENGAGEMENT TYPE – employees / contractors / separate entity]. Note for counsel: EDPB Guidelines 05/2021 treat remote access by an employee who is part of the exporter itself differently from disclosure to a separate importer; Chief has instructed that SCCs be used in all cases, and counsel should confirm the correct approach.]
- dpa.md §9.2(b): [LAWYER TO CONFIRM whether Tunisia is covered by any UK adequacy regulations, and which UK instrument to use.]
- dpa.md §9.2(c): Pilot ends. [LAWYER TO CONFIRM]
- dpa.md §10.4: [LAWYER TO CONFIRM: lawful basis, whether hashed addresses are still personal data (pseudonymised), retention period and scope. NOT YET IN CODE as of 15 Oct 2026: `deleteAccount` currently deletes opt-outs; engineer to build before launch.]
- dpa.md §12: [COUNSEL TO CONFIRM CCPA APPLICABILITY]
- subprocessors.md §Google (Gemini API) row: [LAWYER FLAG: planned, not in use. Confirm Google's paid-tier DPA, location and SCC / UK Addendum position before it goes live.]
- dpa.md §11: [COUNSEL TO CONFIRM]
- subprocessors.md (Google row, also Tunisia row says "lawyer to confirm" in plain text): kept as written.
