import { db, requireUser, requireWriter, today, baseUrl } from '@/lib/server';
import { dashboard, runScheduler } from '@/lib/core.mjs';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Wand2, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkline } from '@/components/app/sparkline';
import { ForecastChart } from '@/components/app/forecast-chart';
import { InvoiceTable } from '@/components/app/invoice-table';
import { CreatedToast } from '@/components/app/created-toast';
import { buildMetrics, fmtMoney } from '@/components/app/metrics';
import { markInvoice } from '@/components/app/actions';
import { getForecast } from '@/components/app/data';
import { ForecastRange } from '@/components/app/forecast-range';
import * as insights from '@/lib/insights.mjs';
import { cn } from '@/lib/utils';

async function schedule() {
  'use server';
  const u: any = await requireWriter();
  const r = await runScheduler(db, u.id, today(), baseUrl);
  redirect(`/dashboard?created=${r.created}`);
}

const AGING_COLOR: Record<string, string> = {
  'not yet due': 'bg-zinc-400 dark:bg-zinc-500', '0-9 days overdue': 'bg-amber-300', '10-20 days overdue': 'bg-orange-400',
  '21-34 days overdue': 'bg-rose-500', '35+ days overdue': 'bg-red-700', 'marked promised': 'bg-violet-400', 'marked replied': 'bg-sky-400', 'marked paid': 'bg-emerald-500',
};

function Delta({ v, goodWhenDown }: { v: number | null; goodWhenDown?: boolean }) {
  if (v === null || !isFinite(v)) return <span className="text-xs text-muted-foreground">— vs last week</span>;
  const up = v > 0; const good = goodWhenDown ? !up : up; const I = up ? ArrowUpRight : ArrowDownRight;
  if (v === 0) return <span className="text-xs text-muted-foreground">No change vs last week</span>;
  return <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium', good ? 'text-success' : 'text-danger')}><I aria-hidden className="size-3.5" />{Math.abs(v * 100).toFixed(0)}%<span className="ml-1 font-normal text-muted-foreground">vs last week</span></span>;
}

