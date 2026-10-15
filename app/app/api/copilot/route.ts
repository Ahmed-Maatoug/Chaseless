import { planAllows } from '@/lib/plans.mjs';
import { NextResponse } from 'next/server';
import { db, currentUser, limited, sameOrigin, today } from '@/lib/server';
import { askCopilot, localToolRun } from '@/lib/copilot.mjs';
import { isEnabled } from '@/lib/flags.mjs';
import type { CopilotResponse } from '@/lib/contracts';
export const dynamic = 'force-dynamic';
// POST {message, mode?} -> CopilotResponse. Read-only + draft-only tools; no send capability exists.
export async function POST(req: Request) {
  if (!isEnabled('copilot', db)) return NextResponse.json({ error: 'copilot disabled' }, { status: 404 });
  if (!(await sameOrigin())) return NextResponse.json({ error: 'cross-origin request refused' }, { status: 403 });
  const u: any = await currentUser();
  if (!u) return NextResponse.json({ error: 'sign in required' }, { status: 401 });
  if (!planAllows(u, 'copilot')) return NextResponse.json({ error: 'This is a Growth plan feature.' }, { status: 403 });
  if (await limited('copilot', `u:${u.id}`)) return NextResponse.json({ error: 'Too many questions. Please wait a minute.' }, { status: 429 });
  let body: any = {}; try { body = await req.json(); } catch {}
  const message = typeof body.message === 'string' ? body.message.slice(0, 500) : '';
  if (!message.trim()) return NextResponse.json({ error: 'message required' }, { status: 400 });
  const mode = body.mode === 'voice' && isEnabled('voice', db) ? 'voice' : 'typed';
  if (body.engine === 'local') {
    if (!isEnabled('webllm', db)) return NextResponse.json({ error: 'privacy mode disabled' }, { status: 404 });
    return NextResponse.json(localToolRun(db, u.id, message, { today: today() as any, mode }));
  }
  const r = (await askCopilot(db, u.id, message, { today: today() as any, mode })) as unknown as CopilotResponse;
  if (r.cards && !isEnabled('priorities', db)) delete r.cards;
  return NextResponse.json(r);
}
