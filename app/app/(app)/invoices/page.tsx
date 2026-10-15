import { db, requireUser, today } from '@/lib/server';
import { dashboard } from '@/lib/core.mjs';
import Link from 'next/link';
import { Upload } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { InvoiceTable } from '@/components/app/invoice-table';
import { buildMetrics } from '@/components/app/metrics';
import { markInvoice } from '@/components/app/actions';
export const metadata = { title: 'Invoices — Chaseless' };
export default async function Page() {
  const u: any = await requireUser(); const t = today();
  const m = buildMetrics(dashboard(db, u.id, t).invoices, t);
  return (<>
    <div className="mb-6 flex items-end gap-4"><div><h1 className="text-2xl font-semibold tracking-tight">Invoices</h1>
      <p className="mt-1 text-sm text-muted-foreground">{m.rows.length} invoice{m.rows.length === 1 ? '' : 's'} · use the row menu to stop or resume chasing.</p></div>
      <Link href="/import" className={buttonVariants({ className: 'ml-auto' })}><Upload aria-hidden />Import CSV</Link></div>
    <InvoiceTable rows={m.rows} plan={u.plan} mark={markInvoice} />
  </>);
}
