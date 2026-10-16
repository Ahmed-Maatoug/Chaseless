import { db, requireUser, requireWriter, today } from '@/lib/server';
import { isEnabled } from '@/lib/flags.mjs';
import { getOnboarding, loadSandbox, clearSandbox, setTone, setDomain, dnsRecords, dismissOnboarding } from '@/lib/onboarding.mjs';
import { TONES } from '@/lib/core.mjs';
import { notFound, redirect } from 'next/navigation';
import { Check, ArrowRight, FlaskConical, Globe, Upload, Wand2, CheckCheck, History } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import Link from 'next/link';
const ICONS: Record<string, any> = { domain: Globe, import: Upload, tone: Wand2, first_batch: CheckCheck, baseline: History };
// Minimal onboarding wizard (Engineer). Designer owns visual design.
async function act(fd: FormData) {
  'use server';
  if (!isEnabled('onboarding', db)) notFound();
  const u: any = await requireWriter(); const a = String(fd.get('a'));
  if (a === 'sandbox_load') loadSandbox(db, u.id, today() as any);
  if (a === 'sandbox_clear') clearSandbox(db, u.id);
  if (a === 'tone') setTone(db, u.id, String(fd.get('tone')));
  if (a === 'domain' && !setDomain(db, u.id, String(fd.get('domain')), fd.get('added') === 'on')) redirect('/onboarding?e=domain');
  if (a === 'dismiss') { dismissOnboarding(db, u.id); redirect('/dashboard'); }
  redirect('/onboarding');
}
const TITLES: Record<string, string> = { domain: 'Verify your sending domain', import: 'Import unpaid invoices', tone: 'Pick a tone', first_batch: 'Approve your first batch', baseline: 'Set your baseline (optional)' };
export default async function Page(props: any) {
  if (!isEnabled('onboarding', db)) notFound();
  const u: any = await requireUser(); const sp = await props.searchParams;
  const o: any = getOnboarding(db, u.id); const done = o.steps.filter((s: any) => s.done).length;
  const B = (a: string, label: string, variant: 'default' | 'outline' | 'ghost' = 'outline') => <form action={act} className="inline"><input type="hidden" name="a" value={a} /><Button size="sm" variant={variant}>{label}</Button></form>;
  const current = o.steps.find((x: any) => !x.done)?.id;
  const field = 'h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring';
  const lnk = buttonVariants({ size: 'sm' });
  return (<div className="mx-auto max-w-3xl" data-onboarding>
    <h1 className="text-2xl font-semibold tracking-tight">Get started</h1>
    <p className="mt-1 text-sm text-muted-foreground">{done} of {o.steps.length} steps done. You can leave this any time and come back from Help.</p>
    <div aria-hidden className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(done / o.steps.length) * 100}%` }} /></div>
    <section aria-labelledby="sb-h" className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-border bg-card/50 p-5">
      <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-accent text-link"><FlaskConical className="size-5" /></span>
      <div className="min-w-0 flex-1"><h2 id="sb-h" className="text-sm font-semibold">Try it with demo data</h2>
        {o.sandbox ? <p className="text-sm text-muted-foreground">Demo invoices are loaded (names start with &quot;Demo:&quot;).</p>
          : <p className="text-sm text-muted-foreground">Load 5 made-up invoices to see drafts, cards and the approval screen. Nothing is sent; they can be removed in one click.</p>}</div>
      {o.sandbox ? B('sandbox_clear', 'Remove demo data') : B('sandbox_load', 'Load demo data')}
    </section>
    <ol aria-label="Onboarding steps" className="relative mt-8 space-y-4">
      {o.steps.map((s: any, k: number) => { const I = ICONS[s.id] || Check; const cur = !s.done && current === s.id; return (
      <li key={s.id} data-step={s.id} aria-current={cur ? 'step' : undefined}
        className={`relative rounded-xl border bg-card p-5 sm:pl-16 ${cur ? 'border-ring/60 shadow-[0_0_0_1px_var(--ring)]' : 'border-border'}`}>
        <span aria-hidden className={`absolute left-5 top-5 hidden size-8 place-items-center rounded-full border text-xs font-semibold sm:grid ${s.done ? 'border-primary bg-primary text-primary-foreground' : cur ? 'border-ring text-foreground' : 'border-border text-muted-foreground'}`}>{s.done ? <Check className="size-4" /> : k + 1}</span>
        <h2 className="flex flex-wrap items-center gap-2 text-base font-semibold"><I aria-hidden className="size-4 text-muted-foreground sm:hidden" />{TITLES[s.id]} {s.done ? <Badge variant="success">(done)</Badge> : cur ? <Badge variant="info">Next</Badge> : null}</h2>
        <div className="mt-2 text-sm text-muted-foreground">
        {s.id === 'domain' && <>
          <p>Add these DNS records at your domain host. Chaseless can&apos;t check them yet (no email provider connected in this preview), so tick the box once you have added them.</p>
          <div role="region" tabIndex={0} aria-label="Sample CSV table (scrolls sideways)" className="relative mt-3 max-w-full overflow-x-auto rounded-lg border border-border"><table className="w-full text-xs"><thead className="bg-muted/50 text-left"><tr><th className="px-3 py-2 font-medium">Type</th><th className="px-3 py-2 font-medium">Host</th><th className="px-3 py-2 font-medium">Value</th></tr></thead>
            <tbody>{dnsRecords(u.sending_domain).map(r => <tr key={r.host} className="border-t border-border align-top"><td className="px-3 py-2 font-mono text-foreground">{r.type}</td><td className="px-3 py-2 font-mono text-foreground">{r.host}</td><td className="px-3 py-2"><code className="break-all font-mono text-foreground">{r.value}</code> <small className="block text-muted-foreground">{r.note}</small></td></tr>)}</tbody></table></div>
          <form action={act} className="mt-4 flex flex-wrap items-center gap-3"><input type="hidden" name="a" value="domain" />
            <label htmlFor="ob-domain" className="text-sm font-medium text-foreground">Sending domain</label> <input id="ob-domain" name="domain" defaultValue={u.sending_domain || ''} placeholder="yourbusiness.com" required className={field} />{' '}
            <label className="flex items-center gap-2 text-sm text-foreground"><input type="checkbox" name="added" defaultChecked={!!u.domain_records_added} className="size-4 accent-[var(--primary)]" /> I&apos;ve added these records</label> <Button size="sm">Save</Button></form>
          {sp.e === 'domain' && <p role="alert" className="mt-2 text-danger">Enter a domain like yourbusiness.com.</p>}</>}
        {s.id === 'import' && <p><Link className={lnk + ' mt-1'} href="/import">Import a CSV of unpaid invoices<ArrowRight aria-hidden /></Link></p>}
        {s.id === 'tone' && <form action={act}><input type="hidden" name="a" value="tone" />
          <fieldset className="flex flex-wrap gap-2"><legend className="mb-2 text-sm font-medium text-foreground">Reminder tone</legend>{TONES.map(t => <label key={t} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 capitalize text-foreground has-[:checked]:border-ring has-[:checked]:bg-accent"><input type="radio" name="tone" value={t} defaultChecked={(u.tone || 'neutral') === t} required className="accent-[var(--primary)]" /> {t}</label>)}</fieldset><Button size="sm" className="mt-3">Save tone</Button></form>}
        {s.id === 'first_batch' && <p><Link className={lnk + ' mt-1'} href="/approvals">Review and approve your first batch<ArrowRight aria-hidden /></Link> <span className="ml-2">(you tick &quot;still unpaid&quot; on each one).</span></p>}
        {s.id === 'baseline' && <p><Link className={buttonVariants({ size: 'sm', variant: 'outline', className: 'mt-1' })} href="/baseline">Add past due and paid dates</Link> <span className="ml-2">to compare days-to-pay later.</span></p>}
        </div>
      </li>); })}</ol>
    <div className="mt-6 text-center">{B('dismiss', 'Hide the guide', 'ghost')}</div>
  </div>);
}
