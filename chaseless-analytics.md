# Chaseless analytics plan and dashboard KPIs (Data)
Targets are assumptions to test, not sourced data. No third-party tracking scripts in v1; all events go to our own `events` table (EU-hosted, GDPR-friendly, $0).

## Events (name, key props)
- landing_view (utm_source, utm_campaign, referrer)
- pricing_view, waitlist_signup (plan_interest), checkout_started (plan), checkout_paid (plan, amount, currency)
- onboarding_started, domain_verified (spf, dkim, dmarc), invoices_imported (count, total_overdue), first_batch_approved
- reminder_drafted, reminder_edited, reminder_approved, reminder_sent, email_bounced, spam_complaint, opt_out
- debtor_replied, promise_to_pay (promised_date), invoice_paid (days_overdue_at_payment, after_chase bool)
- client_cancelled (reason)

## Business funnel (admin dashboard)
1. Visitors -> waitlist or checkout (target >= 3%)
2. Checkout started -> paid (target >= 30%)
3. Paid -> domain verified within 48h (target >= 70%)
4. Verified -> first batch approved (target >= 80%)
5. Pilot -> monthly plan conversion (target >= 25%)
North star: overdue value recovered for clients after chasing.
First-revenue goal: $100 = two $49 pilots (or one pilot + one month Growth).

## Client dashboard KPIs
- Overdue total and count, by stage
- Recovered after chasing (value, count)
- Average days-to-pay trend vs the client's baseline at import
- Reply rate, promise-to-pay rate, promises kept
- Drafts awaiting approval

## Health / risk guardrails (admin)
- Bounce rate (pause at > 2%), spam complaints (pause at > 0.1%), opt-outs
- Draft edit rate (high = LLM drafts not good enough)
- Approval latency (drafts waiting > 3 days)
- DB health-check failures, held batches
- MRR, churn, pilot refunds

## SQL sketch (works on SQLite and Postgres)
SELECT date(created_at) d, name, count(*) FROM events GROUP BY 1,2;
SELECT sum(amount) FILTER (WHERE after_chase) FROM invoices WHERE status='paid';  -- Postgres; use CASE on SQLite
