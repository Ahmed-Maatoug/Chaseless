import { db, requireUser, today, baseUrl } from '@/lib/server';
import { isEnabled } from '@/lib/flags.mjs';
import { getDigestPreview, renderDigestEmail, getForecast, FORECAST_LABEL } from '@/lib/insights.mjs';
import { logEvent } from '@/lib/core.mjs';
import { notFound } from 'next/navigation';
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
  return (<div className="legacy">
    <h1>Your week</h1>
    {forecast && <section aria-labelledby="fc-h" data-forecast><h2 id="fc-h">Expected this month, if promises are kept</h2>
      <p><small>{FORECAST_LABEL}</small></p>
      {f.length ? <ul>{f.map(p => <li key={p.currency}><b>{p.currency}:</b> {fmt(p.currency, p.low)} to {fmt(p.currency, p.high)}, most likely around {fmt(p.currency, p.expected)} by {p.date}</li>)}</ul> : <p>No open invoices expected this month.</p>}
    </section>}
    {digest && <section aria-labelledby="dg-h" data-digest><h2 id="dg-h">Weekly digest preview</h2>
      <p><small>This is a preview of the weekly email. It is not sent (fake outbox only, no schedule yet). The review link opens the approval screen only, needs you to be signed in, works once and expires after 72 hours.</small></p>
      <dl><dt>Week of</dt><dd>{d.weekOf}</dd>
        <dt>Marked paid after a reminder</dt><dd>{d.recovered.map((m: any) => fmt(m.currency, m.amount)).join(', ') || 'None yet'}</dd>
        <dt>Still overdue</dt><dd>{d.overdue.map((m: any) => fmt(m.currency, m.amount)).join(', ') || 'Nothing'}</dd></dl>
      <ul>{d.highlights.map((h: string) => <li key={h}>{h}</li>)}</ul>
      <h3>Email preview</h3><p><b>Subject:</b> {mail.subject}</p><pre>{mail.text}</pre>
      <p><a href="/approvals">Review this week&apos;s batch</a></p></section>}
  </div>);
}
