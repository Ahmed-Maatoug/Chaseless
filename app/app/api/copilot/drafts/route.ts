import { NextResponse } from 'next/server';
import { db, currentUser, limited, sameOrigin } from '@/lib/server';
import { confirmDraftProposal } from '@/lib/copilot.mjs';
import { isEnabled } from '@/lib/flags.mjs';
export const dynamic = 'force-dynamic';
// POST {proposalId} — the user's explicit "Save draft" click. Saves a DRAFT only (never approves or sends).
export async function POST(req: Request) {
  if (!isEnabled('copilot', db)) return NextResponse.json({ error: 'copilot disabled' }, { status: 404 });
  if (!(await sameOrigin())) return NextResponse.json({ error: 'cross-origin request refused' }, { status: 403 });
  const u: any = await currentUser();
  if (!u) return NextResponse.json({ error: 'sign in required' }, { status: 401 });
  if (await limited('write', `u:${u.id}`)) return NextResponse.json({ error: 'rate limited' }, { status: 429 });
  const b: any = await req.json().catch(() => ({}));
  const r: any = confirmDraftProposal(db, u.id, b.proposalId);
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
