> **DRAFT – not legal advice, needs lawyer review.**
> Prepared from the PROB-01 spec v1.1, `chaseless-copy-pricing.md` (source for copy and pricing) and the local MVP code in `app/` as of 15 Oct 2026. Open points for the lawyer are listed in `LAWYER-REVIEW.md`. Prices are "assumptions to test" per the spec; confirm before publishing.

# Chaseless Terms of Service

**Last updated:** 16 October 2026

These Terms of Service ("**Terms**") form a contract between Ahmed Maatoug, trading as Chaseless, of Tunisia (full postal address available on request at thunderlock3@gmail.com) ("**Chaseless**", "**we**", "**us**"), and the business that creates an account or buys a plan ("**Customer**", "**you**"). By creating an account or paying for a plan, you agree to these Terms on behalf of your business and confirm you have authority to do so.

## 1. The Service

1.1 Chaseless is software that helps small service businesses chase their own overdue **business-to-business** invoices. It lets you import invoices, generates draft payment reminders written as your business, and sends only the reminders you approve (the "**Service**").

1.2 **Chaseless is not a debt collector.** We do not buy, own, collect or take payment of debts, do not contact anyone on our own behalf, and do not give legal, financial or collections advice. All reminders are sent in your name and as your business.

1.3 **Business use only.** You must be acting for a business purpose. You must not use the Service to chase consumers, individuals acting outside their trade, business or profession, or any debt that is a consumer debt under applicable law (for example the US Fair Debt Collection Practices Act or UK consumer credit rules). (pending legal review)

## 2. How sending works (safety rules)

The Service is designed around the following rules. You agree not to try to bypass them:

| Rule | How it works today |
|---|---|
| You approve every reminder | Nothing is sent until you approve it in a batch. |
| "Still unpaid" confirmation | Before each batch you tick "still unpaid" per invoice; unticked drafts are not approved. |
| Frequency cap | At most one email per debtor email address every 5 days; extra approved reminders are held. |
| Stop rules | Pending reminders are cancelled when you mark an invoice paid, replied or promised. |
| Opt-out | Every reminder contains an opt-out link. Once a recipient opts out, no further automated reminders go to that address from your account. |
| Tone | Drafts come from polite templates (no AI) and never threaten or mention debt collection or legal action. |
| Schedule | Reminders are drafted at 3 days before due date and 3, 10, 21 and 35 days after. |
| Business hours only | Reminders go out only Monday–Friday, 09:00–17:00 in the debtor's time zone (UTC if you don't provide one); approved reminders outside those hours are held until the next window. |
| Editable drafts | You can edit the subject and body of any draft before approving it. The opt-out link is always kept. |
| Deliverability pauses | Sending on your account pauses automatically if bounces exceed 2% or spam complaints exceed 0.1% of emails sent. |

We may hold, pause or refuse to send any reminder, or suspend sending on your account, if we reasonably believe it breaks these Terms, applicable law or our email provider's policies, or threatens deliverability.

## 3. Your responsibilities

You are responsible for, and confirm that:
(a) every invoice you import is genuine, owed to your business, and still unpaid when you approve a reminder;
(b) you have a lawful basis to contact each recipient and to give us their data, and you are the controller of that data;
(c) you review the content of every reminder before approving it, and you are responsible for what you approve;
(d) you comply with laws that apply to your reminders, including data protection (GDPR, UK GDPR, CCPA as applicable), e-marketing and electronic communications rules, and any late-payment or collections laws;
(e) you control the sending domain you connect, and you will set up SPF, DKIM and DMARC as instructed; (once domain verification is available in the Service)
(f) you handle replies to reminders, which go to your own inbox, and you mark invoices paid, replied or promised promptly;
(g) you keep your login credentials secure and tell us at thunderlock3@gmail.com about any unauthorised use.

## 4. Acceptable use

You must not use the Service to: send threats, harassment, false or misleading statements, or anything implying legal action or a collection agency; chase consumer debts; impersonate another business; send marketing or unrelated messages; upload special-category data, children's data or payment card data; email addresses that have opted out; reverse engineer, overload or probe the Service; or break any law.

## 5. Plans, fees and payment

5.1 **Plans** (prices in USD, excluding VAT / sales tax where applicable):

