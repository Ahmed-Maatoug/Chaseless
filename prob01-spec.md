# PROB-01 spec v1.1 — invoice-chasing software (locked by Chief, 14 Oct 2026)

**What:** B2B software for small service businesses (agencies, consultancies, trades) in the US, UK and EU that chases overdue invoices under the client's own brand. The client approves every reminder before it goes out. We never threaten, never act as a debt collector, and only write as the client's business. Copy: "designed to protect your client relationships".

**Headline:** "Get paid without chasing."

**Pricing (assumptions to test):** Pilot $49 one-off, up to 10 overdue invoices for 30 days · Starter $39/mo up to 30 active invoices · Growth $99/mo up to 150 invoices + promise-to-pay tracking. No success fees in v1.

**MVP scope:** landing + waitlist + checkout button behind a feature flag (off); email/password auth; CSV import (debtor name, email, invoice no, amount, currency, due date); dashboard (overdue total, invoices by stage, drafts awaiting approval, paid count); reminders at due-3, +3, +10, +21, +35 days; template drafts (optional LLM if key set); batch approval with per-invoice "still unpaid" tick; nothing sends until approved; max 1 email per debtor per 5 days; stop on paid / replied / promised; opt-out link in every email.

**Stack:** Next.js + TypeScript; local SQLite + fake outbox (no real sends). Hosted services only after user approval.

## Launch checklist
- [ ] User: approve production host before taking payments (Vercel Pro = spend, or a free tier that allows commercial use). Vercel Hobby = staging only.
- [ ] User: choose payment account (Paddle or Lemon Squeezy); flip checkout flag only after.
- [ ] User: approve domain and every outreach message.
- [ ] Engineer: Supabase health check before each batch; alert + hold batch if DB paused.
- [ ] Team: tell email provider up front we send B2B payment reminders; stay under free-tier cap until a paid plan is approved.
