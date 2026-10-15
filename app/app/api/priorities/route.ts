import { planAllows } from '@/lib/plans.mjs';
import { NextResponse } from 'next/server';
import { db, currentUser, limited, sameOrigin, today } from '@/lib/server';
import { getTodayCards, setDebtorPref } from '@/lib/priorities.mjs';
import { isEnabled } from '@/lib/flags.mjs';
import { logEvent } from '@/lib/core.mjs';
export const dynamic = 'force-dynamic';
async function guard() {
  if (!isEnabled('priorities', db)) return { res: NextResponse.json({ error: 'priorities disabled' }, { status: 404 }) };
  const u: any = await currentUser();
  if (!u) return { res: NextResponse.json({ error: 'sign in required' }, { status: 401 }) };
  if (!planAllows(u, 'priorities')) return { res: NextResponse.json({ error: 'This is a Growth plan feature.' }, { status: 403 }) };
  return { u };
}
// GET -> PriorityCard[]
export async function GET() {
  const g = await guard(); if (g.res) return g.res;
  return NextResponse.json(getTodayCards(db, g.u.id, today() as any));
}
// POST {invoiceId, pref:'pin'|'exclude'|'clear'} -> pin/exclude that invoice's debtor. Also {invoiceId, action:'snooze'|'edit'} logs a card review.
export async function POST(req: Request) {
  const g = await guard(); if (g.res) return g.res;
  if (!(await sameOrigin())) return NextResponse.json({ error: 'cross-origin request refused' }, { status: 403 });
  if (await limited('write', `u:${g.u.id}`)) return NextResponse.json({ error: 'rate limited' }, { status: 429 });
  const b: any = await req.json().catch(() => ({}));
  const inv: any = db.prepare('SELECT * FROM invoices WHERE id=? AND user_id=?').get(Number(b.invoiceId), g.u.id);
  if (!inv) return NextResponse.json({ error: 'invoice not found' }, { status: 404 });
  if (b.pref) {
    if (!['pin', 'exclude', 'clear'].includes(b.pref)) return NextResponse.json({ error: 'bad pref' }, { status: 400 });
    setDebtorPref(db, g.u.id, inv.debtor_email, b.pref); logEvent(db, g.u.id, 'debtor_pref', { pref: b.pref });
  } else if (['snooze', 'edit'].includes(b.action)) logEvent(db, g.u.id, 'card_action', { action: b.action, invoice_id: inv.id });
  else return NextResponse.json({ error: 'pref or action required' }, { status: 400 });
  return NextResponse.json({ ok: true, cards: getTodayCards(db, g.u.id, today() as any) });
}
