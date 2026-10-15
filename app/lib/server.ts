import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDb } from './db/index.mjs';
import { sessionUser } from './core.mjs';
import { headers } from 'next/headers';
import { rateLimit } from './ratelimit.mjs';

const g = globalThis as any;
export const db: any = g.__db || (g.__db = getDb());
export const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
export const today = () => process.env.TODAY || new Date().toISOString().slice(0, 10);

export async function currentUser(): Promise<any> {
  const t = (await cookies()).get('sid')?.value;
  return sessionUser(db, t);
}
export async function requireUser(): Promise<any> {
  const u = await currentUser();
  if (!u) redirect('/login');
  return u;
}

/** Rate-limit by client IP (x-forwarded-for / x-real-ip, else 'local') plus an optional extra key such as the email. */
export async function limited(action: 'login' | 'reset' | 'signup' | 'waitlist' | 'optout' | 'write' | 'copilot', extra = '') {
  const h = await headers();
  const ip = h.get('cf-connecting-ip') || (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'local';
  const a = rateLimit(action, `ip:${ip}`); const b = extra ? rateLimit(action, `k:${extra}`) : { ok: true };
  return !(a.ok && b.ok);
}

/** Session cookie: HttpOnly, SameSite=Lax, 7-day max age; Secure in production or when the request came over https. */
export async function sessionCookieOptions() {
  const h = await headers();
  const https = (h.get('x-forwarded-proto') || '').split(',')[0].trim() === 'https';
  return { httpOnly: true, sameSite: 'lax' as const, path: '/', maxAge: 7 * 86400, secure: process.env.NODE_ENV === 'production' || https };
}

/** For server actions that change data: requires a session and applies the per-user 'write' rate limit (120/min). */
export async function requireWriter(): Promise<any> {
  const u = await requireUser();
  if (await limited('write', `u:${u.id}`)) redirect('/dashboard?e=rate');
  return u;
}

/** CSRF for JSON route handlers: require a same-origin request (Origin host == Host / x-forwarded-host, or an ALLOWED_ORIGINS match). */
export async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get('origin');
  if (!origin) return h.get('sec-fetch-site') === 'same-origin';
  let oh = ''; try { oh = new URL(origin).host; } catch { return false; }
  const hosts = [h.get('x-forwarded-host'), h.get('host')].filter(Boolean) as string[];
  if (hosts.includes(oh)) return true;
  return (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
    .some(p => p.startsWith('*.') ? oh.endsWith(p.slice(1)) : oh === p);
}
