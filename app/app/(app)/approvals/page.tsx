import { db, requireUser, requireWriter, today } from '@/lib/server';
import { approveBatch, editDraft } from '@/lib/core.mjs';
import { redirect } from 'next/navigation';
import { CheckCheck, ShieldCheck, Inbox, Clock, CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
const money = (c: string, n: number) => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: c }).format(n); } catch { return `${c} ${n.toFixed(2)}`; } };
const stageName = (s: number) => s < 0 ? 'Heads-up' : s <= 3 ? 'Friendly reminder' : s <= 10 ? 'Follow-up' : 'Second follow-up';
async function approve(fd: FormData) {
  'use server';
  const u: any = await requireWriter();
  const ids = fd.getAll('rid').map(Number);
  for (const id of ids) { const b = fd.get(`body_${id}`); if (b !== null) editDraft(db, u.id, id, String(fd.get(`subj_${id}`) || ''), String(b)); }
  const items = ids.map(id => ({ reminderId: id, stillUnpaid: fd.get(`unpaid_${id}`) === 'on' }));
  const r = approveBatch(db, u.id, items, today(), { now: process.env.NOW || new Date().toISOString() });
  if ((r as any).paused) redirect(`/approvals?paused=${encodeURIComponent((r as any).pauseReason || '')}`);
  if (r.healthy === false) redirect(`/approvals?down=${encodeURIComponent(r.healthDetail || 'db')}`);
  redirect(`/approvals?sent=${r.sent.length}&held=${r.held.length}&rej=${r.rejected.length}`);
}
export default async function Page(props: any) {
  const searchParams = await props.searchParams;
  const u: any = await requireUser();
  const drafts = db.prepare(`SELECT r.*, i.invoice_no, i.debtor_name, i.debtor_email, i.amount, i.currency FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status='draft' ORDER BY r.id`).all(u.id);
  const queued = db.prepare(`SELECT r.id, r.note, i.invoice_no FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status='approved'`).all(u.id);
  return (<div className="max-w-4xl">
    <div className="mb-6"><h1 className="text-2xl font-semibold tracking-tight">Approve reminders</h1>
      <p className="mt-1 text-sm text-muted-foreground">Tick <b className="font-medium text-foreground">still unpaid</b> for every invoice you want chased. Unticked drafts stay as drafts. Nothing is sent without your approval.</p></div>
    {searchParams.paused && <Alert tone="danger">Sending is paused for your account ({searchParams.paused}). Approved reminders are queued; nothing was sent.</Alert>}
    {searchParams.down && <Alert tone="danger">Database health check failed ({searchParams.down}). The whole batch is held; nothing was sent.</Alert>}
    {searchParams.sent !== undefined && <Alert tone="success">Sent to fake outbox: {searchParams.sent} · Held (5-day rule etc.): {searchParams.held} · Not approved: {searchParams.rej}</Alert>}
    {!drafts.length ? (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
        <span aria-hidden className="mb-4 grid size-11 place-items-center rounded-full bg-muted"><Inbox className="size-5 text-muted-foreground" /></span>
        <p className="font-medium">No drafts awaiting approval</p>
        <p className="mt-1 text-sm text-muted-foreground">Generate them from the <Link href="/dashboard" className="text-link underline underline-offset-2">dashboard</Link>.</p>
      </div>) :
      <form action={approve} className="space-y-4">
        {drafts.map((d: any) => (<article key={d.id} aria-label={`Draft for ${d.invoice_no}`} className="overflow-hidden rounded-xl border border-border bg-card has-[input[type=checkbox]:checked]:border-ring/60 has-[input[type=checkbox]:checked]:shadow-[0_0_0_1px_var(--ring)]">
          <input type="hidden" name="rid" value={d.id} />
          <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/40 px-5 py-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm"><input type="checkbox" name={`unpaid_${d.id}`} className="size-4 accent-[var(--primary)]" /> <span><b className="font-medium">Still unpaid</b> — {d.invoice_no}, {d.debtor_name}</span></label>
            <span className="tabular ml-auto text-sm font-medium">{money(d.currency, d.amount)}</span>
            <Badge variant={d.stage >= 21 ? 'danger' : d.stage > 0 ? 'warning' : 'outline'}>{stageName(d.stage)} · {d.stage > 0 ? '+' : ''}{d.stage}d</Badge>
          </div>
          <div className="space-y-3 p-5">
            <p className="text-xs text-muted-foreground"><span className="inline-block w-14">To</span><span className="text-foreground">{d.debtor_email}</span></p>
            <div className="flex items-center gap-2"><span className="w-14 shrink-0 text-xs text-muted-foreground">Subject</span>
              <input aria-label={`Subject for ${d.invoice_no}`} name={`subj_${d.id}`} defaultValue={d.subject} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring" /></div>
            <textarea aria-label={`Email body for ${d.invoice_no}`} name={`body_${d.id}`} defaultValue={d.body} rows={9} className="w-full rounded-md border border-input bg-background p-3 font-mono text-[12.5px] leading-relaxed focus-visible:outline-2 focus-visible:outline-ring" />
          </div></article>))}
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-popover/90 p-3 pl-4 shadow-xl shadow-black/20 backdrop-blur">
          <ShieldCheck aria-hidden className="size-4 text-success" /><p className="text-xs text-muted-foreground">Send caps, business hours, stop rules and opt-outs are checked again at send time.</p>
          <Button className="ml-auto"><CheckCheck aria-hidden />Approve ticked reminders</Button>
        </div></form>}
    {!!queued.length && <section className="mt-8"><h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Clock aria-hidden className="size-4 text-muted-foreground" />Approved, waiting on send rules</h2>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card text-sm">{queued.map((q: any) => <li key={q.id} className="flex gap-3 px-4 py-2.5"><span className="font-mono text-xs text-muted-foreground">{q.invoice_no}</span><span className="text-muted-foreground">{q.note}</span></li>)}</ul></section>}
  </div>);
}
function Alert({ tone, children }: { tone: 'danger' | 'success'; children: React.ReactNode }) {
  return <p role="status" className={`mb-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${tone === 'danger' ? 'border-danger/30 bg-danger/10 text-danger' : 'border-success/30 bg-success/10 text-success'}`}>{tone === 'danger' ? <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> : <CheckCheck aria-hidden className="mt-0.5 size-4 shrink-0" />}<span>{children}</span></p>;
}
