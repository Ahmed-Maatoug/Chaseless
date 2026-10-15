import { requireUser, today } from '@/lib/server';
import { getForecast } from '@/components/app/data';
import { planAllows } from '@/lib/plans.mjs';
import { fmtMoney } from '@/components/app/metrics';
import { Card } from '@/components/ui/card';
export const metadata = { title: 'Forecast — Chaseless' };
// Engineer: minimal forecast page (one range per currency for this month). Designer may restyle.
export default async function Page() {
  const u: any = await requireUser();
  if (!planAllows(u, 'forecast')) return (<div className="max-w-3xl"><h1 className="text-2xl font-semibold tracking-tight">Forecast</h1><p className="mt-2 text-sm text-muted-foreground">The cash-flow forecast is part of the Growth plan. <a href="/pricing">See plans</a>.</p></div>);
  const f = await getForecast(u.id, today());
  return (<div className="max-w-3xl">
    <h1 className="text-2xl font-semibold tracking-tight">Forecast</h1>
    <p className="mt-1 text-sm text-muted-foreground">Expected this month if promises are kept. It&apos;s a range based on each client&apos;s payment history, not a promise.</p>
    {f.data.length ? <div className="mt-6 grid gap-3 sm:grid-cols-2">{f.data.map((p) => (
      <Card key={p.currency} className="p-5"><h2 className="text-sm font-medium">{p.currency}</h2>
        <p className="mt-2 text-2xl font-semibold tabular-nums">{fmtMoney(p.currency, p.low)} – {fmtMoney(p.currency, p.high)}</p>
        <p className="mt-1 text-xs text-muted-foreground">Most likely about {fmtMoney(p.currency, p.expected)} by {p.date}</p></Card>))}</div>
      : <p className="mt-6 text-sm text-muted-foreground">Nothing expected this month yet. Import invoices or record promise dates to see a range.</p>}
  </div>);
}
