import { NextResponse } from 'next/server';
import { db, currentUser, limited, sameOrigin } from '@/lib/server';
import { setCopilotLlmOptIn, llmAccountAllowed } from '@/lib/llm.mjs';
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
  // Turning AI on is refused when this account may not use the LLM (needs a paid plan / LLM_PAID_TIER=1). Turning it off is always allowed.
  if (b.llmOptIn && (process.env.COPILOT_LLM_ENABLED !== '1' || !llmAccountAllowed(db, u.id))) return NextResponse.json({ error: 'AI answers need a paid plan and are not available yet' }, { status: 403 });
  setCopilotLlmOptIn(db, u.id, !!b.llmOptIn); logEvent(db, u.id, 'copilot_llm_opt_in', { on: !!b.llmOptIn });
  return NextResponse.json({ ok: true, llmOptIn: !!b.llmOptIn });
}
