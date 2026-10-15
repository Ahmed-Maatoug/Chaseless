import { NextResponse } from 'next/server';
import { ownerTokenOk, sha } from '@/lib/aiquota.mjs';
// Owner bypass for the demo AI budget: /owner?token=... sets an httpOnly cookie holding sha256(token). Unknown tokens get a plain 404.
export async function GET(req: Request) {
  const url = new URL(req.url); const token = url.searchParams.get('token') || '';
  if (!ownerTokenOk(token)) return new NextResponse('Not found', { status: 404 });
  const res = NextResponse.redirect(new URL('/dashboard', url), 303);
  res.cookies.set('owner', sha(token), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 86400 });
  res.headers.set('cache-control', 'no-store'); res.headers.set('referrer-policy', 'no-referrer');
  return res;
}
