import { withSeo } from '@/components/site/seo';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Page, Section, QA, Soon } from '@/components/site/page-kit';
import { buttonVariants } from '@/components/ui/button';
import { flagOn } from '@/components/app/data';
// Copy: /workspace/startup/growth/page-copy.md (Growth draft, plan split approved by Chief 2026-10-15). Checkout is off, so CTAs go to /contact.
export const metadata = withSeo('/pricing', { title: 'Pricing — Chaseless', description: 'Start with a $49 pilot. Upgrade only if it saves you time. Monthly plans from $39, cancel any time.' });
export const dynamic = 'force-dynamic';
export default function PricingPage() {
  const forecast = flagOn('forecast'), digest = flagOn('digest');
  const plans: { id: string; name: string; price: string; per: string; cta: string; items: React.ReactNode[]; featured?: boolean }[] = [
    { id: 'pilot', name: 'Pilot', price: '$49', per: ' one-time', cta: 'Start a pilot', featured: true, items: ['Up to 10 invoices over 30 days', 'We set it up with you', 'Every reminder needs your approval'] },
    { id: 'starter', name: 'Starter', price: '$39', per: '/mo', cta: 'Choose Starter', items: ['1 user, up to 50 open invoices', 'Reminder drafts written from templates, which you approve, with a tone designed to protect client relationships', 'Dashboard and cash-in schedule'] },
    { id: 'growth', name: 'Growth', price: '$99', per: '/mo', cta: 'Choose Growth', items: ['Everything in Starter, plus unlimited invoices', 'Client health pages and a daily chase list',
      <>Forecast{!forecast && <Soon />}</>, <>Weekly digest{!digest && <Soon />}</>,
      "Optional AI chat and voice in Chase. It's off by default; when on, your questions go to Google (Gemini)"] },
  ];
  return (
    <Page eyebrow="Pricing" title="Simple pricing for getting paid on time" sub={<>Start with a $49 pilot. Upgrade only if it saves you time.<span className="mt-6 flex flex-wrap gap-3"><Link className={buttonVariants({ variant: 'outline', className: '!no-underline' })} href="/book">Book a demo</Link></span></>}>
      <section aria-label="Plans" className="grid gap-4 lg:grid-cols-3">
        {plans.map(p => (
          <div key={p.id} className={`flex flex-col rounded-2xl border p-6 ${p.featured ? 'border-primary/50 bg-accent/40' : 'border-border bg-card'}`}>
            <h2 className="font-semibold text-foreground">{p.name}</h2>
            <p className="mt-4"><span className="text-4xl font-semibold tracking-tight text-foreground">{p.price}</span><span className="text-muted-foreground">{p.per}</span></p>
            <ul className="mt-5 flex-1 space-y-2.5 text-sm text-muted-foreground">
              {p.items.map((it, i) => <li key={i} className="flex gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-link" /><span>{it}</span></li>)}
            </ul>
            <Link className={buttonVariants({ className: 'mt-6 w-full !no-underline', variant: p.featured ? 'default' : 'outline' })} href={`/contact?plan=${p.id}`}>{p.cta}</Link>
          </div>))}
      </section>
      <p className="text-sm text-muted-foreground">Prices in USD. Monthly plans cancel at any time. The pilot doesn&apos;t renew. Online checkout isn&apos;t open yet, so every plan starts with a quick email via the <Link className="text-link underline underline-offset-4" href="/contact">contact page</Link>.</p>
      <Section id="faq" title="Questions">
        <QA q="Will Chaseless email my clients without asking?"><p>No. Nothing goes out until you approve it.</p></QA>
        <QA q="Can I cancel?"><p>Yes. You can cancel a monthly plan at any time, and it stays active until the end of the period you&apos;ve paid for. The Pilot is a one-off payment and doesn&apos;t renew.</p></QA>
        <QA q="Is this a collections agency?"><p>No. It&apos;s software you use to send your own reminders.</p></QA>
        <p>More answers in the <Link href="/help#faq">FAQ</Link>.</p>
      </Section>
    </Page>
  );
}
