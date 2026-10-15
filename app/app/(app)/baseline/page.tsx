import { db, requireUser, requireWriter } from '@/lib/server';
import { importBaseline, clearBaseline, daysToPay } from '@/lib/core.mjs';
import { redirect } from 'next/navigation';
async function save(fd: FormData) {
  'use server';
  const u: any = await requireWriter();
  const f = fd.get('file') as File | null; let text = String(fd.get('csv') || '');
  if (f && f.size) text = await f.text();
  const r = importBaseline(db, u.id, text);
  redirect(`/baseline?n=${r.imported}&e=${encodeURIComponent(r.errors.slice(0, 5).join('; '))}`);
}
async function clear() { 'use server'; const u: any = await requireWriter(); clearBaseline(db, u.id); redirect('/baseline?cleared=1'); }
export default async function Page(props: any) {
  const u: any = await requireUser(); const sp = await props.searchParams; const d: any = daysToPay(db, u.id);
  return (<><h1>Set your baseline (optional)</h1>
    <p>Add past invoices you were paid for, so we can compare your average days-to-pay before and after Chaseless. Only two dates per invoice: <code>due_date,paid_date</code>. No client names, emails or amounts.</p>
    <p>Current baseline: {d.baseline.n ? `${d.baseline.avg} days average over ${d.baseline.n} invoices` : 'not set'}.</p>
    {sp.n !== undefined && <p className="ok">Added {sp.n} row(s).</p>}{sp.e && <p className="err">{sp.e}</p>}{sp.cleared && <p className="ok">Baseline cleared.</p>}
    <form action={save} style={{ display: 'grid', gap: 8 }}>
      <label htmlFor="bl-file">Baseline CSV file</label><input id="bl-file" type="file" name="file" accept=".csv,text/csv" />
      <label htmlFor="bl-text">Or paste due_date,paid_date rows</label><textarea id="bl-text" name="csv" rows={6} placeholder={'due_date,paid_date\n2026-07-01,2026-08-04'} /><button>Save baseline</button></form>
    {d.baseline.n > 0 && <form action={clear}><button>Clear baseline</button></form>}</>);
}