| Plan | Price | Includes |
|---|---|---|
| Pilot | $49 one-off | Chase up to 10 overdue invoices for 30 days, with our team reviewing drafts alongside you |
| Starter | $39 per month | 1 user, up to 50 open invoices, template reminder drafts that you approve, dashboard and cash-in schedule |
| Growth | $99 per month | Everything in Starter, plus unlimited invoices, client health pages, daily chase list, optional AI chat and voice (off by default), forecast and weekly digest |

No success fees or commission on amounts recovered.

5.2 **Payment processing.** No payment provider has been chosen yet and online checkout is switched off; the provider will be named here before paid launch. If a merchant of record is used, it sells the plan to you as reseller and handles checkout, invoicing, VAT / sales tax and refunds processing under its own buyer terms, which apply to the purchase. (pending legal review)

5.3 **Billing.** Monthly plans renew automatically each month until cancelled. The Pilot does not renew. Whether the Pilot converts to a monthly plan is to be confirmed before paid launch.

5.4 **Cancellation.** You can cancel a monthly plan at any time; it stays active until the end of the paid period. (pending legal review)

5.5 **Refunds.** Our refund policy, including for the $49 Pilot, is to be confirmed before paid launch. This does not affect any statutory rights you have.

5.6 **Price changes.** We will give at least 30 days' notice of price changes for monthly plans.

5.7 **Plan limits.** Imports that would exceed your plan's open-invoice limit (Pilot 10 / Starter 50; Growth unlimited) are blocked until you mark invoices paid or upgrade.

## 6. Outcomes

We do not guarantee that any invoice will be paid, how quickly you will be paid, or that any email will be delivered or will not be filtered as spam. The Service is "designed to" help; results depend on factors outside our control.

## 7. Data protection

Our [Privacy Policy](/privacy) explains how we handle data we control. For data you upload about your clients, the Data Processing Agreement ([DPA](/dpa)) applies and forms part of these Terms. Our current subprocessors are listed at [/subprocessors](/subprocessors).

Our hosting region is Demo: Vercel, Frankfurt (EU), fra1. Production: Vercel, Frankfurt (EU). On the Pilot plan, our staff based in Tunisia review your drafts and can see your invoice and debtor data; this transfer is covered in the DPA.

## 8. Your data and our IP

You own your data. You give us a limited licence to process it only to provide and support the Service, in line with the DPA. We own the Service, software and templates. If you send feedback, we may use it without obligation.

## 9. Optional third-party features

If you switch on the optional AI assist in Settings (off by default), your questions and invoice data (no debtor email addresses) are sent to Google (Gemini) to generate answers; see the Privacy Policy and DPA. Planned integrations (e.g. QuickBooks sync) are not yet available and will be subject to that third party's terms.

## 10. Suspension and termination

We may suspend or end your access if you materially breach these Terms (especially Sections 1.3, 2 and 4), fail to pay, or create legal or deliverability risk. You may close your account at any time in the app (Account → Delete account), which permanently erases your data from our database, except for a hashed suppression list of opted-out addresses (see the DPA, Clause 10.4). Backups expire within 30 days, and email provider logs are handled as set out in the DPA (Clause 10).

## 11. Warranties and disclaimers

The Service is provided "as is" and "as available". To the extent the law allows, we disclaim all implied warranties, including merchantability, fitness for a particular purpose and non-infringement.

## 12. Limitation of liability

To the extent the law allows: neither party is liable for indirect or consequential loss, or loss of profits, revenue, goodwill or data; and each party's total liability under these Terms is limited to the fees you paid in the 12 months before the claim. Nothing in these Terms limits liability that cannot be limited by law. (pending legal review)

## 13. Indemnity

You will defend and indemnify us against third-party claims arising from reminders you approved, invoices you uploaded, your breach of Sections 1.3, 3 or 4, or your breach of law. (pending legal review)

## 14. Changes to these Terms

We may update these Terms. For material changes we will notify you by email at least 30 days in advance. Continued use after that date means you accept the change.

## 15. General

Governing law and courts: to be confirmed before paid launch (pending legal review). These Terms, the DPA and the Privacy Policy are the entire agreement. If any part is unenforceable, the rest remains in force. Neither party may assign these Terms without consent, except to a successor in a merger or sale. Neither party is liable for delays caused by events beyond reasonable control. Notices to us go to thunderlock3@gmail.com.

## 16. Contact

Ahmed Maatoug, trading as Chaseless · Tunisia (full postal address available on request at thunderlock3@gmail.com) · thunderlock3@gmail.com
