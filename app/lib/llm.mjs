// LLM provider abstraction. All providers speak the OpenAI-compatible chat-completions + tools format.
// LLM_PROVIDER = openai (default) | gemini | groq | none. Keys come from env only; none are set in this repo.
//   openai: LLM_API_KEY or OPENAI_API_KEY, base https://api.openai.com/v1, model gpt-4o-mini
//   gemini: GEMINI_API_KEY (or LLM_API_KEY), base https://generativelanguage.googleapis.com/v1beta/openai, model gemini-flash-latest
//   groq:   GROQ_API_KEY (or LLM_API_KEY),   base https://api.groq.com/openai/v1, model llama-3.3-70b-versatile
// LLM_BASE_URL / LLM_MODEL override the preset. LLM_COST_PER_1K (USD) feeds llm_tokens events.
// Privacy mode (WebLLM) runs in the browser and never uses these server providers: see components/copilot/use-webllm.ts.
export const PRESETS = {
  openai: { keyEnv: ['LLM_API_KEY', 'OPENAI_API_KEY'], base: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  gemini: { keyEnv: ['GEMINI_API_KEY', 'LLM_API_KEY'], base: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-flash-latest' },
  groq: { keyEnv: ['GROQ_API_KEY', 'LLM_API_KEY'], base: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
};
export function providerName() { return String(process.env.LLM_PROVIDER || 'openai').toLowerCase(); }
function resolve() {
  const name = providerName();
  if (name === 'none') return null;
  const p = PRESETS[name];
  if (!p) throw new Error(`Unknown LLM_PROVIDER ${name} (use openai, gemini, groq or none)`);
  const key = p.keyEnv.map((k) => process.env[k]).find(Boolean);
  if (!key) return null;
  return { name, key, base: (process.env.LLM_BASE_URL || p.base).replace(/\/$/, ''), model: process.env.LLM_MODEL || p.model };
}
export function llmConfigured() { try { return !!resolve(); } catch { return false; } }
export function makeProvider({ fetchImpl = globalThis.fetch } = {}) {
  const cfg = resolve();
  if (!cfg) return null;
  return {
    name: `${cfg.name}:${cfg.model}`, base: cfg.base, model: cfg.model,
    async chat(messages, tools) {
      const res = await fetchImpl(`${cfg.base}/chat/completions`, {
        method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.key}` },
        body: JSON.stringify({ model: cfg.model, messages, tools, tool_choice: 'auto', temperature: 0.2, max_tokens: 400 }),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
      const j = await res.json();
      return { message: j.choices?.[0]?.message || {}, usage: j.usage || {} };
    },
  };
}
