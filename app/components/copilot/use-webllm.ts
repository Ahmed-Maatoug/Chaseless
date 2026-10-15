'use client';
// Privacy mode: an in-browser model via WebLLM, loaded LAZILY only when the user turns it on (flag 'webllm').
// The server provides only read-only tool DATA (POST /api/copilot {engine:'local'}); no invoice text goes to any LLM API.
// Note: the library and model weights download from public CDNs (esm.run, huggingface) on first use; nothing is installed in the app bundle.
import { useCallback, useRef, useState } from 'react';
export const WEBLLM_MODEL = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
export const WEBLLM_URL = 'https://esm.run/@mlc-ai/web-llm';
export function webGpuAvailable() { return typeof navigator !== 'undefined' && 'gpu' in navigator; }

export function useWebLLM() {
  const engine = useRef<any>(null);
  const [status, setStatus] = useState<'off' | 'loading' | 'ready' | 'unsupported' | 'error'>('off');
  const [progress, setProgress] = useState(0);
  const load = useCallback(async () => {
    if (!webGpuAvailable()) { setStatus('unsupported'); return; }
    if (engine.current) return;
    setStatus('loading');
    try {
      const mod: any = await import(/* webpackIgnore: true */ WEBLLM_URL);
      engine.current = await mod.CreateMLCEngine(WEBLLM_MODEL, { initProgressCallback: (p: any) => setProgress(Math.round((p.progress || 0) * 100)) });
      setStatus('ready');
    } catch { setStatus('error'); }
  }, []);
  /** Asks the server for tool data (no server LLM), then phrases the answer locally. Falls back to the server's rule reply. */
  const ask = useCallback(async (message: string) => {
    const res = await fetch('/api/copilot', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message, engine: 'local' }) });
    const j = await res.json();
    if (!res.ok || !engine.current) return j;
    try {
      const out = await engine.current.chat.completions.create({ messages: j.prompt, temperature: 0.2, max_tokens: 200 });
      return { ...j, reply: out.choices?.[0]?.message?.content || j.reply };
    } catch { return j; }
  }, []);
  return { status, progress, load, ask };
}
