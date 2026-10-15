> **DRAFT – not legal advice, needs lawyer review.**
> GDPR Art. 28 / UK GDPR Art. 28 Data Processing Agreement for Chaseless. Prepared from the PROB-01 spec v1.1, `chaseless-copy-pricing.md` and the local MVP code in `app/` as of 15 Oct 2026. Every `[BRACKETED]` item is an open placeholder. **Lawyer must confirm the transfer mechanism for Pilot-plan staff access from Tunisia (Clause 9 and Annex III).**

# Data Processing Agreement

This Data Processing Agreement ("**DPA**") forms part of the Chaseless Terms of Service (the "**Agreement**") between:

- the customer business that accepted the Agreement ("**Customer**", the **controller**); and
- [COMPANY NAME], a [ENTITY TYPE] registered in [JURISDICTION] under number [REGISTRATION NUMBER], at [REGISTERED ADDRESS] ("**Chaseless**", the **processor**).

It applies whenever Chaseless processes Customer Personal Data subject to the EU GDPR (Regulation (EU) 2016/679), the UK GDPR and Data Protection Act 2018, or, where applicable, the California Consumer Privacy Act as amended (CCPA) (together "**Data Protection Laws**"). If this DPA conflicts with the Agreement, this DPA prevails. If it conflicts with the SCCs or UK Transfer Addendum/IDTA, those prevail.

## 1. Definitions

"**Customer Personal Data**" means personal data the Customer uploads to, or generates in, the Service about its own clients and their contacts (see Annex I). Terms such as "controller", "processor", "personal data", "processing", "personal data breach" and "supervisory authority" have the meanings in the GDPR. "**SCCs**" means the standard contractual clauses in Commission Implementing Decision (EU) 2021/914. "**UK Addendum**" means the International Data Transfer Addendum to the EU SCCs issued by the UK Information Commissioner under s.119A DPA 2018; "**IDTA**" means the UK International Data Transfer Agreement issued under the same section.

## 2. Roles and scope

2.1 Customer is the controller and Chaseless is the processor of Customer Personal Data. For account, billing, waitlist and product-analytics data, Chaseless is an independent controller under its Privacy Policy, and this DPA does not apply.

2.2 Subject matter, duration, nature, purpose, data types and data subjects are set out in Annex I.

## 3. Customer instructions and obligations

3.1 Chaseless processes Customer Personal Data only on Customer's documented instructions, which are: the Agreement, this DPA, and Customer's use and configuration of the Service (including importing invoices, approving reminders, marking invoices paid / replied / promised, switching on the optional AI assist (off by default), and, on the Pilot plan, having Chaseless staff review drafts). Chaseless will tell Customer if it believes an instruction breaks Data Protection Laws.

3.2 Customer confirms it has a lawful basis for the processing, that it has given recipients any required notices, that it uploads only business (B2B) invoice data, and that it will not upload special-category data, children's data, or payment card data.

## 4. Chaseless obligations (GDPR Art. 28(3))

Chaseless will:
(a) process Customer Personal Data only on documented instructions, unless required by law (and then inform Customer, unless the law forbids it);
(b) ensure everyone authorised to process it is bound by confidentiality;
(c) implement the security measures in Annex II (Art. 32);
(d) engage subprocessors only under Clause 6;
(e) assist Customer, taking into account the nature of processing, with data subject requests (Clause 7);
(f) assist Customer with Arts. 32–36 obligations (security, breach notification, DPIAs, prior consultation);
(g) delete or return Customer Personal Data at the end of the services (Clause 10);
(h) make available information needed to demonstrate compliance and allow audits (Clause 11).

## 5. Service safety controls

The Service enforces these controls, which support Customer's compliance: nothing is sent without Customer approval; a per-invoice "still unpaid" confirmation before each batch; at most one email per debtor address every 5 days; automatic stop when an invoice is marked paid, replied or promised; an opt-out link in every reminder, with opt-outs honoured per Customer account; drafts instructed never to threaten or mention collections or legal action; sending only Mon–Fri 09:00–17:00 in the debtor's time zone (UTC if none given); editable drafts that always keep the opt-out link; automatic pause of an account when bounces exceed 2% or spam complaints exceed 0.1% of sent; and a database health check before each batch.

## 6. Subprocessors

