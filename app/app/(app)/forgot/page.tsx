import { limited, db, baseUrl } from '@/lib/server';
import { requestPasswordReset } from '@/lib/core.mjs';
import { redirect } from 'next/navigation';
async function send(fd: FormData) {
  'use server';
  if (await limited('reset', String(fd.get('email') || ''))) redirect('/forgot?e=rate');
  requestPasswordReset(db, String(fd.get('email') || ''), baseUrl);
  redirect('/forgot?sent=1');
}
export default async function Page(props: any) {
  const sp = await props.searchParams;
  return (<><h1>Reset your password</h1>
    {sp.e === 'rate' && <p className="err">Too many reset requests. Please try again later.</p>}
    {sp.sent ? <p className="ok">If that email has an account, a reset link was written to the fake outbox (<code>data/outbox.log</code>). No real email is sent.</p> :
      <form action={send} style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
        <label htmlFor="email">Email</label><input id="email" name="email" type="email" placeholder="Email" required /><button>Send reset link</button></form>}</>);
}
