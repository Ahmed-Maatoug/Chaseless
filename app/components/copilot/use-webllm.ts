'use client';
// Privacy mode: an ON-DEVICE model via WebLLM (npm @mlc-ai/web-llm, pinned 0.2.86), bundled by Next and LAZY-loaded
// as a separate same-origin chunk only when the user turns privacy mode on (flag 'webllm', off by default).
// Model weights + wasm are configured to load from OUR origin (/webllm/...), never from a CDN. They are not shipped yet,
// so privacy mode reports 'error' until the files are placed under public/webllm/ (see AI-PROVIDERS.md).
// The server provides only read-only tool DATA (POST /api/copilot {engine:'local'}); no LLM API is called.
import { useCallback, useRef, useState } from 'react';
export const WEBLLM_VERSION = '0.2.86';
export const WEBLLM_MODEL = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';
export const WEBLLM_BASE = '/webllm';
export function webllmAppConfig(origin: string) {
  return { useIndexedDBCache: true, model_list: [{
    model: `${origin}${WEBLLM_BASE}/models/${WEBLLM_MODEL}/`, model_id: WEBLLM_MODEL,
    model_lib: `${origin}${WEBLLM_BASE}/libs/${WEBLLM_MODEL}-webgpu.wasm`,
  }] };
}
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
      const mod: any = await import('@mlc-ai/web-llm'); // same-origin lazy chunk
      engine.current = await mod.CreateMLCEngine(WEBLLM_MODEL, { appConfig: webllmAppConfig(window.location.origin), initProgressCallback: (p: any) => setProgress(Math.round((p.progress || 0) * 100)) });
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
