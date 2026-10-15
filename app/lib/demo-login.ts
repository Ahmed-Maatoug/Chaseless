'use server';
import { limited, sessionCookieOptions, db } from '@/lib/server';
import { createSession } from '@/lib/core.mjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { publicDemoLogin } from '@/lib/preview';
/** One-click demo: signs in to the shared sample account. Only when DEMO_PUBLIC_LOGIN=1 on a demo deploy; rate-limited per IP. */
export async function tryDemo() {
  if (!publicDemoLogin()) redirect('/login');
  if (await limited('login', 'public-demo')) redirect('/login?e=rate');
  const email = String(process.env.DEMO_EMAIL || '').trim().toLowerCase();
  const u: any = db.prepare('SELECT id FROM users WHERE email=?').get(email);
  if (!u) redirect('/login?e=demo');
  (await cookies()).set('sid', createSession(db, u.id, { demo: true }), await sessionCookieOptions());
  redirect('/dashboard');
}
