import { limited, sessionCookieOptions, db } from '@/lib/server';
import { createUser, createSession, logEvent } from '@/lib/core.mjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isPreview } from '@/lib/preview';
async function signup(fd: FormData) {
  'use server';
  if (await limited('signup', '')) redirect('/signup?e=rate');
  if (isPreview()) redirect('/signup');
  const email = String(fd.get('email') || ''); const pw = String(fd.get('password') || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || pw.length < 8) redirect('/signup?e=1');
  let id: number;
  try { id = createUser(db, email, pw, String(fd.get('brand') || '')); } catch { redirect('/signup?e=2'); }
  logEvent(db, id!, 'onboarding_started', {});
  (await cookies()).set('sid', createSession(db, id!), await sessionCookieOptions());
  redirect('/dashboard');
}
export default async function Page(props: any) {
  const searchParams = await props.searchParams;
  if (isPreview()) return (<><h1>Sign-up is closed in this preview</h1><p>This is a test build with test data only. <a href="/login" className="underline underline-offset-4">Log in</a> with a preview account instead.</p></>);
  return (<><h1>Create account</h1>
    {searchParams.e === 'rate' && <p className="err">Too many sign-ups from here. Please try again later.</p>}
    {searchParams.e === '1' && <p className="err">Valid email and 8+ character password needed.</p>}
    {searchParams.e === '2' && <p className="err">That email is already registered.</p>}
    <form action={signup} style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
      <input aria-label="Business name (used to sign reminders)" name="brand" placeholder="Business name (used to sign reminders)" required />
      <input aria-label="Email" name="email" type="email" placeholder="Email" required />
      <input aria-label="Password (8+ chars)" name="password" type="password" placeholder="Password (8+ chars)" required />
      <button>Sign up</button></form></>);
}
