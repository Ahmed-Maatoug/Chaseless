import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { db } from '@/lib/server';
export const dynamic = 'force-dynamic';
// CSRF: only same-origin navigations may log out (Sec-Fetch-Site), so a third-party page can't force a logout.
async function handle(req: Request) {
  const h = await headers();
  const site = h.get('sec-fetch-site');
  const res = NextResponse.redirect(new URL('/', req.url), 303);
  if (site && !['same-origin', 'none'].includes(site)) return res;
  const t = (await cookies()).get('sid')?.value;
  if (t) db.prepare('DELETE FROM sessions WHERE token=?').run(t);
  res.cookies.delete('sid');
  return res;
}
export const GET = handle;
export const POST = handle;
