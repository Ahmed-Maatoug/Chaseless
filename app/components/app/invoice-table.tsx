'use client';
import { useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { motion, useReducedMotion } from 'framer-motion';
import { MoreHorizontal, CircleCheck, Reply, CalendarClock, RotateCcw, Search, Inbox } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import type { Row } from './metrics';
import { cn } from '@/lib/utils';

type MarkResult = { ok?: boolean; why?: string } | void | null | undefined | boolean;
type MarkAction = (fd: FormData) => Promise<MarkResult>;

const money = (c: string, n: number) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c }).format(n); } catch { return `${c} ${n.toFixed(2)}`; } };
function initials(s: string) { const w = s.split(/\s+/).filter(Boolean); return ((w[0]?.[0] || '?') + (w[1]?.[0] || '')).toUpperCase(); }
const hues = ['from-indigo-400 to-indigo-600', 'from-sky-400 to-blue-600', 'from-emerald-400 to-teal-600', 'from-amber-400 to-orange-600', 'from-rose-400 to-pink-600', 'from-violet-400 to-purple-600'];
const hue = (s: string) => hues[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];

function StageBadge({ r }: { r: Row }) {
  if (r.status === 'paid') return <Badge variant="success">Paid</Badge>;
  if (r.status === 'replied') return <Badge variant="info">Replied</Badge>;
  if (r.status === 'promised') return <Badge variant="secondary">Promised{r.promised_date ? ` · ${r.promised_date}` : ''}</Badge>;
  if (r.daysOverdue < 0) return <Badge variant="outline">Due in {-r.daysOverdue}d</Badge>;
  if (r.daysOverdue >= 21) return <Badge variant="danger">{r.daysOverdue}d overdue</Badge>;
  return <Badge variant="warning">{r.daysOverdue}d overdue</Badge>;
}

const FILTERS = [{ id: 'all', label: 'All' }, { id: 'overdue', label: 'Overdue' }, { id: 'upcoming', label: 'Upcoming' }, { id: 'closed', label: 'Stopped' }] as const;

