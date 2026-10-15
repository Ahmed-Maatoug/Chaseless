import { db, requireUser, limited } from '@/lib/server';
import { adminOverview, healthCheck, openAlerts, resolveAlert, setPaused, setPlan, recordDeliveryIssue } from '@/lib/core.mjs';
import { notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
// Admin = users with is_admin=1 or listed in ADMIN_EMAILS. Seed makes admin@example.com.
async function isAdmin() {
  const u: any = await requireUser();
  const admins = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  return !u.demo_session && !!(u.is_admin || admins.includes(u.email));
}
async function act(fd: FormData) {
  'use server';
  if (!(await isAdmin())) notFound();
  if (await limited('write', 'admin')) return;
  const id = Number(fd.get('id')); const a = String(fd.get('a'));
  if (a === 'resolve_alert') resolveAlert(db, id);
  if (a === 'unpause') setPaused(db, id, false);
  if (a === 'pause') setPaused(db, id, true, 'paused by admin');
  if (a.startsWith('plan:')) setPlan(db, id, a.slice(5));
  if (a === 'sim_bounce') recordDeliveryIssue(db, id, 'bounce', 'simulated@example.com');
  if (a === 'sim_spam') recordDeliveryIssue(db, id, 'spam', 'simulated@example.com');
  revalidatePath('/admin');
}
const pct = (x: number) => (x * 100).toFixed(2) + '%';
export default async function Page() {
  if (!(await isAdmin())) notFound();
  const h = healthCheck(db); const o: any = adminOverview(db);
  const B = (id: number, a: string, label: string) => <form action={act} style={{ display: 'inline' }}><input type="hidden" name="id" value={id} /><input type="hidden" name="a" value={a} /><button style={{ padding: '2px 6px', marginRight: 4 }}>{label}</button></form>;
  const alerts: any[] = openAlerts(db);
  return (<><h1>Admin</h1>
    {alerts.map(al => <div key={al.id} className="err card" role="alert" style={{ marginBottom: 8 }}><b>ALERT {al.kind}</b> ({al.created_at}): {al.detail}. Batches are held while the check fails; admin was emailed via the fake outbox. {B(al.id, 'resolve_alert', 'resolve')}</div>)}
    <p className={h.ok ? 'ok' : 'err'}>DB health: {h.detail}</p>
    <p>Opt-outs: {o.optouts} · Waitlist: {o.waitlist.length} · Auto-pause at bounces &gt; 2% or spam complaints &gt; 0.1%</p>
    <table><thead><tr><th>Client</th><th>Plan</th><th>Invoices</th><th>Drafts</th><th>Sent</th><th>Bounce</th><th>Spam</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {o.users.map((r: any) => <tr key={r.id}><td>{r.email}<br /><small>{r.brand}</small></td><td>{r.plan}</td><td>{r.invoices}</td><td>{r.drafts}</td><td>{r.sent}</td>
        <td>{pct(r.bounceRate)}</td><td>{pct(r.spamRate)}</td><td>{r.paused ? <span className="err">paused: {r.pause_reason}</span> : 'active'}</td>
        <td>{r.paused ? B(r.id, 'unpause', 'unpause') : B(r.id, 'pause', 'pause')}{['pilot', 'starter', 'growth'].filter(p => p !== r.plan).map(p => <span key={p}>{B(r.id, 'plan:' + p, '→' + p)}</span>)}
          {B(r.id, 'sim_bounce', 'sim bounce')}{B(r.id, 'sim_spam', 'sim spam')}</td></tr>)}</tbody></table>
    <h2>Events (funnel)</h2><ul>{o.funnel.map((f: any) => <li key={f.type}>{f.type}: {f.n}</li>)}</ul>
    <h2>Waitlist</h2><ul>{o.waitlist.map((w: any) => <li key={w.id}>{w.email} ({w.created_at})</li>)}</ul>
    <h2>Recent health checks</h2><ul>{o.health.map((x: any) => <li key={x.id}>{x.checked_at}: {x.ok ? 'ok' : 'FAIL'} {x.detail}</li>)}</ul></>);
}
