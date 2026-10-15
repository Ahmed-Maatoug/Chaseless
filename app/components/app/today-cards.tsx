'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCheck, CircleCheck, Pin, PinOff, EyeOff } from 'lucide-react';
import type { PriorityCard } from '@/lib/contracts';
import { markInvoice } from './actions';
import { cn } from '@/lib/utils';

const money = (c: string, n: number) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n); } catch { return `${c} ${n}`; } };

/** Engineer's getTodayCards, styled. Approve → existing /approvals page; Mark paid → existing markInvoice action; Pin/Exclude → existing /api/priorities. */
export function TodayCards({ initial, onNavigate }: { initial: PriorityCard[]; onNavigate?: (href: string) => void }) {
  const [cards, setCards] = useState(initial);
  const [pending, start] = useTransition();
  const reduce = useReducedMotion();
  const pref = (c: PriorityCard, p: 'pin' | 'exclude' | 'clear') => start(async () => {
    const r = await fetch('/api/priorities', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ invoiceId: c.invoiceId, pref: p }) });
    if (r.ok) { setCards((await r.json()).cards); toast.success(p === 'exclude' ? `${c.debtor} hidden from daily cards` : p === 'pin' ? `${c.debtor} pinned` : `${c.debtor} unpinned`); }
    else toast.error('Could not update preference');
  });
  const paid = (c: PriorityCard) => start(async () => {
    const fd = new FormData(); fd.set('id', String(c.invoiceId)); fd.set('status', 'paid');
    const r = await markInvoice(fd);
    if (r.ok === false) toast.error(r.why || 'Could not update invoice');
    else {
      let idx = -1; setCards(x => { idx = x.findIndex(y => y.invoiceId === c.invoiceId); return x.filter(y => y.invoiceId !== c.invoiceId); });
      toast.success(`${c.debtor} marked paid`, { description: 'Reminders for this invoice have stopped.', duration: 8000, action: { label: 'Undo', onClick: async () => {
        const u = new FormData(); u.set('id', String(c.invoiceId)); u.set('status', 'undo_paid');
        const r2 = await markInvoice(u);
        if (r2.ok === false) { toast.error(r2.why || 'Could not reopen invoice'); return; }
        setCards(x => { const n = x.filter(y => y.invoiceId !== c.invoiceId); n.splice(idx < 0 ? n.length : Math.min(idx, n.length), 0, c); return n; });
        toast(`${c.debtor} reopened`);
      } } });
    }
  });
  if (!cards.length) return <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">Nobody needs a nudge today.</p>;
  const btn = 'inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50 [&_svg]:size-3.5';
  return (
    <ol aria-label="Who to chase today" className="flex flex-col gap-2" aria-busy={pending}>
      <AnimatePresence initial={false}>
        {cards.map((c, i) => (
          <motion.li key={c.invoiceId} layout={!reduce} initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, height: 0 }} transition={{ delay: reduce ? 0 : i * 0.04, duration: 0.25 }}
            className={cn('rounded-lg border bg-card p-3.5', c.pinned ? 'border-ring/50' : 'border-border')}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-medium">{c.pinned && <Pin aria-label="Pinned" className="size-3.5 text-link" />}{c.debtor}</p>
                <p className="tabular text-xs text-muted-foreground">{money(c.currency, c.amount)} · {c.daysOverdue > 0 ? `${c.daysOverdue} days overdue` : c.daysOverdue === 0 ? 'due today' : `due in ${-c.daysOverdue}d`}</p>
              </div>
              <div className="text-right"><p className="tabular text-sm font-semibold">{Math.round(c.score)}</p><p className="text-[10px] uppercase tracking-wider text-muted-foreground">score</p></div>
            </div>
            <div aria-hidden className="mt-2 h-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-gradient-to-r from-indigo-400 to-rose-400" style={{ width: `${Math.min(100, Math.max(4, c.score))}%` }} /></div>
            {!!c.reasons.length && <details className="mt-2 text-xs"><summary className="cursor-pointer text-link">Why this score</summary><ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-muted-foreground">{c.reasons.map(r => <li key={r}>{r}</li>)}</ul></details>}
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Link href="/approvals" onClick={onNavigate ? (e) => { e.preventDefault(); onNavigate('/approvals'); } : undefined} aria-label={`Approve: ${c.debtor}`} className={cn(btn, 'border-transparent bg-primary text-primary-foreground no-underline hover:bg-primary hover:brightness-110')}><CheckCheck aria-hidden />Approve</Link>
              <button type="button" disabled={pending} onClick={() => paid(c)} aria-label={`Mark paid: ${c.debtor}`} className={btn}><CircleCheck aria-hidden />Mark paid</button>
              <button type="button" disabled={pending} onClick={() => pref(c, c.pinned ? 'clear' : 'pin')} aria-label={`${c.pinned ? 'Unpin' : 'Pin'}: ${c.debtor}`} className={btn}>{c.pinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}{c.pinned ? 'Unpin' : 'Pin'}</button>
              <button type="button" disabled={pending} onClick={() => pref(c, 'exclude')} aria-label={`Exclude: ${c.debtor}`} className={btn}><EyeOff aria-hidden />Exclude</button>
            </div>
          </motion.li>))}
      </AnimatePresence>
    </ol>
  );
}