6.1 Customer gives general authorisation for Chaseless to use the subprocessors listed at [SUBPROCESSOR LIST URL] (current draft: `subprocessors.md`).

6.2 Chaseless will give at least [30] days' notice of new or replacement subprocessors by [NOTICE METHOD – e.g. email to account owner / update to list with subscription]. Customer may object on reasonable data-protection grounds within that period; the parties will discuss in good faith, and if unresolved Customer may terminate the affected service and receive a pro-rata refund of prepaid fees. [COUNSEL TO CONFIRM]

6.3 Chaseless will impose data-protection obligations on each subprocessor no less protective than this DPA and remains liable for its subprocessors' performance.

## 7. Data subject requests

Chaseless will promptly forward to Customer any request it receives from a data subject about Customer Personal Data and will not respond except to confirm forwarding, unless Customer instructs otherwise. Debtor opt-out requests made through the in-email link are applied automatically in the Service. Chaseless will help Customer export, correct or delete Customer Personal Data. Self-service account deletion is available in the app (Clause 10). [Self-service export not yet built; handled via [SUPPORT EMAIL] in the meantime.]

## 8. Personal data breaches

Chaseless will notify Customer without undue delay, and in any event within [48] hours, after becoming aware of a personal data breach affecting Customer Personal Data, with the information required by GDPR Art. 33(3) as far as it is available, and will update Customer as more becomes known. [COUNSEL TO CONFIRM TIMEFRAME]

## 9. International transfers

9.1 **Hosting region:** Demo: Vercel, Frankfurt (EU), fra1. Production host and region: TBD.

9.2 **Pilot-plan staff in Tunisia.** On the Pilot plan, Chaseless staff based in Tunisia access and read Customer Personal Data (debtor names and email addresses, invoice numbers, amounts, currencies, due dates, and reminder drafts) to review drafts alongside Customer. Tunisia is not covered by an EU adequacy decision under GDPR Art. 45. Accordingly:

(a) **EU/EEA data:** the parties rely on the SCCs, incorporated by reference, using the module that matches the final structure:
  - **Module 2 (controller to processor)**, between Customer (data exporter) and Chaseless (data importer), if Chaseless itself is established outside the EEA or the staff are engaged by a non-EEA Chaseless entity contracting directly with Customer; or
  - **Module 3 (processor to processor)**, between Chaseless (data exporter) and [TUNISIA STAFF ENTITY / CONTRACTOR] (data importer), if Chaseless is established in the EEA and the Tunisia-based staff are engaged through a separate entity or as independent contractors.
  [LAWYER TO CONFIRM which module applies, based on [ENTITY JURISDICTION] and [TUNISIA STAFF ENGAGEMENT TYPE – employees / contractors / separate entity]. Note for counsel: EDPB Guidelines 05/2021 treat remote access by an employee who is part of the exporter itself differently from disclosure to a separate importer; Chief has instructed that SCCs be used in all cases, and counsel should confirm the correct approach.]

(b) **UK data:** the parties rely on the UK Addendum to the SCCs above or, where the SCCs are not used, the IDTA. [LAWYER TO CONFIRM whether Tunisia is covered by any UK adequacy regulations, and which UK instrument to use.]

(c) **Supplementary measures and transfer risk assessment:** Chaseless will carry out and document a transfer risk assessment for Tunisia and apply the measures in Annex II, including [ACCESS ONLY THROUGH THE HOSTED SERVICE, NO LOCAL COPIES OR EXPORTS, MFA, ENCRYPTION IN TRANSIT, ACCESS LOGGING, ACCESS LIMITED TO PILOT ACCOUNTS AND ENDING WHEN THE PILOT ENDS]. [LAWYER TO CONFIRM]

9.3 **Other transfers.** For any subprocessor processing EEA or UK Customer Personal Data in a third country without adequacy (e.g. the US, unless the recipient is certified under the EU-U.S. Data Privacy Framework and the UK Extension), Chaseless will put in place the SCCs (Module 3) and the UK Addendum or IDTA.

