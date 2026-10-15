import { db, requireUser, today, baseUrl } from '@/lib/server';
import { isEnabled } from '@/lib/flags.mjs';
import { getDigestPreview, renderDigestEmail, getForecast, FORECAST_LABEL } from '@/lib/insights.mjs';
import { logEvent } from '@/lib/core.mjs';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { demoMode } from '@/lib/demo.mjs';
import { Eye, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/site-header';
import { ForecastRange } from '@/components/app/forecast-range';
// Minimal page (Engineer). Designer owns visual design.
const fmt = (c: string, n: number) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n); } catch { return `${c} ${n}`; } };
export default async function Page() {
  const u: any = await requireUser();
  const digest = isEnabled('digest', db), forecast = isEnabled('forecast', db);
  if (!digest && !forecast) notFound();
  const t: any = today();
  const d: any = digest ? getDigestPreview(db, u.id, t) : null;
  const mail: any = digest ? renderDigestEmail(db, u.id, baseUrl, t) : null;
  if (digest) logEvent(db, u.id, 'digest_viewed', {});
  const f: any[] = forecast ? getForecast(db, u.id, t) : [];
  return (<div className="max-w-3xl">
    <div className="mb-6 flex flex-wrap items-center gap-3"><div><h1 className="text-2xl font-semibold tracking-tight">Your week</h1>
      <p className="mt-1 text-sm text-muted-foreground">Forecast and a preview of the weekly summary email.</p></div>
      {digest && <Badge variant="outline" className="ml-auto"><Eye aria-hidden className="size-3" />Preview only · not sent</Badge>}</div>
    {forecast && <section aria-labelledby="fc-h" data-forecast className="mb-6 rounded-xl border border-border bg-card p-5">
      <h2 id="fc-h" className="text-sm font-medium">Expected this month, if promises are kept</h2>
      <div className="mt-4">{f.length ? <ForecastRange points={f} label={FORECAST_LABEL} /> : <p className="text-sm text-muted-foreground">No open invoices expected this month.</p>}</div>
      {!!f.length && <ul className="sr-only">{f.map(p => <li key={p.currency}>{p.currency}: {fmt(p.currency, p.low)} to {fmt(p.currency, p.high)}, most likely around {fmt(p.currency, p.expected)} by {p.date}</li>)}</ul>}
    </section>}
    {digest && <section aria-labelledby="dg-h" data-digest>
      <h2 id="dg-h" className="sr-only">Weekly digest preview</h2>
      <p className="mb-3 text-xs text-muted-foreground">This is a preview of the weekly email. It is not sent (fake outbox only, no schedule yet). The review link opens the approval screen only, needs you to be signed in, works once and expires after 72 hours.</p>
      <div className="rounded-2xl border border-border bg-muted/30 p-3 sm:p-6">
        <article aria-label="Digest email preview" className="mx-auto max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-xl shadow-black/10">
          <div className="border-b border-border px-6 py-4 text-xs text-muted-foreground">
            <p><span className="inline-block w-16">From</span>Chaseless</p><p><span className="inline-block w-16">To</span>{u.email}</p>
            <p className="mt-1 text-sm font-medium text-foreground"><span className="inline-block w-16 text-xs font-normal text-muted-foreground">Subject</span>{mail.subject}</p></div>
          <div className="px-6 py-7">
            <Logo />
            <p className="mt-6 text-xs text-muted-foreground">Week of <span className="tabular">{d.weekOf}</span></p>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4"><dt className="text-xs text-muted-foreground">Marked paid after a reminder</dt><dd className="tabular mt-1 text-lg font-semibold text-success">{d.recovered.map((m: any) => fmt(m.currency, m.amount)).join(', ') || 'None yet'}</dd></div>
              <div className="rounded-lg border border-border p-4"><dt className="text-xs text-muted-foreground">Still overdue</dt><dd className="tabular mt-1 text-lg font-semibold">{d.overdue.map((m: any) => fmt(m.currency, m.amount)).join(', ') || 'Nothing'}</dd></div>
            </dl>
            <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{d.highlights.map((h: string) => <li key={h}>{h}</li>)}</ul>
            {demoMode() ? <p className="mt-7"><span role="link" aria-disabled="true" aria-describedby="dg-inert" className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md bg-muted px-4 py-2 text-sm font-medium text-muted-foreground">Review this week&apos;s batch<ArrowRight aria-hidden className="size-4" /></span><span id="dg-inert" className="mt-2 block text-xs text-muted-foreground">In the live product this opens your batch for review.</span></p> : <Link href="/approvals" className="mt-7 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground no-underline">Review this week&apos;s batch<ArrowRight aria-hidden className="size-4" /></Link>}
          </div>
        </article>
        <details className="mx-auto mt-4 max-w-xl text-sm"><summary className="cursor-pointer text-xs font-medium text-link">Plain-text version</summary>
          <h3 className="sr-only">Email preview</h3><pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg border border-border bg-card p-4 font-mono text-xs text-muted-foreground">{mail.text}</pre></details>
      </div>
    </section>}
  </div>);
}
