'use client';
// Minimal, accessible copilot panel (Engineer). Designer may restyle or replace; logic lives in /api/copilot + lib/copilot.mjs.
import { useCallback, useState } from 'react';
import type { CopilotResponse, PriorityCard } from '@/lib/contracts';
import { useVoice, speak } from './use-voice';

type Turn = { q: string; r?: CopilotResponse; err?: string };
export function CopilotPanel({ voiceEnabled = false }: { voiceEnabled?: boolean }) {
  const [msg, setMsg] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [speakOn, setSpeakOn] = useState(false);
  const [pendingDetails, setPendingDetails] = useState<string | null>(null);
  const ask = useCallback(async (text: string, mode: 'typed' | 'voice' = 'typed') => {
    if (!text.trim()) return;
    setBusy(true); setTurns((t) => [...t, { q: text }]);
    try {
      const res = await fetch('/api/copilot', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: text, mode }) });
      const j = await res.json();
      setTurns((t) => t.map((x, i) => (i === t.length - 1 ? (res.ok ? { ...x, r: j } : { ...x, err: j.error || 'Error' }) : x)));
      if (res.ok && speakOn && j.speech) { speak(j.speech.summary); setPendingDetails(j.speech.details); }
    } catch { setTurns((t) => t.map((x, i) => (i === t.length - 1 ? { ...x, err: 'Network error' } : x))); }
    setBusy(false); setMsg('');
  }, [speakOn]);
  const voice = useVoice((t) => ask(t, 'voice'));
  const showMic = voiceEnabled && voice.supported;
  return (
    <section aria-labelledby="copilot-h" data-copilot>
      <h2 id="copilot-h">Ask Chase</h2>
      <p><small>Answers come from your own invoices. Chase never sends anything: you approve every reminder.</small></p>
      <div role="log" aria-live="polite" aria-busy={busy} data-copilot-log>
        {turns.map((t, i) => (<div key={i} data-turn>
          <p><b>You:</b> {t.q}</p>
          {t.err && <p role="alert">{t.err}</p>}
          {t.r && <><p><b>Chase:</b> {t.r.reply}</p>
            {t.r.actions.map((a) => <p key={a.href}><a href={a.href}>{a.type === 'open_batch_for_review' ? 'Open batch for review' : 'Open draft'}</a></p>)}
            {t.r.cards && <PriorityCards cards={t.r.cards} />}</>}
        </div>))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(msg); }} data-copilot-form>
        <label htmlFor="copilot-input">Ask a question or type a command</label>
        <input id="copilot-input" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} placeholder="e.g. Who should I chase today?" autoComplete="off" />
        <button type="submit" disabled={busy}>Ask</button>
        {showMic && <button type="button" aria-pressed={voice.listening} onPointerDown={voice.start} onPointerUp={voice.stop} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') voice.start(); }} onKeyUp={voice.stop}>
          {voice.listening ? 'Listening… release to send' : 'Hold to talk'}</button>}
      </form>
      {showMic && voice.transcript && <p aria-live="polite"><small>Heard: {voice.transcript}</small></p>}
      <label><input type="checkbox" checked={speakOn} onChange={(e) => { setSpeakOn(e.target.checked); if (!e.target.checked) { window.speechSynthesis?.cancel(); setPendingDetails(null); } }} /> Speak replies aloud (off by default)</label>
      {speakOn && pendingDetails && <p><button type="button" onClick={() => { speak(pendingDetails); setPendingDetails(null); }}>Read details aloud (names and amounts)?</button></p>}
    </section>
  );
}

export function PriorityCards({ cards, onPref }: { cards: PriorityCard[]; onPref?: (invoiceId: number, pref: 'pin' | 'exclude' | 'clear') => void }) {
  if (!cards.length) return <p>Nobody needs a nudge today.</p>;
  return (<ol aria-label="Who to chase today" data-priority-cards>
    {cards.map((c) => (<li key={c.invoiceId} data-card>
      <b>{c.debtor}</b> · {c.currency} {c.amount.toFixed(2)} · {c.daysOverdue} days overdue · score {c.score}{c.pinned ? ' · pinned' : ''}
      <details><summary>Why this score</summary><ul>{c.reasons.map((r) => <li key={r}>{r}</li>)}</ul></details>
      {onPref && <span>
        <button type="button" onClick={() => onPref(c.invoiceId, c.pinned ? 'clear' : 'pin')} aria-label={`${c.pinned ? 'Unpin' : 'Pin'} ${c.debtor}`}>{c.pinned ? 'Unpin' : 'Pin'}</button>{' '}
        <button type="button" onClick={() => onPref(c.invoiceId, 'exclude')} aria-label={`Exclude ${c.debtor} from daily cards`}>Exclude</button></span>}
    </li>))}
  </ol>);
}

export function TodayCardsLive({ initial }: { initial: PriorityCard[] }) {
  const [cards, setCards] = useState(initial);
  const onPref = async (invoiceId: number, pref: 'pin' | 'exclude' | 'clear') => {
    const r = await fetch('/api/priorities', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ invoiceId, pref }) });
    if (r.ok) setCards((await r.json()).cards);
  };
  return <PriorityCards cards={cards} onPref={onPref} />;
}