export default async function Page(props: any) {
  const searchParams = await props.searchParams;
  const u: any = await requireUser(); const t = today();
  const d = dashboard(db, u.id, t);
  const m = buildMetrics(d.invoices, t);
  const fc = await getForecast(u.id, t);
  const hasRange = fc.source === 'engine' && fc.data.length > 0;
  const sched = m.currencies.flatMap(c => m.forecast.map(r => ({ date: r.start, currency: c, low: r[c], expected: r[c], high: r[c] })));
  const monthName = new Date(t).toLocaleString('en', { month: 'long' });
  const empty = !m.rows.length;
  const [primary, ...others] = m.overdue;
  const dtp = d.daysToPay;
  const agingTotal = m.aging.reduce((s, a) => s + a.n, 0);

  return (<>
    <CreatedToast n={searchParams.created} />
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{u.brand}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="tabular">{t}</span> · <span className="capitalize">{u.plan}</span> plan{u.paused ? <span className="text-danger"> · Sending paused: {u.pause_reason}</span> : null}
        </p>
      </div>
      <form action={schedule} className="sm:ml-auto"><Button><Wand2 aria-hidden />Generate due reminder drafts</Button></form>
    </div>

    {/* KPIs */}
    <section aria-label="Key numbers" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Card className="relative overflow-hidden">
        <CardHeader className="pb-2"><CardTitle className="text-muted-foreground">Overdue</CardTitle></CardHeader>
        <CardContent>
          {primary && primary.now > 0 ? (<>
            <p className="tabular text-3xl font-semibold tracking-tight">{fmtMoney(primary.currency, primary.now)}</p>
            {others.filter(o => o.now > 0).length > 0 && <p className="tabular mt-1 text-sm text-muted-foreground">{others.filter(o => o.now > 0).map(o => fmtMoney(o.currency, o.now)).join(' · ')}</p>}
            <div className="mt-3 flex items-end justify-between gap-3"><Delta v={primary.delta} goodWhenDown /><Sparkline data={primary.series} label={`Overdue ${primary.currency} over the last 8 weeks`} className="h-9 w-28 text-rose-500 dark:text-rose-400" /></div>
          </>) : (<><p className="text-3xl font-semibold text-muted-foreground">—</p><p className="mt-3 text-xs text-muted-foreground">{empty ? 'No invoices imported yet' : 'Nothing overdue right now'}</p></>)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-muted-foreground">Drafts awaiting approval</CardTitle></CardHeader>
        <CardContent>
          <p className="tabular text-3xl font-semibold tracking-tight">{empty ? '—' : d.drafts}</p>
          <Link href="/approvals" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-link no-underline hover:underline">{d.drafts ? 'Review and approve' : 'Open approvals'}<ArrowRight aria-hidden className="size-3" /></Link>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-muted-foreground">Paid</CardTitle></CardHeader>
        <CardContent>
          <p className="tabular text-3xl font-semibold tracking-tight">{empty ? '—' : d.paid}</p>
          <div className="mt-3 flex items-end justify-between gap-3">
            <span className="text-xs text-muted-foreground">{m.paidSeries.some(Boolean) ? `${m.paidSeries[m.paidSeries.length - 1]} this week` : 'No payments recorded yet'}</span>
            {m.paidSeries.some(Boolean) && <Sparkline data={m.paidSeries} label="Invoices marked paid per week, last 8 weeks" className="h-9 w-28 text-emerald-500 dark:text-emerald-400" />}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-muted-foreground">Avg days to pay</CardTitle></CardHeader>
        <CardContent>
          <p className="tabular text-3xl font-semibold tracking-tight">{dtp.baseline.avg ?? '—'}<span className="mx-2 text-lg text-muted-foreground" aria-label="then">→</span>{dtp.afterChase.avg ?? '—'}</p>
          <p className="mt-3 text-xs text-muted-foreground">Baseline ({dtp.baseline.n}) → after chasing ({dtp.afterChase.n}). <Link href="/baseline" className="text-link underline underline-offset-2">{dtp.baseline.n ? 'Edit baseline' : 'Set your baseline'}</Link></p>
        </CardContent>
      </Card>
    </section>

    {/* Forecast + aging */}
    <section className="mt-3 grid gap-3 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader><CardTitle>Cash-in forecast <a href="/forecast" className="ml-2 text-xs font-normal text-link underline underline-offset-4">Open forecast</a></CardTitle><CardDescription>{hasRange ? `Rest of ${monthName}: low, expected and high.` : 'Unpaid amounts by due date (or promised date), next 8 weeks. Late invoices count in this week. A schedule, not a prediction.'}</CardDescription></CardHeader>
        <CardContent>
          {hasRange && <div className="mb-6 border-b border-border pb-6"><ForecastRange points={fc.data} label={(insights as any).FORECAST_LABEL} /></div>}
          {sched.some(p => p.expected > 0) ? (<>{hasRange && <p className="mb-2 text-xs font-medium text-muted-foreground">Due-date schedule, next 8 weeks</p>}<ForecastChart points={sched} hasRange={false} /></>) :
          <div className="grid h-[240px] place-items-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">No unpaid invoices to forecast yet.</div>}</CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Aging</CardTitle><CardDescription>Invoices by stage</CardDescription></CardHeader>
        <CardContent>
          {agingTotal ? (<>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label={m.aging.map(a => `${a.stage}: ${a.n}`).join(', ')}>
              {m.aging.map(a => <span key={a.stage} className={cn('h-full border-r-2 border-card last:border-0', AGING_COLOR[a.stage])} style={{ width: `${(a.n / agingTotal) * 100}%` }} />)}
            </div>
            <ul className="mt-5 grid gap-2.5 text-sm">
              {m.aging.map(a => <li key={a.stage} className="flex items-center gap-2.5"><span aria-hidden className={cn('size-2.5 rounded-sm', AGING_COLOR[a.stage])} /><span className="text-muted-foreground first-letter:uppercase">{a.stage}</span><span className="tabular ml-auto font-medium">{a.n}</span></li>)}
            </ul>
          </>) : <p className="text-sm text-muted-foreground">No invoices yet. <Link href="/import" className="text-link underline">Import a CSV</Link></p>}
        </CardContent>
      </Card>
    </section>

    <section id="invoices" aria-labelledby="inv-h" className="mt-8 scroll-mt-20">
      <div className="mb-3 flex items-baseline gap-3"><h2 id="inv-h" className="text-base font-semibold">Invoices</h2>
        <p className="text-xs text-muted-foreground">Mark invoices paid, replied or promised yourself; Chaseless does not read your inbox.{u.plan !== 'growth' && ' Promise-to-pay dates are tracked on Growth.'}</p></div>
      <InvoiceTable rows={m.rows} plan={u.plan} mark={markInvoice} />
    </section>
  </>);
}
