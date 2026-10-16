'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { ForecastPoint } from './data/types';
import { cn } from '@/lib/utils';
const Inner = dynamic(() => import('./forecast-inner'), { ssr: false, loading: () => <Skeleton className="h-[240px] w-full" /> });
const fmt = (c: string, n: number) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n); } catch { return `${c} ${n}`; } };

/** Cash-flow forecast: expected line plus a low–high band when the engine provides one. Fallback = due-date schedule only, no band. */
export function ForecastChart({ points, hasRange }: { points: ForecastPoint[]; hasRange: boolean }) {
  const currencies = [...new Set(points.map(p => p.currency))];
  const totals = Object.fromEntries(currencies.map(c => [c, points.filter(p => p.currency === c).reduce((s, p) => s + p.expected, 0)]));
  const [cur, setCur] = useState(currencies.sort((a, b) => totals[b] - totals[a])[0]);
  const data = points.filter(p => p.currency === cur).sort((a, b) => a.date.localeCompare(b.date))
    .map((p, i) => ({ label: i === 0 ? 'This wk' : `+${i}w`, date: p.date, expected: p.expected, range: [p.low, p.high] as [number, number] }));
  const sum = data.reduce((s, d) => s + d.expected, 0), lo = data.reduce((s, d) => s + d.range[0], 0), hi = data.reduce((s, d) => s + d.range[1], 0);
  // Perf: load the recharts chunk only once the chart is near the viewport and the browser is idle.
  const box = useRef<HTMLDivElement>(null); const [show, setShow] = useState(false);
  useEffect(() => { const el = box.current; if (!el) return; const idle = (fn: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300));
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); idle(() => setShow(true)); } }, { rootMargin: '200px' }); io.observe(el); return () => io.disconnect(); }, []);
  return (<div>
    <div className="mb-4 flex flex-wrap items-end gap-x-6 gap-y-2">
      <div><p className="text-xs text-muted-foreground">Expected over 8 weeks</p><p className="tabular text-2xl font-semibold tracking-tight">{fmt(cur, sum)}</p></div>
      {hasRange && <div><p className="text-xs text-muted-foreground">Range</p><p className="tabular text-sm font-medium">{fmt(cur, lo)} – {fmt(cur, hi)}</p></div>}
      {currencies.length > 1 && <div role="group" aria-label="Currency" className="ml-auto inline-flex rounded-md border border-border p-0.5">
        {currencies.map(c => <button key={c} type="button" aria-pressed={cur === c} onClick={() => setCur(c)} className={cn('cursor-pointer rounded px-2.5 py-1 font-mono text-xs transition-colors', cur === c ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}>{c}</button>)}
      </div>}
    </div>
    <div ref={box}>{show ? <Inner data={data} currency={cur} hasRange={hasRange} /> : <Skeleton className="h-[240px] w-full" />}</div>
    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-0.5 w-4 rounded bg-indigo-400" />{hasRange ? 'Expected' : 'Scheduled (due or promised date)'}</span>
      {hasRange && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-4 rounded-sm bg-indigo-400/25" />Low–high range</span>}
    </div>
    <table className="sr-only"><caption>Cash-in forecast by week, {cur}</caption><thead><tr><th>Week starting</th><th>Expected</th>{hasRange && <><th>Low</th><th>High</th></>}</tr></thead>
      <tbody>{data.map(d => <tr key={d.date}><td>{d.date}</td><td>{fmt(cur, d.expected)}</td>{hasRange && <><td>{fmt(cur, d.range[0])}</td><td>{fmt(cur, d.range[1])}</td></>}</tr>)}</tbody></table>
  </div>);
}
