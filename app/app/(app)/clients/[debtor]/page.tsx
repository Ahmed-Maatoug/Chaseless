import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser, today } from '@/lib/server';
import { getClient, getDebtorTimeline } from '@/components/app/data';
import { HealthBadge } from '@/components/app/health-badge';
import { InvoiceTable } from '@/components/app/invoice-table';
import { buildMetrics, fmtMoney } from '@/components/app/metrics';
import { markInvoice } from '@/components/app/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, CalendarClock, CircleCheck, Send, FilePen, Clock, Reply, Handshake } from 'lucide-react';
import { cn } from '@/lib/utils';

const ICON: Record<string, any> = { due: CalendarClock, paid: CircleCheck, sent: Send, draft: FilePen, approved: Clock, reply: Reply, promise: Handshake };
const TONE: Record<string, string> = { paid: 'text-success border-success/40', sent: 'text-link border-ring/40', promise: 'text-warning border-warning/40', due: 'text-muted-foreground border-border' };

export default async function Page(props: any) {
  const { debtor: raw } = await props.params; const debtor = decodeURIComponent(raw);
  const u: any = await requireUser(); const t = today();
  const { row, invoices } = await getClient(u.id, debtor, t);
  // A client whose invoices were removed (e.g. sandbox data cleared): explain instead of a 404.
  if (!row) return (<div className="max-w-3xl"><h1 className="text-2xl font-semibold tracking-tight">{debtor}</h1><p className="mt-2 text-sm text-muted-foreground">There are no invoices for this client any more. <a href="/clients">Back to all clients</a>.</p></div>);
  const tl = await getDebtorTimeline(u.id, debtor);
  const rows = buildMetrics(invoices, t).rows;
  return (<>
    <Link href="/clients" className="inline-flex items-center gap-1 text-sm text-muted-foreground no-underline hover:text-foreground"><ArrowLeft aria-hidden className="size-4" />Clients</Link>
    <div className="mt-4 mb-6 flex flex-wrap items-center gap-4">
      <div><h1 className="text-2xl font-semibold tracking-tight">{row.debtor}</h1><p className="mt-1 text-sm text-muted-foreground">{row.email}</p></div>
      <div className="ml-auto"><HealthBadge h={row.health} size="lg" /></div>
    </div>
    <div className="grid gap-3 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <div className="grid gap-3 sm:grid-cols-3">
          {[['Overdue', row.overdue.length ? row.overdue.map(m => fmtMoney(m.currency, m.amount)).join(' · ') : '—'], ['Oldest overdue', row.maxDaysOverdue ? `${row.maxDaysOverdue} days` : '—'], ['Open invoices', String(row.open)]].map(([k, v]) => (
            <Card key={k} className="p-4"><p className="text-xs text-muted-foreground">{k}</p><p className="tabular mt-1 text-xl font-semibold tracking-tight">{v}</p></Card>))}
        </div>
        {row.health ? <Card><CardHeader><CardTitle>Why this score</CardTitle></CardHeader><CardContent><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{row.health.reasons.map(r => <li key={r}>{r}</li>)}</ul></CardContent></Card>
          : <Card className="border-dashed p-4 text-sm text-muted-foreground">Health scoring isn’t enabled yet. When it is, you’ll see a score and the reasons behind it here.</Card>}
        <section aria-labelledby="ci"><h2 id="ci" className="mt-5 mb-3 text-base font-semibold">Invoices</h2><InvoiceTable rows={rows} plan={u.plan} mark={markInvoice} compact /></section>
      </div>
      <Card className="h-fit">
        <CardHeader><CardTitle>Activity</CardTitle><CardDescription>{tl.source === 'engine' ? 'Everything that happened with this client.' : 'Due dates, reminders and status changes from your records.'}</CardDescription></CardHeader>
        <CardContent>
          {!tl.data.length ? <p className="text-sm text-muted-foreground">No activity yet.</p> : (
            <ol className="relative ml-3 border-l border-border">
              {tl.data.slice(0, 30).map((e, i) => { const I = ICON[e.type] || Clock; return (
                <li key={i} className="relative pb-5 pl-6 last:pb-0">
                  <span aria-hidden className={cn('absolute -left-3 grid size-6 place-items-center rounded-full border bg-card', TONE[e.type] || 'text-muted-foreground border-border')}><I className="size-3" /></span>
                  <p className="text-sm">{e.label}</p><p className="tabular text-xs text-muted-foreground"><time dateTime={e.at}>{e.at.slice(0, 10)}</time></p>
                </li>); })}
            </ol>)}
        </CardContent>
      </Card>
    </div>
  </>);
}
