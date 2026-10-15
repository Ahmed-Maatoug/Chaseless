import type { ForecastPoint } from '@/lib/contracts';
import { fmtMoney } from './metrics';
/** Low / expected / high range per currency (Engineer's getForecast: rest of this month). Plain linear scale, no smoothing. */
export function ForecastRange({ points, label }: { points: ForecastPoint[]; label?: string }) {
  const rows = [...points].sort((a, b) => b.expected - a.expected);
  return (<div>
    <ul className="space-y-5">
      {rows.map(p => { const max = Math.max(p.high, 1); const pct = (v: number) => `${(v / max) * 100}%`; return (
        <li key={p.currency}>
          <div className="flex items-baseline gap-2"><span className="font-mono text-xs text-muted-foreground">{p.currency}</span>
            <span className="tabular text-xl font-semibold tracking-tight">{fmtMoney(p.currency, p.expected)}</span><span className="text-xs text-muted-foreground">expected</span>
            <span className="tabular ml-auto text-xs text-muted-foreground">{fmtMoney(p.currency, p.low)} – {fmtMoney(p.currency, p.high)}</span></div>
          <div className="relative mt-2 h-2.5 rounded-full bg-muted" role="img" aria-label={`${p.currency}: low ${fmtMoney(p.currency, p.low)}, expected ${fmtMoney(p.currency, p.expected)}, high ${fmtMoney(p.currency, p.high)}`}>
            <span className="absolute inset-y-0 rounded-full bg-indigo-400/35" style={{ left: pct(p.low), width: `calc(${pct(p.high)} - ${pct(p.low)})` }} />
            <span className="absolute inset-y-0 left-0 rounded-full bg-indigo-500/70" style={{ width: pct(p.low) }} />
            <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-indigo-400 shadow" style={{ left: pct(p.expected) }} />
          </div>
        </li>); })}
    </ul>
    <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2 w-4 rounded-sm bg-indigo-500/70" />Low (promises)</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-indigo-400" />Expected</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2 w-4 rounded-sm bg-indigo-400/35" />Up to high</span>
    </div>
    {label && <p className="mt-3 text-xs text-muted-foreground">{label}</p>}
  </div>);
}
