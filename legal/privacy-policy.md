> **DRAFT – not legal advice, needs lawyer review.**
> Prepared from the PROB-01 spec v1.1, `chaseless-copy-pricing.md` (source for copy and pricing), `chaseless-analytics.md` and the local MVP code in `app/` as of 15 Oct 2026. Open points for the lawyer are listed in `LAWYER-REVIEW.md`. Do not publish until a qualified lawyer has reviewed it for the EU, UK and US (California).

# Chaseless Privacy Policy

**Last updated:** 16 October 2026
**Effective date:** 16 October 2026

This Privacy Policy explains how Ahmed Maatoug, trading as Chaseless ("**Chaseless**", "**we**", "**us**") handles personal data when you visit our website, join our waitlist, create an account, or use the Chaseless service (the "**Service**").

Chaseless is business-to-business software. It helps small service businesses draft and send payment reminders for overdue **business-to-business** invoices, under their own brand, and only after they approve each reminder. Chaseless is not a debt collection agency and does not contact consumers on its own behalf.

## 1. Who we are and how to contact us

| Item | Detail |
|---|---|
| Controller | Ahmed Maatoug, trading as Chaseless |
| Address | Tunisia (full postal address available on request at thunderlock3@gmail.com) |
| Privacy contact | thunderlock3@gmail.com |
| Data Protection Officer | Not appointed. We are not currently required to appoint one. |
| EU representative (GDPR Art. 27) | Not appointed. We are not currently required to appoint one. |
| UK representative (UK GDPR Art. 27) | Not appointed. We are not currently required to appoint one. |

## 2. Our two roles

- **Controller.** We are the controller for personal data about our own website visitors, waitlist sign-ups, account users and paying customers (Section 3.A).
- **Processor / service provider.** When our customers upload invoice data about *their* clients (Section 3.B), the customer is the controller and we process that data only on the customer's documented instructions under our Data Processing Agreement ([DPA](/dpa)). If you are a recipient of a reminder sent through Chaseless, the business that sent it is responsible for that data; please contact them first. We will pass on any request we receive to the relevant customer.

## 3. Personal data we collect

### A. Data we control

| Category | What exactly (from the current product) | Source |
|---|---|---|
| Waitlist data | Email address, sign-up time, plan interest | The waitlist form is switched off on the demo. If it is enabled later, we collect this from you via the landing page. **We will not contact waitlist sign-ups until this Privacy Policy is approved and published** |
| Account data | Login email address, password (stored only as a salted scrypt hash, never in plain text), business name used to sign reminders, account creation time | You, at sign-up |
| Session data | A random session token stored in a first-party, HttpOnly cookie named `sid` and in our database, with creation time | Generated when you log in |
| Billing data | Plan purchased, amount, currency, transaction status. Card details are handled by our payment provider, not by us | No payment provider has been chosen yet and online checkout is switched off, so we do not currently collect billing data online. When a provider is chosen we will name it here. If it acts as a merchant of record, it will sell to you directly and be an independent controller of the payment data it collects under its own privacy notice |
| Product usage events (planned) | Pages viewed (landing, pricing), UTM source/campaign, referrer, onboarding steps, reminder workflow events (drafted, edited, approved, sent, bounced, opted out), plan interest, cancellation reason | Our own first-party event log, stored in our own database. No cookies, no local-storage or similar device identifiers, and no third-party analytics scripts are used for analytics. Logged-in events may be linked to your account. IP addresses are not stored with events. |
| Support and correspondence | Anything you send us by email or chat | You |
| Technical logs | IP address, user agent and request details in request logs kept by our hosting provider. Our own application logs record errors and system alerts, not page visits. IP addresses are also held briefly in memory to apply rate limits (for example on login and sign-up) and are not written to our database | Vercel (demo hosting; production host to be chosen) |

### B. Data we process for customers (as processor)

