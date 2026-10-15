// LLM provider abstraction (server side). OpenAI-compatible chat-completions + tools wire format.
// APPROVED provider: Gemini only. Groq exists only behind FLAG_GROQ=1 (off by default). No OpenAI path.
// LLM_PROVIDER = none (default) | gemini | groq.  Keys come from env only and are never logged.
//   gemini: GEMINI_API_KEY, host generativelanguage.googleapis.com, model gemini-2.5-flash
//   groq:   GROQ_API_KEY + FLAG_GROQ=1, host api.groq.com, model llama-3.3-70b-versatile
// LLM_MODEL overrides the model. (No base-URL override: hosts are fixed to the allow-list below.)
// The copilot additionally needs COPILOT_LLM_ENABLED=1 AND the client's opt-in (copilotProvider). See AI-PROVIDERS.md.
export const PRESETS = {
  gemini: { keyEnv: 'GEMINI_API_KEY', base: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.5-flash' },
  groq: { keyEnv: 'GROQ_API_KEY', base: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', flag: 'FLAG_GROQ' },
};
export const ALLOWED_HOSTS = Object.values(PRESETS).map((p) => new URL(p.base).host);
export function providerName() { return String(process.env.LLM_PROVIDER || 'none').toLowerCase(); }
function resolve() {
  const name = providerName();
  if (name === 'none') return null;
  const p = PRESETS[name];
  if (!p) throw new Error(`Unknown LLM_PROVIDER ${name} (use gemini, groq or none)`);
  if (p.flag && process.env[p.flag] !== '1') return null; // groq: off unless FLAG_GROQ=1
  const key = process.env[p.keyEnv];
  if (!key) return null;
  return { name, key, base: p.base, model: process.env.LLM_MODEL || p.model };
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

/** Copilot LLM gate: COPILOT_LLM_ENABLED=1 (server) AND the client's own opt-in AND a configured provider.
 * Otherwise null → rules only, and no invoice data leaves the server. */
export function copilotLlmAllowed(db, clientId) {
  if (process.env.COPILOT_LLM_ENABLED !== '1') return false;
  try { return !!db.prepare('SELECT copilot_llm_opt_in FROM users WHERE id=?').get(clientId)?.copilot_llm_opt_in; } catch { return false; }
}
export function copilotProvider(db, clientId, opts = {}) { return copilotLlmAllowed(db, clientId) ? makeProvider(opts) : null; }
export function setCopilotLlmOptIn(db, clientId, on) { db.prepare('UPDATE users SET copilot_llm_opt_in=? WHERE id=?').run(on ? 1 : 0, clientId); }
