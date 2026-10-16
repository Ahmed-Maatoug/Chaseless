'use client';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
/** Wraps Engineer's existing per-client AI opt-in (POST /api/copilot/settings → users.copilot_llm_opt_in). Off by default. Disabled ("Needs a paid plan") unless the server allows AI for this account. */
export function AiAssistSwitch({ available, initial }: { available: boolean; initial: boolean }) {
  const [on, setOn] = useState(available && initial);
  const [pending, start] = useTransition();
  const toggle = () => start(async () => {
    const next = !on;
    const r = await fetch('/api/copilot/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ llmOptIn: next }) });
    if (r.ok) { setOn(next); toast.success(next ? 'AI assist turned on' : 'AI assist turned off'); } else toast.error('Could not update AI assist');
  });
  return (<div className="mt-4 flex items-center gap-3">
    <button type="button" role="switch" id="ai-draft-switch" aria-checked={on} aria-describedby={available ? 'ai-draft-desc' : 'ai-draft-desc ai-draft-soon'} disabled={!available || pending} onClick={toggle}
      className={cn('relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', on ? 'bg-primary' : 'bg-muted', available ? 'cursor-pointer' : 'cursor-not-allowed opacity-60')}>
      <span aria-hidden className={cn('size-4 rounded-full bg-background shadow transition-transform', on ? 'translate-x-4' : 'translate-x-0.5')} /></button>
    <label htmlFor="ai-draft-switch" className="text-sm font-medium">Use AI to answer questions in Chase</label>
    {!available && <span id="ai-draft-soon" className="ml-auto rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">Needs a paid plan</span>}
  </div>);
}
