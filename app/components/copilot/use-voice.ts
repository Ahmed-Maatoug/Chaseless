'use client';
// Push-to-talk with ON-DEVICE recognition only (processLocally). If the browser can't guarantee local processing,
// supported=false and the UI must hide the mic. Typed commands always work. No cloud speech.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceState } from '@/lib/contracts';

type SR = any;
function getCtor(): SR | null {
  if (typeof window === 'undefined') return null;
  return (window as any).SpeechRecognition || null; // webkitSpeechRecognition is cloud-backed: deliberately not used
}
export async function localSpeechAvailable(lang = 'en-US'): Promise<boolean> {
  const C = getCtor();
  if (!C || !('processLocally' in C.prototype) || typeof C.available !== 'function') return false;
  try { return (await C.available({ langs: [lang], processLocally: true })) === 'available'; } catch { return false; }
}

/** Pure rule for keyboard push-to-talk: start only on the first Space/Enter keydown, never on auto-repeat or while listening. */
export function shouldStartOnKey(e: { key: string; repeat: boolean }, listening: boolean) {
  return (e.key === ' ' || e.key === 'Enter') && !e.repeat && !listening;
}

export function useVoice(onFinal?: (text: string) => void, lang = 'en-US'): VoiceState {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | undefined>();
  const rec = useRef<SR | null>(null);
  useEffect(() => { let on = true; localSpeechAvailable(lang).then((ok) => on && setSupported(ok)); return () => { on = false; }; }, [lang]);
  const start = useCallback(() => {
    const C = getCtor(); if (!C || !supported || rec.current) return; // already listening: ignore repeats
    const r = new C(); r.lang = lang; r.interimResults = true; r.continuous = false; r.processLocally = true;
    r.onresult = (e: any) => {
      let t = ''; let final = false;
      for (const res of e.results) { t += res[0].transcript; final = final || res.isFinal; }
      setTranscript(t); if (final && onFinal) onFinal(t);
    };
    r.onerror = (e: any) => setError(e.error || 'speech error');
    r.onend = () => { setListening(false); rec.current = null; };
    rec.current = r; setTranscript(''); setError(undefined); setListening(true); r.start();
  }, [supported, lang, onFinal]);
  const stop = useCallback(() => { rec.current?.stop(); }, []);
  /** Keyboard push-to-talk handlers: ignore auto-repeat keydown events. */
  const keyDown = useCallback((e: { key: string; repeat: boolean; preventDefault: () => void }) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (shouldStartOnKey(e, !!rec.current)) start(); }, [start]);
  const keyUp = useCallback((e: { key: string }) => { if (e.key === ' ' || e.key === 'Enter') stop(); }, [stop]);
  return { supported, listening, start, stop, transcript, error, keyDown, keyUp };
}

/** Speech output: OFF by default. Speaks only the name/amount-free summary; details need explicit confirmation. */
export function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}
