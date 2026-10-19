// Landing copy, verbatim from /workspace/startup/chaseless-copy-pricing.md. No stats, testimonials, logos or guarantees.
export const hero = {
  h1: 'Get paid without the awkward follow-ups.',
  sub: 'Chaseless drafts polite, escalating payment reminders under your brand. You approve every one before it goes out.',
  ctaPrimary: 'Start the $49 pilot', ctaSecondary: 'See sample reminders',
};
export const problem = 'Late invoices eat your cash and your week. Many owners find built-in accounting reminders too rigid, and chasing by hand is awkward.';
export const steps = [
  { t: 'Connect', d: 'Add your invoices (CSV today, QuickBooks sync coming) and verify your sending domain.' },
  { t: 'Approve', d: 'Each batch shows the drafts; tick "still unpaid" and approve. Nothing sends without you.' },
  { t: 'Get paid', d: 'Reminders stop as soon as you mark an invoice paid, replied, or promised (promise-to-pay dates tracked on Growth).' },
];
export const why = [
  { t: 'Your brand, your voice', d: 'Emails come from your domain and replies land in your inbox.' },
  { t: 'You stay in control', d: 'Every reminder is approved by you.' },
  { t: 'Designed to protect client relationships', d: 'Polite tone, max one email per client every 5 days, business hours only, no threats ever.' },
  { t: 'Clear dashboard', d: 'Overdue total, promises to pay, days-to-pay trend.' },
];
export const plans = [
  { id: 'pilot', name: 'Pilot', price: '$49 one-off', desc: 'Chase up to 10 overdue invoices for 30 days, with our team reviewing drafts alongside you (our staff see your invoice and client data for this; see privacy policy).' },
  { id: 'starter', name: 'Starter', price: '$39/month', desc: '1 user, up to 50 open invoices, template reminder drafts you approve, dashboard and cash-in schedule.' },
  { id: 'growth', name: 'Growth', price: '$99/month', desc: 'Everything in Starter, plus unlimited invoices, client health pages and a daily chase list.' },
];
export const pricingNote = 'Cancel anytime. Prices exclude VAT/sales tax where applicable.';
export const faq = [
  { q: 'Is this a debt collection agency?', a: 'No. Chaseless is software for business-to-business invoices. Reminders are written as your business; we never act as a collector or contact consumers.' },
  { q: 'What if a client already paid?', a: "You confirm each invoice is still unpaid before every batch, and reminders stop as soon as it's marked paid." },
  { q: 'Will emails land in spam?', a: 'You verify your sending domain (SPF/DKIM/DMARC) and we cap volume to protect deliverability.' },
  { q: 'Where is my data?', a: 'A data processing agreement is available.' },
  { q: 'Can I edit drafts?', a: 'Yes, every draft is editable before approval.' },
];
export const footerCta = 'Stop chasing. Start with 10 invoices for $49.';
export const checkoutEnabled = () => process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === 'true';
