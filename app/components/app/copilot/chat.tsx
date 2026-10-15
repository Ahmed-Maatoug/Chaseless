'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUp, Mic, Square, ArrowRight, PlugZap } from 'lucide-react';
import { Orb, orbLabel, type OrbState } from './orb';
import { Typewriter } from './typewriter';
import { SafeMarkdown } from '@/components/copilot/safe-markdown';
import { cn } from '@/lib/utils';
import { useVoice, speak } from '@/components/copilot/use-voice';
import { useRouter } from 'next/navigation';
import { Volume2 } from 'lucide-react';
import { TodayCards } from '../today-cards';
import type { CopilotResponse, PriorityCard } from '@/lib/contracts';

type Action = { type: 'open_batch_for_review' | 'open_draft' | string; href: string };
type Msg = { role: 'user' | 'assistant' | 'system'; text: string; actions?: Action[]; cards?: PriorityCard[]; id: number };

const ACTION_LABEL: Record<string, string> = { open_batch_for_review: 'Review batch', open_draft: 'Open draft' };
const SUGGESTIONS = ['What should I chase today?', 'Who is most overdue?', 'Summarise this week'];

/** Visual shell for the copilot chat. Talks to POST /api/copilot; shows a clear "not connected" state until it exists. Never sends email. */
/** Visual shell over Engineer's POST /api/copilot and useVoice() (on-device speech only). No send capability. */
export function CopilotChat({ enabled, voiceEnabled, onNavigate: nav, className }: { enabled: boolean; voiceEnabled: boolean; onNavigate?: (href: string) => void; className?: string }) {
  const router = useRouter();
  const onNavigate = nav || ((h: string) => router.push(h));
  // Speech output mirrors Engineer's CopilotPanel: off by default; summary has no names/amounts; details only on request.
  const [speakOn, setSpeakOn] = useState(false);
  const [pendingDetails, setPendingDetails] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [state, setState] = useState<OrbState>('idle');
  const [offline, setOffline] = useState(!enabled);
  const voice = useVoice((t) => ask(t, 'voice'));
  const micOn = enabled && voiceEnabled && voice.supported;
  const id = useRef(0);
  const listRef = useRef<HTMLOListElement>(null);
  const push = (m: Omit<Msg, 'id'>) => setMsgs(x => [...x, { ...m, id: ++id.current }]);
  const scroll = () => requestAnimationFrame(() => listRef.current?.lastElementChild?.scrollIntoView({ block: 'end' }));

  async function ask(text: string, mode: 'typed' | 'voice' = 'typed') {
    const q = text.trim(); if (!q || state === 'thinking') return;
    push({ role: 'user', text: q }); setInput(''); scroll();
    if (!enabled) { setState('idle'); push({ role: 'system', text: 'Copilot not connected yet. Chat answers will appear here once it’s switched on; your priorities above are live.' }); scroll(); return; }
    setState('thinking');
    try {
      const res = await fetch('/api/copilot', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: q, mode }) });
      if (res.status === 404 || res.status === 501 || res.status === 503) throw Object.assign(new Error('offline'), { offline: true });
      const j: CopilotResponse & { error?: string } = await res.json().catch(() => ({} as any));
      if (!res.ok) { setState('idle'); push({ role: 'system', text: j.error || 'Copilot is unavailable right now. Try again in a moment.' }); scroll(); return; }
      if (speakOn && j.speech) { speak(j.speech.summary); setPendingDetails(j.speech.details); }
      setState('speaking'); push({ role: 'assistant', text: String(j.reply || ''), actions: Array.isArray(j.actions) ? j.actions : [], cards: j.cards });
    } catch (e: any) {
      setOffline(true); setState('idle');
      push({ role: 'system', text: e?.offline ? 'Copilot not connected yet. Chat answers will appear here once it ships; your priorities above are live.' : 'Copilot is unavailable right now. Try again in a moment.' });
    }
    scroll();
  }

  const startTalk = () => { voice.start(); setState('listening'); };
  const stopTalk = () => { voice.stop(); setState(x => x === 'listening' ? 'idle' : x); };
  const ptt = micOn ? (
    <button type="button" aria-pressed={voice.listening} aria-label={voice.listening ? 'Listening, release to send' : 'Hold to talk'}
      onPointerDown={startTalk} onPointerUp={stopTalk} onPointerLeave={() => voice.listening && stopTalk()}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startTalk(); } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stopTalk(); }}
      className={cn('grid size-9 cursor-pointer place-items-center rounded-full border transition-colors', voice.listening ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-500 dark:text-emerald-300' : 'border-border text-muted-foreground hover:text-foreground')}>
      {voice.listening ? <Square aria-hidden className="size-3.5" /> : <Mic aria-hidden className="size-4" />}
    </button>) : null;

  return (
    <div className={cn('flex min-h-0 flex-1 flex-col', className)}>
      <div className="flex items-center gap-3 px-5 pt-4 pb-2">
        <Orb state={state} size={40} />
        <div className="text-xs"><p className="font-medium text-foreground">Ask Chase</p><p className="text-muted-foreground" aria-hidden>{offline ? 'Not connected yet' : orbLabel(state)}</p></div>
        {enabled && <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground"><input type="checkbox" checked={speakOn} onChange={(e) => { setSpeakOn(e.target.checked); if (!e.target.checked) { window.speechSynthesis?.cancel(); setPendingDetails(null); } }} className="size-3.5 accent-[var(--primary)]" /><Volume2 aria-hidden className="size-3.5" />Speak replies aloud</label>}
        {offline && <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"><PlugZap aria-hidden className="size-3" />Not connected</span>}
      </div>
      <ol ref={listRef} aria-label="Conversation" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-3" aria-live="polite">
        {!msgs.length && <li className="flex flex-wrap gap-2">{SUGGESTIONS.map(s => <button key={s} type="button" onClick={() => ask(s)} className="cursor-pointer rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground">{s}</button>)}</li>}
        {msgs.map((m, i) => (
          <li key={m.id} className={cn('max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed', m.role === 'user' ? 'ml-auto rounded-br-md bg-primary text-primary-foreground' : m.role === 'system' ? 'border border-dashed border-border text-muted-foreground' : 'rounded-bl-md bg-muted text-foreground')}>
            {m.role === 'assistant' && i === msgs.length - 1 ? <Typewriter text={m.text} onDone={() => setState('idle')} /> : m.role === 'assistant' ? <div className="space-y-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-4 [&_strong]:font-semibold [&_code]:rounded [&_code]:bg-background/60 [&_code]:px-1"><SafeMarkdown text={m.text} /></div> : m.text}
            {!!m.cards?.length && <details className="mt-2 -mx-1 [&_summary::-webkit-details-marker]:hidden"><summary className="cursor-pointer list-none px-1 text-xs font-medium text-link">Show {m.cards.length} priority card{m.cards.length === 1 ? '' : 's'} ▾</summary><div className="mt-2"><TodayCards initial={m.cards} onNavigate={onNavigate} /></div></details>}
            {!!m.actions?.length && <div className="mt-2 flex flex-wrap gap-2">{m.actions.map(a => <Link key={a.href} href={a.href} onClick={(e) => { e.preventDefault(); onNavigate(a.href); }} className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-link no-underline">{ACTION_LABEL[a.type] || 'Open'}<ArrowRight aria-hidden className="size-3" /></Link>)}</div>}
          </li>))}
        {micOn && voice.listening && voice.transcript && <li className="ml-auto max-w-[88%] rounded-2xl border border-dashed border-border px-3.5 py-2 text-sm text-muted-foreground">{voice.transcript}…</li>}
        {state === 'thinking' && <li aria-hidden className="flex gap-1 px-2 text-muted-foreground"><span className="typing-dot">●</span><span className="typing-dot [animation-delay:.15s]">●</span><span className="typing-dot [animation-delay:.3s]">●</span></li>}
      </ol>
      {speakOn && pendingDetails && <div className="flex items-center gap-2 border-t border-border px-4 py-2 text-xs"><span className="text-muted-foreground">Details include names and amounts.</span>
        <button type="button" onClick={() => { speak(pendingDetails); setPendingDetails(null); }} className="ml-auto cursor-pointer rounded-md border border-border px-2 py-1 font-medium text-foreground hover:bg-muted">Read details aloud</button></div>}
      <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex items-center gap-2 border-t border-border p-3">
        {ptt}
        <label htmlFor="copilot-input" className="sr-only">Message Chase copilot</label>
        <input id="copilot-input" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about your invoices…" autoComplete="off"
          className="h-9 min-w-0 flex-1 rounded-full border border-input bg-card px-4 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring" />
        <button type="submit" aria-label="Send message to copilot" disabled={!input.trim() || state === 'thinking'} className="grid size-9 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"><ArrowUp aria-hidden className="size-4" /></button>
      </form>
    </div>
  );
}