export function InvoiceTable({ rows, plan, mark, compact }: { rows: Row[]; plan: string; mark: MarkAction; compact?: boolean }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<(typeof FILTERS)[number]['id']>('all');
  const reduce = useReducedMotion();
  const list = useMemo(() => rows.filter(r => {
    if (f === 'overdue' && !(r.status === 'open' && r.daysOverdue > 0)) return false;
    if (f === 'upcoming' && !(r.status === 'open' && r.daysOverdue <= 0)) return false;
    if (f === 'closed' && r.status === 'open') return false;
    const s = q.trim().toLowerCase(); return !s || [r.invoice_no, r.debtor_name, r.debtor_email].some(x => x.toLowerCase().includes(s));
  }).sort((a, b) => (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1) || b.daysOverdue - a.daysOverdue), [rows, q, f]);

  if (!rows.length) return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-14 text-center">
      <span aria-hidden className="mb-4 grid size-11 place-items-center rounded-full bg-muted"><Inbox className="size-5 text-muted-foreground" /></span>
      <p className="font-medium">No invoices yet</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">Import a CSV of unpaid invoices and Chaseless will draft polite reminders for you to approve.</p>
      <a href="/import" className={cn(buttonVariants({ size: 'sm' }), 'mt-5')}>Import CSV</a>
    </div>);

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div role="group" aria-label="Filter invoices" className="inline-flex rounded-md border border-border p-0.5">
          {FILTERS.map(x => <button key={x.id} type="button" aria-pressed={f === x.id} onClick={() => setF(x.id)} className={cn('cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors', f === x.id ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}>{x.label}</button>)}
        </div>
        <div className="relative sm:ml-auto sm:w-64">
          <Search aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="inv-search" className="sr-only">Search invoices</label>
          <input id="inv-search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search invoices…" className="h-8 w-full rounded-md border border-input bg-card pl-8 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring" />
        </div>
      </div>
      <div role="region" tabIndex={0} aria-label="Invoices table (scrolls sideways)" className="relative max-w-full overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th scope="col" className="px-4 py-2.5 font-medium">Client</th><th scope="col" className="px-4 py-2.5 font-medium">Invoice</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Amount</th><th scope="col" className="px-4 py-2.5 font-medium">Due</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Status</th><th scope="col" className="w-12 px-4 py-2.5"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {list.map((r, i) => (
              <motion.tr key={r.id} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : Math.min(i, 12) * 0.025 }}
                className="border-b border-border transition-colors last:border-0 hover:bg-muted/40">
                <td className="px-4 py-2.5"><div className="flex items-center gap-3">
                  <span aria-hidden className={cn('grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[11px] font-semibold text-white', hue(r.debtor_name))}>{initials(r.debtor_name)}</span>
                  <div className="min-w-0"><p className="truncate font-medium">{r.debtor_name}</p>{!compact && <p className="truncate text-xs text-muted-foreground">{r.debtor_email}</p>}</div></div></td>
                <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{r.invoice_no}</td>
                <td className="tabular px-4 py-2.5 text-right font-medium">{money(r.currency, r.amount)}</td>
                <td className="tabular px-4 py-2.5 text-muted-foreground">{r.due_date}</td>
                <td className="px-4 py-2.5"><StageBadge r={r} /></td>
                <td className="px-4 py-2.5 text-right"><RowActions r={r} plan={plan} mark={mark} /></td>
              </motion.tr>))}
            {!list.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">No invoices match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RowActions({ r, plan, mark }: { r: Row; plan: string; mark: MarkAction }) {
  const [pending, start] = useTransition();
  const [promiseOpen, setPromiseOpen] = useState(false);
  const [date, setDate] = useState('');
  const growth = plan === 'growth';
  const run = (status: string, label: string, promised?: string) => start(async () => {
    const fd = new FormData(); fd.set('id', String(r.id)); fd.set('status', status); if (promised) fd.set('promised_date', promised);
    try {
      const res = await mark(fd);
      if (res && typeof res === 'object' && res.ok === false) toast.error(res.why || 'Could not update invoice');
      else toast.success(`${r.invoice_no} ${label}`, {
        description: status === 'open' ? 'Reminders can resume for this invoice.' : 'Reminders for this invoice have stopped.', duration: 8000,
        // Undo = revertInvoiceStatus: restores the previous status, promise date and the drafts this change skipped.
        action: { label: 'Undo', onClick: () => start(async () => {
          const u = new FormData(); u.set('id', String(r.id)); u.set('status', 'revert');
          const r2: any = await mark(u);
          if (r2 && typeof r2 === 'object' && r2.ok === false) toast.error(r2.why || 'Could not undo'); else toast(`${r.invoice_no} change undone`);
        }) },
      });
    } catch { toast.error('Something went wrong. Try again.'); }
  });
  return (
    <Popover open={promiseOpen} onOpenChange={setPromiseOpen}>
      <DropdownMenu modal={false}>
        <PopoverAnchor asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8" disabled={pending} aria-label={`Actions: ${r.invoice_no}`}>
              <MoreHorizontal aria-hidden className={cn(pending && 'animate-pulse')} />
            </Button>
          </DropdownMenuTrigger>
        </PopoverAnchor>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{r.invoice_no} · {r.debtor_name}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {r.status === 'open' ? (<>
            <DropdownMenuItem aria-label={`Mark paid: ${r.invoice_no}`} onSelect={() => run('paid', 'marked paid')}><CircleCheck aria-hidden />Mark paid</DropdownMenuItem>
            <DropdownMenuItem aria-label={`Mark replied: ${r.invoice_no}`} onSelect={() => run('replied', 'marked replied')}><Reply aria-hidden />Mark replied</DropdownMenuItem>
            <DropdownMenuItem aria-label={`Mark promised: ${r.invoice_no}`} onSelect={() => { if (growth) setTimeout(() => setPromiseOpen(true), 0); else run('promised', 'marked promised'); }}>
              <CalendarClock aria-hidden />Mark promised{growth ? '…' : ''}</DropdownMenuItem>
          </>) : (
            <DropdownMenuItem aria-label={`Reopen: ${r.invoice_no}`} onSelect={() => run('open', 'reopened')}><RotateCcw aria-hidden />Reopen</DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <PopoverContent aria-label={`Promise date for ${r.invoice_no}`}>
        <form onSubmit={(e) => { e.preventDefault(); setPromiseOpen(false); run('promised', 'marked promised', date); }}>
          <p className="text-sm font-medium">Promise to pay</p>
          <p className="mt-1 text-xs text-muted-foreground">Reminders stop for {r.invoice_no}. Add the date {r.debtor_name} promised (optional).</p>
          <label htmlFor={`pd-${r.id}`} className="mt-3 block text-xs font-medium">Promised payment date for {r.invoice_no}</label>
          <input id={`pd-${r.id}`} type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1.5 h-9 w-full rounded-md border border-input bg-card px-3 text-sm [color-scheme:inherit] focus-visible:outline-2 focus-visible:outline-ring" />
          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setPromiseOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" aria-label={`Mark promised: ${r.invoice_no}`}>Mark promised</Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
