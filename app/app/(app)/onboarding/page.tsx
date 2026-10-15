import { db, requireUser, requireWriter, today } from '@/lib/server';
import { isEnabled } from '@/lib/flags.mjs';
import { getOnboarding, loadSandbox, clearSandbox, setTone, setDomain, dnsRecords, dismissOnboarding } from '@/lib/onboarding.mjs';
import { TONES } from '@/lib/core.mjs';
import { notFound, redirect } from 'next/navigation';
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
  const B = (a: string, label: string) => <form action={act} style={{ display: 'inline' }}><input type="hidden" name="a" value={a} /><button>{label}</button></form>;
  return (<div className="legacy" data-onboarding>
    <h1>Get started</h1>
    <p>{done} of {o.steps.length} steps done. You can leave this any time and come back from Help.</p>
    <section aria-labelledby="sb-h"><h2 id="sb-h">Try it with demo data</h2>
      {o.sandbox ? <p>Demo invoices are loaded (names start with &quot;Demo:&quot;). {B('sandbox_clear', 'Remove demo data')}</p>
        : <p>Load 5 made-up invoices to see drafts, cards and the approval screen. Nothing is sent; they can be removed in one click. {B('sandbox_load', 'Load demo data')}</p>}
    </section>
    <ol aria-label="Onboarding steps">{o.steps.map((s: any) => (<li key={s.id} data-step={s.id} aria-current={!s.done && o.steps.find((x: any) => !x.done)?.id === s.id ? 'step' : undefined}>
      <h2>{TITLES[s.id]} {s.done ? <span>(done)</span> : null}</h2>
      {s.id === 'domain' && <>
        <p>Add these DNS records at your domain host. Chaseless can&apos;t check them yet (no email provider connected in this preview), so tick the box once you have added them.</p>
        <table><thead><tr><th>Type</th><th>Host</th><th>Value</th></tr></thead><tbody>{dnsRecords(u.sending_domain).map(r => <tr key={r.host}><td>{r.type}</td><td>{r.host}</td><td><code>{r.value}</code> <small>{r.note}</small></td></tr>)}</tbody></table>
        <form action={act}><input type="hidden" name="a" value="domain" />
          <label htmlFor="ob-domain">Sending domain</label> <input id="ob-domain" name="domain" defaultValue={u.sending_domain || ''} placeholder="yourbusiness.com" required />{' '}
          <label><input type="checkbox" name="added" defaultChecked={!!u.domain_records_added} /> I&apos;ve added these records</label> <button>Save</button></form>
        {sp.e === 'domain' && <p role="alert">Enter a domain like yourbusiness.com.</p>}</>}
      {s.id === 'import' && <p><a href="/import">Import a CSV of unpaid invoices</a></p>}
      {s.id === 'tone' && <form action={act}><input type="hidden" name="a" value="tone" />
        <fieldset><legend>Reminder tone</legend>{TONES.map(t => <label key={t} style={{ marginRight: 12 }}><input type="radio" name="tone" value={t} defaultChecked={(u.tone || 'neutral') === t} required /> {t}</label>)}</fieldset><button>Save tone</button></form>}
      {s.id === 'first_batch' && <p><a href="/approvals">Review and approve your first batch</a> (you tick &quot;still unpaid&quot; on each one).</p>}
      {s.id === 'baseline' && <p><a href="/baseline">Add past due and paid dates</a> to compare days-to-pay later.</p>}
    </li>))}</ol>
    <p>{B('dismiss', 'Hide the guide')}</p>
  </div>);
}
