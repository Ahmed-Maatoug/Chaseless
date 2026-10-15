import { db } from '@/lib/server';
import { resetPassword } from '@/lib/core.mjs';
import { redirect } from 'next/navigation';
async function reset(fd: FormData) {
  'use server';
  const t = String(fd.get('t'));
  const r = resetPassword(db, t, String(fd.get('password') || ''));
  redirect(r.ok ? '/login?reset=1' : `/reset/${t}?e=${encodeURIComponent(r.why || 'error')}`);
}
export default async function Page(props: any) {
  const { token } = await props.params; const sp = await props.searchParams;
  return (<><h1>Choose a new password</h1>{sp.e && <p className="err">{sp.e}</p>}
    <form action={reset} style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
      <input type="hidden" name="t" value={token} />
      <label htmlFor="pw">New password</label><input id="pw" name="password" type="password" placeholder="New password (8+ chars)" required minLength={8} /><button>Save password</button></form></>);
}
