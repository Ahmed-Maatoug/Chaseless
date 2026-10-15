import { db, requireUser, requireWriter } from '@/lib/server';
import { deleteAccount } from '@/lib/core.mjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { demoMode } from '@/lib/demo.mjs';
async function del(fd: FormData) {
  'use server';
  const u: any = await requireWriter();
  if (demoMode()) redirect('/account?demo=1'); // shared demo account: never deletable
  if (String(fd.get('confirm') || '').trim().toLowerCase() !== u.email) redirect('/account?e=1');
  deleteAccount(db, u.id);
  (await cookies()).delete('sid');
  redirect('/?deleted=1');
}
export default async function Page(props: any) {
  const u: any = await requireUser(); const sp = await props.searchParams;
  return (<><h1>Account</h1><p>Signed in as {u.email} · Plan: {u.plan}</p>
    <h2>Delete account</h2>
    <p>This permanently deletes your account, invoices, reminders, outbox history, opt-outs and analytics events. It cannot be undone.</p>
    {sp.e && <p className="err">Type your email exactly to confirm.</p>}
    {demoMode() ? <p role="note" id="del-demo">Account deletion is turned off on this shared demo, so the demo stays usable for everyone. On your own account it deletes everything listed above.</p> : null}
    <form action={del} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
      <label htmlFor="confirm">Type your email to confirm</label><input id="confirm" name="confirm" placeholder={`Type ${u.email} to confirm`} required disabled={demoMode()} /><button disabled={demoMode()} aria-describedby={demoMode() ? 'del-demo' : undefined}>Delete my account and data</button></form></>);
}
