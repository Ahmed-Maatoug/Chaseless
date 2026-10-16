'use client';
// Minimal, accessible copilot panel (Engineer). Designer may restyle or replace; logic lives in /api/copilot + lib/copilot.mjs.
import { useCallback, useState } from 'react';
import type { CopilotAction, CopilotResponse, PriorityCard } from '@/lib/contracts';
import { useVoice, speak } from './use-voice';
import { SafeMarkdown } from './safe-markdown';

type Turn = { q: string; r?: CopilotResponse; err?: string };
export function CopilotPanel({ voiceEnabled = false, llmAvailable = false, llmOptIn = false }: { voiceEnabled?: boolean; llmAvailable?: boolean; llmOptIn?: boolean }) {
  const [optIn, setOptIn] = useState(llmOptIn);
  const toggleOptIn = async (on: boolean) => { const r = await fetch('/api/copilot/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ llmOptIn: on }) }); if (r.ok) setOptIn(on); };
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
      {!llmAvailable && <p data-ai-unavailable><label><input type="checkbox" checked={false} disabled aria-describedby="ai-unavail-desc" /> Use AI answers</label> <small id="ai-unavail-desc">AI assist will come with paid plans; it&apos;s off and unavailable today. Chase answers from built-in rules, and nothing leaves Chaseless.</small></p>}
      {llmAvailable && <label><input type="checkbox" checked={optIn} onChange={(e) => toggleOptIn(e.target.checked)} /> Use AI answers (sends your question and the relevant invoice data to our AI provider). Off: built-in answers only, nothing leaves Chaseless.</label>}
      <div role="log" aria-live="polite" aria-busy={busy} data-copilot-log>
        {turns.map((t, i) => (<div key={i} data-turn>
          <p><b>You:</b> {t.q}</p>
          {t.err && <p role="alert">{t.err}</p>}
          {t.r && <><div data-reply><b>Chase:</b> <SafeMarkdown text={t.r.reply} /></div>
            {t.r.actions.map((a, k) => a.type === 'confirm_draft' ? <ConfirmDraft key={k} action={a} /> : <p key={k}><a href={a.href}>{a.type === 'open_batch_for_review' ? 'Open batch for review' : 'Open draft'}</a></p>)}
            {t.r.cards && <PriorityCards cards={t.r.cards} />}</>}
        </div>))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(msg); }} data-copilot-form>
        <label htmlFor="copilot-input">Ask a question or type a command</label>
        <input id="copilot-input" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} placeholder="e.g. Who should I chase today?" autoComplete="off" />
        <button type="submit" disabled={busy}>Ask</button>
        {showMic && <button type="button" aria-pressed={voice.listening} onPointerDown={voice.start} onPointerUp={voice.stop} onKeyDown={voice.keyDown} onKeyUp={voice.keyUp}>
          {voice.listening ? 'Listening… release to send' : 'Hold to talk'}</button>}
      </form>
      {showMic && voice.transcript && <p aria-live="polite"><small>Heard: {voice.transcript}</small></p>}
      <label><input type="checkbox" checked={speakOn} onChange={(e) => { setSpeakOn(e.target.checked); if (!e.target.checked) { window.speechSynthesis?.cancel(); setPendingDetails(null); } }} /> Speak replies aloud (off by default)</label>
      {speakOn && pendingDetails && <p><button type="button" onClick={() => { speak(pendingDetails); setPendingDetails(null); }}>Read details aloud (names and amounts)?</button></p>}
    </section>
  );
}

/** Explicit confirm step for copilot drafts: preview, then "Save draft" (draft only; approval still required to send). */
function ConfirmDraft({ action }: { action: CopilotAction }) {
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle'); const [msg, setMsg] = useState(''); const [href, setHref] = useState('');
  const save = async () => {
    setState('saving');
    const r = await fetch(action.href, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ proposalId: action.proposalId }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setState('saved'); setHref(j.href); setMsg(j.mode === 'new_alongside_edited' ? 'Saved as a new draft (your edited draft was kept).' : 'Draft saved.'); }
    else { setState('error'); setMsg(j.why || j.error || 'Could not save'); }
  };
  return (<div data-confirm-draft>
    {action.preview && <details open><summary>Proposed draft (not saved)</summary><p><b>Subject:</b> {action.preview.subject}</p><pre>{action.preview.body}</pre></details>}
    {state === 'saved' ? <p role="status">{msg} <a href={href}>Open draft</a></p>
      : <p><button type="button" onClick={save} disabled={state === 'saving'}>Save draft</button>{' '}<small>Nothing is sent until you approve it.</small>{state === 'error' && <span role="alert"> {msg}</span>}</p>}
  </div>);
}

export function PriorityCards({ cards, onPref }: { cards: PriorityCard[]; onPref?: (invoiceId: number, pref: 'pin' | 'exclude' | 'clear') => void }) {
  if (!cards.length) return <p>Nobody needs a nudge today.</p>;
  return (<ol aria-label="Who to chase today" data-priority-cards>
    {cards.map((c) => (<li key={c.invoiceId} data-card>
      <b>{c.debtor}</b> · {c.invoiceNo} · {c.currency} {c.amount.toFixed(2)} · {c.daysOverdue} days overdue · score {c.score}{c.pinned ? ' · pinned' : ''}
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
