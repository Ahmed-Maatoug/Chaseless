'use client';
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
const fmt = (c: string, n: number) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c, notation: 'compact', maximumFractionDigits: 1 }).format(n); } catch { return String(n); } };
// Linear segments only (no monotone/cardinal smoothing) so the line never overshoots real values.
export default function ForecastInner({ data, currency, hasRange }: { data: any[]; currency: string; hasRange: boolean }) {
  return (
    <div aria-hidden className="h-[240px] w-full text-xs">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart accessibilityLayer={false} data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs><linearGradient id="fcx" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#818cf8" stopOpacity={0.3} /><stop offset="100%" stopColor="#818cf8" stopOpacity={0.02} /></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)' }} />
          <YAxis width={56} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)' }} tickFormatter={(v) => fmt(currency, v)} />
          <Tooltip cursor={{ stroke: 'var(--border)' }} contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--foreground)' }}
            formatter={(v: any, name: any) => Array.isArray(v) ? [`${fmt(currency, v[0])} – ${fmt(currency, v[1])}`, 'Range'] : [fmt(currency, Number(v)), hasRange ? 'Expected' : 'Scheduled']} />
          {hasRange ? <Area type="linear" dataKey="range" stroke="none" fill="#818cf8" fillOpacity={0.22} isAnimationActive={false} />
            : <Area type="linear" dataKey="expected" stroke="none" fill="url(#fcx)" isAnimationActive={false} />}
          <Line type="linear" dataKey="expected" stroke="#818cf8" strokeWidth={2} dot={{ r: 2.5, fill: '#818cf8', strokeWidth: 0 }} activeDot={{ r: 4 }} animationDuration={600} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