9.4 **SCC elections** (to be completed by counsel):
- Clause 7 (docking clause): [APPLIES / DOES NOT APPLY]
- Clause 9 (subprocessors): Option 2, general written authorisation, with the notice period in Clause 6.2
- Clause 11 (redress): optional language [NOT INCLUDED]
- Clause 13 (supervision): [COMPETENT SUPERVISORY AUTHORITY]
- Clause 17 (governing law): law of [EU MEMBER STATE]
- Clause 18 (forum): courts of [EU MEMBER STATE]
- Annexes I–III: as set out below
- UK Addendum Table 1–4: parties as in Annex I; Table 4 exit right: [EXPORTER / IMPORTER / NEITHER]

## 10. Return and deletion

10.1 On termination or expiry of the Agreement, Chaseless will, at Customer's choice, return (as CSV export) or delete Customer Personal Data within [30] days, unless law requires retention. [CONFIRM]

10.2 **Account deletion.** When Customer deletes its account in the Service, Chaseless immediately and permanently erases all Customer Personal Data and account data held in the Chaseless database for that Customer: invoices, the optional baseline, reminder drafts (including edits) and sent reminders, outbox history, readable opt-out records, analytics events linked to the account, sessions, password-reset tokens and the account record. LLM prompts are not stored in the Chaseless database; they are built per request and sent only to the AI provider if AI features are enabled. Only a single anonymous "account deleted" event (plan only, no account identifier) and the hashed suppression list in Clause 10.4 are kept.

10.3 **Copies outside the database.**
(a) **Backups** are overwritten or expire within [BACKUP RETENTION: X days] and are not restored except for disaster recovery; if restored, deleted accounts are erased again before the restored data is used.
(b) **Email sending provider message logs:** [EMAIL SENDING PROVIDER – TBD]. Once a provider is selected, Chaseless will delete (or instruct the provider to delete) its message logs relating to the Customer on account deletion, using [PROVIDER LOG DELETION STEP – TBD], and will state the provider's maximum log retention here: [PROVIDER LOG RETENTION – TBD].
(c) **AI provider:** [AI PROVIDER RETENTION – TBD].

10.4 **Suppression list.** On account deletion, Chaseless keeps a hashed suppression list of the email addresses that opted out of Customer's reminders, in place of the readable opt-out records. It is used for one purpose only: preventing those individuals from ever being contacted through Chaseless again. It is not used for any other purpose, is not combined with other data, and stores no names or invoice data. Scope: [PER FORMER CUSTOMER / ACROSS ALL CHASELESS SENDING – TBD]. Retention: [SUPPRESSION LIST RETENTION – TBD]. [LAWYER TO CONFIRM: lawful basis, whether hashed addresses are still personal data (pseudonymised), retention period and scope. NOT YET IN CODE as of 15 Oct 2026: `deleteAccount` currently deletes opt-outs; engineer to build before launch.]

## 11. Audits

Chaseless will make available information reasonably needed to demonstrate compliance with Art. 28, including [SECURITY SUMMARY / QUESTIONNAIRE RESPONSES]. Customer may audit, on [30] days' written notice, no more than once a year (unless required by a supervisory authority or after a breach), during business hours, at its own cost, subject to confidentiality. [COUNSEL TO CONFIRM]

## 12. CCPA

To the extent the CCPA applies, Chaseless acts as a "service provider" and will not sell or share Customer Personal Data, retain, use or disclose it outside the direct business relationship or for any purpose other than providing the Service, or combine it with personal information from other sources except as the CCPA permits. Chaseless will notify Customer if it can no longer meet these obligations. [COUNSEL TO CONFIRM CCPA APPLICABILITY]

## 13. Liability and term

Liability under this DPA is subject to the limitations in the Agreement, except where Data Protection Laws or the SCCs provide otherwise. This DPA lasts as long as Chaseless processes Customer Personal Data.

---

## Annex I – Description of processing

