import { db, requireUser, requireWriter } from '@/lib/server';
import { importCsv } from '@/lib/core.mjs';
import { redirect } from 'next/navigation';
async function doImport(fd: FormData) {
  'use server';
  const u: any = await requireWriter();
  const f = fd.get('file') as File | null;
  let text = String(fd.get('csv') || '');
  if (f && f.size) text = await f.text();
  const r = importCsv(db, u.id, text);
  redirect(`/import?n=${r.imported}&e=${encodeURIComponent(r.errors.slice(0, 5).join('; '))}`);
}
export default async function Page(props: any) {
  const searchParams = await props.searchParams;
  await requireUser();
  return (<><h1>Import invoices (CSV)</h1>
    <p>Columns:</p>
    <div role="region" tabIndex={0} aria-label="CSV columns (scrolls sideways)" className="relative my-2 max-w-full overflow-x-auto rounded-md border border-border bg-muted px-3 py-2"><code className="whitespace-nowrap">debtor_name,debtor_email,invoice_no,amount,currency,due_date</code></div>
    <p>Dates as YYYY-MM-DD. Optional columns: <code>debtor_tz</code> (IANA zone, default UTC) Unpaid invoices only; to add past payments for comparison, use <a href="/baseline" className="underline underline-offset-2">Set your baseline</a>.</p>
    {searchParams.n !== undefined && <p className="ok">Imported {searchParams.n} invoice(s).</p>}
    {searchParams.e && <p className="err">{searchParams.e}</p>}
    <form action={doImport} style={{ display: 'grid', gap: 8 }}>
      <label htmlFor="csv-file">CSV file</label><input id="csv-file" type="file" name="file" accept=".csv,text/csv" />
      <label htmlFor="csv-text">Or paste CSV</label><textarea id="csv-text" name="csv" rows={8} placeholder={'debtor_name,debtor_email,invoice_no,amount,currency,due_date\nAcme Ltd,ap@acme.example,INV-100,1200,GBP,2026-09-30'} />
      <button>Import</button></form></>);
}
