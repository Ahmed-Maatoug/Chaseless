import { NextResponse } from 'next/server';
import { db, currentUser, limited, sameOrigin } from '@/lib/server';
import { setCopilotLlmOptIn } from '@/lib/llm.mjs';
import { logEvent } from '@/lib/core.mjs';
import { isEnabled } from '@/lib/flags.mjs';
export const dynamic = 'force-dynamic';
// POST {llmOptIn: boolean} — the client's own opt-in for AI answers (invoice data goes to the configured LLM provider).
export async function POST(req: Request) {
  if (!isEnabled('copilot', db)) return NextResponse.json({ error: 'copilot disabled' }, { status: 404 });
  if (!(await sameOrigin())) return NextResponse.json({ error: 'cross-origin request refused' }, { status: 403 });
  const u: any = await currentUser();
  if (!u) return NextResponse.json({ error: 'sign in required' }, { status: 401 });
  if (await limited('write', `u:${u.id}`)) return NextResponse.json({ error: 'rate limited' }, { status: 429 });
  const b: any = await req.json().catch(() => ({}));
  setCopilotLlmOptIn(db, u.id, !!b.llmOptIn); logEvent(db, u.id, 'copilot_llm_opt_in', { on: !!b.llmOptIn });
  return NextResponse.json({ ok: true, llmOptIn: !!b.llmOptIn });
}
