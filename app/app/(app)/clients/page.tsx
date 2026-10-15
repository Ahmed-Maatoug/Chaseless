import Link from 'next/link';
import { requireUser, today } from '@/lib/server';
import { getClients } from '@/components/app/data';
import { HealthBadge } from '@/components/app/health-badge';
import { fmtMoney } from '@/components/app/metrics';
import { Users, ChevronRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
export const metadata = { title: 'Clients — Chaseless' };
const hues = ['from-indigo-400 to-indigo-600', 'from-sky-400 to-blue-600', 'from-emerald-400 to-teal-600', 'from-amber-400 to-orange-600', 'from-rose-400 to-pink-600', 'from-violet-400 to-purple-600'];
const hue = (s: string) => hues[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
const ini = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
export default async function Page() {
  const u: any = await requireUser(); const t = today();
  const { data, source } = await getClients(u.id, t);
  return (<>
    <div className="mb-6"><h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
      <p className="mt-1 text-sm text-muted-foreground">Everyone who owes you, worst first.{source !== 'engine' && ' Health scores appear once scoring is enabled.'}</p></div>
    {!data.length ? (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
        <span aria-hidden className="mb-4 grid size-11 place-items-center rounded-full bg-muted"><Users className="size-5 text-muted-foreground" /></span>
        <p className="font-medium">No clients yet</p><p className="mt-1 text-sm text-muted-foreground">Clients appear when you import invoices.</p>
        <Link href="/import" className={buttonVariants({ size: 'sm', className: 'mt-5' })}>Import CSV</Link></div>
    ) : (
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data.map(c => (
          <li key={c.debtor}><Link href={`/clients/${encodeURIComponent(c.debtor)}`} className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 no-underline transition-colors hover:border-ring/50">
            <div className="flex items-center gap-3">
              <span aria-hidden className={`grid size-10 place-items-center rounded-full bg-gradient-to-br text-xs font-semibold text-white ${hue(c.debtor)}`}>{ini(c.debtor)}</span>
              <div className="min-w-0"><p className="truncate font-medium text-foreground">{c.debtor}</p><p className="truncate text-xs text-muted-foreground">{c.email}</p></div>
              <ChevronRight aria-hidden className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </div>
            <div className="mt-4 flex items-center gap-2"><HealthBadge h={c.health} />{c.maxDaysOverdue > 0 && <span className="text-xs text-muted-foreground">oldest {c.maxDaysOverdue}d overdue</span>}</div>
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-xs">
              <div><dt className="text-muted-foreground">Overdue</dt><dd className="tabular mt-0.5 font-medium text-foreground">{c.overdue.length ? c.overdue.map(m => fmtMoney(m.currency, m.amount)).join(' · ') : '—'}</dd></div>
              <div><dt className="text-muted-foreground">Open</dt><dd className="tabular mt-0.5 font-medium text-foreground">{c.open}</dd></div>
              <div><dt className="text-muted-foreground">Paid</dt><dd className="tabular mt-0.5 font-medium text-foreground">{c.paid}</dd></div>
            </dl>
          </Link></li>))}
      </ul>)}
  </>);
}
