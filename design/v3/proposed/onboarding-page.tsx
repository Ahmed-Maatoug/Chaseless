import Link from 'next/link';
import { requireUser } from '@/lib/server';
import { getOnboarding } from '@/components/app/data';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, ArrowLeft, ArrowRight, Upload, History, Wand2, CheckCheck, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
export const metadata = { title: 'Get set up — Chaseless' };

const META: Record<string, { t: string; d: string; icon: any; href?: string; cta?: string; optional?: boolean; soon?: boolean; bullets: string[] }> = {
  import: { t: 'Import unpaid invoices', d: 'Upload a CSV with debtor, email, invoice number, amount, currency and due date.', icon: Upload, href: '/import', cta: 'Import CSV', bullets: ['Unpaid invoices only', 'Add debtor_tz so reminders land in their business hours'] },
  first_batch: { t: 'Approve your first batch', d: 'Generate drafts on the dashboard, then tick “still unpaid” and approve on the Approvals page.', icon: CheckCheck, href: '/approvals', cta: 'Open approvals', bullets: ['Nothing is sent until you approve', 'Max one email per client every 5 days, business hours only'] },
  baseline: { t: 'Set your baseline', d: 'Optional: add past due/paid dates so you can see whether chasing speeds up payment.', icon: History, href: '/baseline', cta: 'Set baseline', optional: true, bullets: ['Only two columns: due_date, paid_date', 'No names, emails or amounts'] },
  tone: { t: 'Pick your tone', d: 'Choose how firm your reminders sound, from gentle to direct.', icon: Wand2, soon: true, bullets: ['Not available in the app yet', 'Today’s drafts use a polite, escalating tone'] },
  domain: { t: 'Verify your sending domain', d: 'Add SPF, DKIM and DMARC records so reminders come from your domain and land in inboxes.', icon: Globe, soon: true, bullets: ['Not available in the app yet', 'Our setup guide walks you through it'] },
};

export default async function Page(props: any) {
  const sp = await props.searchParams; const u: any = await requireUser();
  const { data } = await getOnboarding(u.id);
  const ORDER = ['import', 'first_batch', 'baseline', 'tone', 'domain'];
  const steps = data.steps.filter(s => META[s.id]).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  const firstOpen = Math.max(0, steps.findIndex(s => !s.done));
  const i = Math.min(Math.max(0, Number(sp.step ?? firstOpen) || 0), steps.length - 1);
  const s = steps[i]; const m = META[s.id]; const I = m.icon;
  const done = steps.filter(x => x.done).length;
  return (<div className="mx-auto max-w-3xl">
    <div className="mb-8"><p className="text-sm text-muted-foreground">Setup · {done} of {steps.length} done</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Get Chaseless working for you</h1></div>
    <nav aria-label="Setup steps"><ol className="mb-8 flex items-center">
      {steps.map((x, k) => (<li key={x.id} className="flex flex-1 items-center last:flex-none">
        <Link href={`/onboarding?step=${k}`} aria-current={k === i ? 'step' : undefined} aria-label={`Step ${k + 1}: ${META[x.id].t}${x.done ? ' (done)' : ''}`}
          className={cn('grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold no-underline transition-colors', x.done ? 'border-primary bg-primary text-primary-foreground' : k === i ? 'border-ring text-foreground ring-4 ring-ring/20' : 'border-border text-muted-foreground hover:text-foreground')}>
          {x.done ? <Check aria-hidden className="size-4" /> : k + 1}</Link>
        {k < steps.length - 1 && <span aria-hidden className={cn('mx-2 h-px flex-1', x.done ? 'bg-primary' : 'bg-border')} />}
      </li>))}
    </ol></nav>
    <section key={s.id} aria-labelledby="step-title" className="reveal rounded-2xl border border-border bg-card p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-link"><I className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><p className="font-mono text-xs text-muted-foreground">Step {i + 1} of {steps.length}</p>
            {s.done && <Badge variant="success">Done</Badge>}{m.optional && <Badge variant="outline">Optional</Badge>}{m.soon && <Badge variant="outline">Coming soon</Badge>}</div>
          <h2 id="step-title" className="mt-1 text-xl font-semibold tracking-tight">{m.t}</h2>
          <p className="mt-2 text-muted-foreground">{m.d}</p>
          <ul className="mt-5 space-y-2 text-sm">{m.bullets.map(b => <li key={b} className="flex items-start gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{b}</li>)}</ul>
          {m.href && <Link href={m.href} className={buttonVariants({ className: 'mt-6', variant: s.done ? 'outline' : 'default' })}>{s.done ? `${m.cta} again` : m.cta}<ArrowRight aria-hidden /></Link>}
        </div>
      </div>
    </section>
    <div className="mt-6 flex items-center">
      {i > 0 ? <Link href={`/onboarding?step=${i - 1}`} className={buttonVariants({ variant: 'ghost' })}><ArrowLeft aria-hidden />Back</Link> : <span />}
      {i < steps.length - 1 ? <Link href={`/onboarding?step=${i + 1}`} className={buttonVariants({ variant: 'outline', className: 'ml-auto' })}>{s.done || m.optional ? 'Next' : 'Skip for now'}<ArrowRight aria-hidden /></Link>
        : <Link href="/dashboard" className={buttonVariants({ className: 'ml-auto' })}>Finish<ArrowRight aria-hidden /></Link>}
    </div>
    {data.sandbox && <p className="mt-6 text-center text-xs text-muted-foreground">Sandbox mode: you’re working with sample data.</p>}
  </div>);
}