| Category | What exactly | Source |
|---|---|---|
| Invoice recipient (debtor) contact data | Debtor name (company or individual), debtor email address | Customer's CSV import |
| Invoice data | Invoice number, amount, currency, due date, debtor time zone (optional, used to send only in the debtor's business hours), status (open / paid / replied / promised), promised date, paid date | Customer's CSV import and updates |
| Optional payment-history baseline | Pairs of due date and paid date for past invoices only. **No names, email addresses, amounts or invoice numbers** are accepted; the import rejects any other column | Customer, optionally, via "Set your baseline" |
| Reminder content | Draft and sent reminder subject and body (including customer edits), stage, scheduled date, approval and send timestamps | Generated by the Service, edited and approved by the customer |
| Opt-out records | Debtor email address that opted out of a given customer's reminders, and when | Debtor clicking the opt-out link |
| Email delivery data (once real sending is enabled) | Delivery, bounce and spam-complaint status; replies go directly to the customer's own inbox | No email sending provider is used yet: the app does not send real emails. Our own founder outreach emails are sent by hand from Gmail (Google) |

We do not intend to collect special-category data (GDPR Art. 9) or data about children. Customers must not upload it, and must not upload consumer (non-business) debts.

### C. Business outreach contacts

If we email you about Chaseless as a possible customer, this is how we handle your details.

- **What we hold:** your name, job title, business name, business email address or contact-form page, the public web page where we found it, and a record of the messages we sent and any reply.
- **Where it comes from:** your company's own public website or another public business source. We do not buy lists.
- **Why and legal basis:** to offer our service to businesses that may need it, under legitimate interests (GDPR / UK GDPR Art. 6(1)(f)). We send a small number of personal, manually sent emails: at most one first email and two follow-ups. Each email says where we found your address and how to object. US emails include our postal address.
- **How it's sent:** from our founder's own email account (Gmail, provided by Google), by hand. No tracking pixels and no automated sequences.
- **Your right to object:** reply "stop" (or anything asking us to stop) at any time. We will send nothing further and **delete your details right away** from our outreach records. We keep only a hashed (non-readable) copy of your email address on a do-not-contact list, so we don't accidentally email you again. You can also ask us for a copy of what we hold or to correct it.
- **How long we keep it:** if you don't reply, we delete your details no later than 6 months after our last email. If you become a customer, Section 3.A applies instead.

## 4. Why we use personal data and our legal bases (GDPR / UK GDPR)

| Purpose | Data | Legal basis |
|---|---|---|
| Create and secure your account, log you in | Account, session | Contract (Art. 6(1)(b)) |
| Provide the Service: import invoices, draft, let you approve and send reminders, apply the safety rules | Account, customer data (as processor) | Contract; for customer data, the customer's instructions under the DPA |
| Pilot plan: our team reviews drafts alongside you | Customer data (as processor), including debtor names, email addresses and invoice details | Customer's instructions under the DPA. Reviewing staff are based in Tunisia (see Section 7) |
| Optional AI assist (copilot answers), only if the customer switches it on (Section 6A) | The question asked and that customer's invoice data (invoice numbers, debtor names, amounts, currencies, due dates, status, notes). No debtor email addresses; email addresses and phone numbers in notes are removed before sending | Customer's instructions under the DPA (opt-in switch in Settings, off by default) |
| Take payments and keep tax records | Billing | Contract; legal obligation (Art. 6(1)(c)) |
| Waitlist updates about launch (only after this Policy is approved and published) | Waitlist email | Consent (Art. 6(1)(a)), which you can withdraw at any time. |
| Measure and improve the product, detect abuse, monitor deliverability (bounce / spam / opt-out rates) | Usage events, logs, delivery data | Legitimate interests (Art. 6(1)(f)): running a safe, reliable B2B service. |
| Comply with law, enforce our Terms, handle disputes | Any relevant data | Legal obligation; legitimate interests |

We do not sell personal data, we do not use it for cross-context behavioural advertising, and v1 uses no third-party tracking or advertising scripts. We do not make decisions with legal or similarly significant effects based solely on automated processing.

## 5. Cookies and similar technologies

- **Login:** the Service sets one strictly necessary first-party cookie, `sid` (session login, HttpOnly, SameSite=Lax, expires after 7 days), only when you log in. It is deleted when you log out.
- **Demo AI limit:** on the public demo only, a strictly necessary first-party cookie, `cq` (HttpOnly, expires after 2 days), counts AI assist requests so the demo's daily limit can be applied. It holds a signed counter, not personal details.
- **Owner access:** a first-party cookie, `owner` (HttpOnly), is set only on the founder's own browser for internal access. It is never set for visitors or customers.
- **Analytics:** our analytics use no cookies, no local storage or session storage identifiers, no device fingerprinting and no third-party tracking scripts. Events are recorded server-side in our own database.
- **Advertising:** none.

If this changes we will update this section and ask for consent where required (ePrivacy Directive / UK PECR).

## 6A. AI assist (copilot), voice and on-device features

The copilot suggests who to chase, explains each reminder and answers questions. It never sends anything itself: every send still needs your explicit approval and the "still unpaid" tick. Reminder drafts are written from templates and never use AI.

- **Google (Gemini) – the only default AI provider, opt-in.** AI assist is **off by default**. It is used only if you turn on the "AI assist" switch in Settings. When it's on, your question and your own invoice data (invoice numbers, debtor names, amounts, currencies, due dates, status, notes, scores) are sent to Google's Gemini API to generate an answer. Debtor email addresses are not sent, and email addresses and phone numbers in notes are removed before sending. Imported CSV text is treated as data, never as instructions. When it's off, answers are rule-based and nothing is sent to any AI provider.
- **Gemini free tier:** on Gemini's free tier, Google may use prompts and responses to improve its products. Tier in use: free tier, for the demo only, with fake sample data only. No real customer data goes through the free tier.
- **Groq (not used):** an optional alternative provider exists in the code behind a flag that is off by default. It is not approved and is not used.
- **OpenAI:** not used. The former OpenAI path has been removed.
- **On-device "privacy mode" (WebLLM):** an optional mode runs the AI model in your own browser, so no data goes to any AI provider. Off by default and not yet available.
- **Paid voice (not offered):** if we offer paid voice through OpenAI Realtime or ElevenLabs, your voice audio and the content of spoken replies would go to that provider, which would be another subprocessor. Not used unless approved.
- **Browser speech recognition:** speech recognition built into your browser sends audio to a cloud speech service run by the browser vendor **unless it runs on your device**. Chaseless only enables the microphone when on-device recognition is available (otherwise only typed commands work).
- Voice is opt-in and off by default; spoken replies use your browser's text-to-speech and are off by default.

## 6. Who we share data with

- **Subprocessors** who help us run the Service (hosting, database, email sending, payments, optional AI). The current list is at [/subprocessors](/subprocessors).
- **Recipients of reminders.** By design, when a customer approves a reminder, it is sent to the debtor email address the customer provided.
- **Professional advisers, authorities or courts** where legally required, or to protect rights and safety.
- **A buyer or successor** in a merger, acquisition or asset sale, subject to this Policy.

## 7. International transfers

**Hosting:** the demo is hosted on Vercel. **Hosting region:** Demo: Vercel, Frankfurt (EU), fra1. Production host and region: TBD. AI assist, when switched on, sends data to Google (Gemini); its processing location and transfer mechanism are set by Google's terms for the Gemini API. On the demo only, AI assist is switched on for fake sample data and a "Sample data, AI on" banner is shown; real accounts are off by default.

**Staff access from Tunisia.** During the Pilot plan, our staff based in Tunisia access and read customer account data and the invoice and debtor data customers upload (debtor names and email addresses, invoice numbers, amounts, currencies, due dates and reminder drafts) in order to review drafts alongside the customer. Tunisia does not have an adequacy decision from the European Commission. For these transfers we rely on the EU Standard Contractual Clauses (Commission Implementing Decision (EU) 2021/914) and, for UK data, the UK International Data Transfer Agreement (IDTA) or the UK Addendum to the EU SCCs, together with a transfer risk assessment and supplementary measures (access controls, no local copies, encryption in transit).

**Other transfers.** Where a subprocessor processes EEA or UK data in a country without an adequacy decision (including the US, unless the recipient is certified under the EU-U.S. Data Privacy Framework and its UK Extension), we rely on the EU SCCs and, for UK data, the IDTA or UK Addendum. See the subprocessor list for locations.

You can ask for a copy of the relevant safeguards at thunderlock3@gmail.com.

## 8. How long we keep data

| Data | Retention |
|---|---|
| Waitlist email | Until launch plus 6 months, or until you unsubscribe. |
| Account data | While your account is active, then deleted within 30 days of account closure |
| Customer invoice and reminder data | For the subscription term, then deleted or returned within 30 days per the DPA |
| Opt-out records | Kept while the account exists. When the account is deleted, only a hashed suppression list of opted-out email addresses is kept, so those people are never contacted again (kept for as long as needed to honour the opt-out) |
| Session tokens | Until logout, and at most 7 days |
| Optional baseline (due / paid dates) | Until you clear it or delete your account |
| Backups | 30 days |
| Billing records | 6 years, as required by UK tax law (a merchant of record, if used, keeps its own records) |
| Logs and usage events | 30 days |

### Account deletion

You can delete your account in the app (Account → Delete account). This permanently erases everything Chaseless holds for that account in our database: account and login data, sessions and password-reset tokens, invoices, reminder drafts and sent reminders, the outbox history, the readable opt-out records, the baseline, and all analytics events linked to the account. LLM prompts are not stored in our database; they are generated per request and sent to the AI provider only if AI features are enabled. We keep only:
- one anonymous "account deleted" event (with the plan, and no account ID); and
- a **hashed suppression list** of email addresses that opted out of reminders. It is kept for one purpose only: making sure those people are never contacted through Chaseless again. It is not used for anything else, and the addresses are not stored in readable form.

Two kinds of copies sit outside our database and are not erased instantly:
- **Backups:** these expire automatically after 30 days.
- **Email provider message logs:** no email sending provider is used yet. Once one is chosen, we will delete or request deletion of its message logs for your account and state its log retention here.
- **AI provider:** we do not store AI prompts. AI assist is used only on the demo with fake sample data; Google's retention under its Gemini API terms applies to those requests.

Waitlist entries are separate from accounts. Ask us at thunderlock3@gmail.com to remove one.

## 9. Security

Measures in the current product include password hashing (scrypt with a per-user salt), random session tokens in HttpOnly cookies, per-account data separation, and a fake (non-delivering) outbox in development. Further measures (encryption in transit and at rest, access controls, backups, rate limiting) are listed in DPA Annex II. No system is perfectly secure; we will notify affected customers and authorities of personal data breaches as required by law.

## 10. Your rights

**EEA and UK (GDPR / UK GDPR):** access, rectification, erasure, restriction, data portability, objection (including to direct marketing), withdrawal of consent at any time, and complaint to a supervisory authority (in the UK, the ICO; in the EU, your local authority).

**California (CCPA as amended by the CPRA):** if and to the extent the CCPA applies to us, California residents may request to know, access, correct and delete their personal information and opt out of sale or sharing (we do not sell or share it as those terms are defined), limit use of sensitive personal information (we do not collect it for that purpose), and not be discriminated against for exercising these rights. You may use an authorised agent. We will verify requests by confirming them from the email address linked to your account or data. Categories collected in the last 12 months: identifiers (email, name), commercial information (plan, purchases), internet activity (usage events, logs), and professional information (business name). Sources, purposes and recipients are described above.

**Reminder recipients:** every reminder contains an opt-out link that stops further automated reminders from that business. For other requests, contact the business that sent the reminder; you may also contact us at thunderlock3@gmail.com and we will forward your request.

To exercise rights, email thunderlock3@gmail.com. We respond within one month (GDPR / UK GDPR) or 45 days (CCPA), extendable where the law allows.

## 11. Children

The Service is for businesses and is not directed at anyone under 18 (or 16 in the EEA). We do not knowingly collect children's data.

## 12. Changes

We will post updates here and, for material changes, notify account holders by email at least 30 days in advance.

## 13. Contact

Ahmed Maatoug, trading as Chaseless, Tunisia (full postal address available on request at thunderlock3@gmail.com), thunderlock3@gmail.com.
