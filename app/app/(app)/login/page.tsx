import { withSeo } from '@/components/site/seo';
import { limited, sessionCookieOptions, db } from '@/lib/server';
import { checkPw, createSession } from '@/lib/core.mjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { tryDemo } from '@/lib/demo-login';
import { publicDemoLogin } from '@/lib/preview';
export const metadata = withSeo('/login', { title: 'Log in — Chaseless', description: 'Log in to Chaseless, or try the demo in one click.' });
async function login(fd: FormData) {
  'use server';
  if (await limited('login', String(fd.get('email') || ''))) redirect('/login?e=rate');
  const u: any = db.prepare('SELECT * FROM users WHERE email=?').get(String(fd.get('email') || '').toLowerCase().trim());
  if (!u || !checkPw(String(fd.get('password') || ''), u.pw_hash)) redirect('/login?e=1');
  (await cookies()).set('sid', createSession(db, u.id), await sessionCookieOptions());
  redirect('/dashboard');
}
export default async function Page(props: any) {
  const searchParams = await props.searchParams;
  return (<><h1>Log in</h1>{searchParams.e === 'rate' ? <p className="err">Too many attempts. Please wait 15 minutes and try again, or <a href="/forgot">reset your password</a>.</p> : searchParams.e && <p className="err">Wrong email or password.</p>}{searchParams.reset && <p className="ok">Password updated. Please log in.</p>}
    {publicDemoLogin() ? <form action={tryDemo} aria-label="Try the demo"><p>Just looking? Open the shared demo account with sample data. Nothing is sent, and the data resets regularly.</p><button>Try the demo</button></form> : null}
    {searchParams.e === 'demo' ? <p className="err">The demo account isn&apos;t available right now.</p> : null}
    <form action={login} style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
      <input aria-label="Email" name="email" type="email" placeholder="Email" required />
      <input aria-label="Password" name="password" type="password" placeholder="Password" required />
      <button>Log in</button></form>
    <p><a href="/forgot">Forgot password?</a></p></>);
}