| Item | Detail |
|---|---|
| Data exporter / controller | Customer: [CUSTOMER NAME, ADDRESS, CONTACT] – completed at sign-up |
| Data importer / processor | [COMPANY NAME], [REGISTERED ADDRESS], contact: [PRIVACY EMAIL] |
| Tunisia importer (Module 3, if applicable) | [TUNISIA STAFF ENTITY / CONTRACTOR NAME, ADDRESS, CONTACT] |
| Data subjects | Customer's business clients' contacts who receive invoices (e.g. accounts payable staff, named contacts, sole traders); Customer's own users |
| Categories of data | Debtor name; debtor email address; invoice number; amount; currency; due date; debtor time zone (optional); invoice status (open / paid / replied / promised), promised date, paid date; optional payment-history baseline consisting **only** of due-date / paid-date pairs (no names, emails, amounts or invoice numbers); reminder subject and body; reminder stage, schedule, approval and send timestamps; opt-out records (debtor email + time); once real sending is live, delivery / bounce / complaint status |
| Special categories | None intended; prohibited |
| Frequency | Continuous for the subscription term |
| Nature | Storage, organisation, drafting reminder text from templates (no AI), display for approval, sending approved emails, applying stop / opt-out / frequency rules; on Pilot, human review by Chaseless staff; only if Customer switches on AI assist, sending questions and Customer's invoice data (no debtor email addresses; email addresses and phone numbers in notes are removed before sending) to Google (Gemini) to generate copilot answers |
| Purpose | Helping Customer chase its own overdue B2B invoices under its own brand |
| Retention | Subscription term or until account deletion, then Clause 10; backups [BACKUP RETENTION: X days] |
| Subprocessor transfers | See `subprocessors.md` |
| Competent supervisory authority | [TBD] |

## Annex II – Technical and organisational measures

**In the current code:**
- Passwords stored as salted scrypt hashes; constant-time comparison.
- Random 192-bit session tokens in HttpOnly, SameSite=Lax cookies; sessions deleted on logout and expire after 7 days.
- Self-service account deletion erasing all of the Customer's database records (Clause 10.2).
- Business-hours sending window, auto-pause on high bounce / complaint rates, DB health check before each batch.
- All queries scoped to the logged-in Customer's account.
- Sending only after explicit approval plus "still unpaid" tick; 5-day per-recipient cap; stop rules; opt-out link in every email (Clause 5).
- Drafts are template-only (no AI). AI assist (Gemini) is a per-customer opt-in, off by default, and needs server switches too; no debtor email addresses or internal IDs are sent, and email addresses and phone numbers in notes are removed before sending; CSV data is fenced as untrusted. Browser Content-Security-Policy allows only our own origin.
- Development uses a fake, non-delivering outbox and fake example addresses.

**To be in place before launch [CONFIRM EACH]:**
- TLS for all traffic; encryption at rest at the host/database level.
- Rate limiting and CSRF protection beyond SameSite [VERIFY]; dependency patching (the installed Next.js version has a published security advisory).
- Role-based, logged, MFA-protected staff access; access for Tunisia-based Pilot reviewers limited to Pilot accounts and removed after the Pilot.
- Backups with [BACKUP RETENTION: X days] and restore testing.
- Email provider log deletion on account deletion (Clause 10.3(b)).
- Breach response procedure; staff confidentiality agreements; DPIA / transfer risk assessment.
- Wiring auto-pause to real bounce / complaint webhooks once an email provider is chosen.

## Annex III – Subprocessors

Full list: `subprocessors.md` / [SUBPROCESSOR LIST URL]. Summary as of [DATE]:

| Subprocessor | Purpose | Status | Location / transfer |
|---|---|---|---|
| Google (Gemini API) | AI assist (copilot answers) – the only default AI provider | Used only if Customer turns on the "AI assist" switch in Settings (off by default). Tier: [FREE / PAID – TBD] | TBD. **LAWYER FLAG:** on Gemini's free tier, Google may use prompts to improve its products. No real Customer Personal Data may go through the free tier before legal sign-off; move to a paid tier (with Google's data processing terms) once customers are paying. Confirm the location and SCC / UK Addendum position |
| Vercel | Hosting (demo) | Demo only; production host TBD | Hosting region: Demo: Vercel, Frankfurt (EU), fra1. Production host and region: TBD |
| Groq | Optional alternative AI provider | TBD. Behind a flag that is off by default; not approved | TBD |
| Database, email sending, payments (Paddle likely / Lemon Squeezy backup), paid voice | See `subprocessors.md` | TBD | TBD |

Not subprocessors: OpenAI (removed, not used); esm.run and other CDNs (not used: code is bundled and served from our own origin); on-device WebLLM and on-device speech recognition (no data leaves the browser).

Pilot-plan staff access from Tunisia is described in Clause 9.2.
