import { planAllows } from '@/lib/plans.mjs';
import { db, requireUser, today } from '@/lib/server';
import { isEnabled } from '@/lib/flags.mjs';
import { getTodayCards } from '@/lib/priorities.mjs';
import { logEvent } from '@/lib/core.mjs';
import { llmAccountAllowed } from '@/lib/llm.mjs';
import { notFound } from 'next/navigation';
import { CopilotPanel, TodayCardsLive } from '@/components/copilot/copilot-panel';
// Minimal page (Engineer). Designer owns visual design.
export default async function Page() {
  const u: any = await requireUser();
  const copilot = isEnabled('copilot', db) && planAllows(u, 'copilot'), pri = isEnabled('priorities', db) && planAllows(u, 'priorities');
  if (!copilot && !pri) return (<div className="legacy"><h1>Copilot</h1><p>The daily chase list is part of the Growth plan. AI assist will come with paid plans; it&apos;s off and unavailable today. <a href="/pricing">See plans</a>.</p></div>);
  if (copilot) logEvent(db, u.id, 'copilot_opened', {});
  const cards = pri ? getTodayCards(db, u.id, today() as any) : [];
  return (<div className="legacy">
    <h1>Copilot</h1>
    {pri && <section aria-labelledby="today-h"><h2 id="today-h">Here&apos;s who to nudge today</h2><TodayCardsLive initial={cards} /></section>}
    {copilot && <CopilotPanel voiceEnabled={isEnabled('voice', db)} llmAvailable={process.env.COPILOT_LLM_ENABLED === '1' && llmAccountAllowed(db, u.id)} llmOptIn={!!u.copilot_llm_opt_in} />}
  </div>);
}
