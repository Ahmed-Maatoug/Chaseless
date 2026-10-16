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
// PII masking: the single choke point before ANY provider call (gemini and groq share chat()).
// Free text (invoice/client notes, CSV fields, the question itself) can contain email addresses; strip them.
const EMAIL_RE = /[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*(?:@|\s*(?:\[at\]|\(at\))\s*)(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}/g;
export function maskEmails(text) { return typeof text === 'string' ? text.replace(EMAIL_RE, '[email removed]') : text; }
// Phone numbers: 8+ digits with optional +/00 prefix and separators. ISO dates, plain amounts (incl. 1,200.50) and invoice numbers (letters/hyphen-prefixed) are kept.
const PHONE_RE = /(?<![\w.\/(+-])(?:\+|00)?\s?\(?\d[\d\s().-]{6,}\d(?![\w\/-])/g; // consumes a leading '(' / '+' / country code
export function maskPhones(text) {
  if (typeof text !== 'string') return text;
  return text.replace(PHONE_RE, (m) => {
    const digits = m.replace(/\D/g, '');
    if (digits.length < 8) return m;                           // short numbers, amounts
    if (/^\d{4}-\d{2}-\d{2}$/.test(m.trim())) return m;        // ISO dates
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(m.trim()) || /^\d+\.\d{1,2}$/.test(m.trim())) return m; // amounts
    if (!/[\s().+-]/.test(m) && !m.startsWith('00') && digits.length < 10) return m; // bare ids like 20261001
    return '[phone removed]';
  });
}
export const maskPii = (t) => maskPhones(maskEmails(t));
export function maskMessages(messages) {
  return (messages || []).map((m) => {
    if (!m || typeof m !== 'object') return m;
    const out = { ...m };
    if (typeof out.content === 'string') out.content = maskPii(out.content);
    else if (Array.isArray(out.content)) out.content = out.content.map((c) => (c && typeof c.text === 'string' ? { ...c, text: maskPii(c.text) } : c));
    if (Array.isArray(out.tool_calls)) out.tool_calls = out.tool_calls.map((t) => (t?.function && typeof t.function.arguments === 'string' ? { ...t, function: { ...t.function, arguments: maskPii(t.function.arguments) } } : t));
    return out;
  });
}
export function makeProvider({ fetchImpl = globalThis.fetch } = {}) {
  const cfg = resolve();
  if (!cfg) return null;
  return {
    name: `${cfg.name}:${cfg.model}`, base: cfg.base, model: cfg.model,
    async chat(messages, tools) {
      const res = await fetchImpl(`${cfg.base}/chat/completions`, {
        method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.key}` },
        body: JSON.stringify({ model: cfg.model, messages: maskMessages(messages), tools, tool_choice: 'auto', temperature: 0.2, max_tokens: 400 }),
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
/** HARD GUARD: free-tier providers may use prompts to improve their products, so the LLM is only ever called for the
 * seeded demo account (email === DEMO_EMAIL, fake data) unless LLM_PAID_TIER=1. Real accounts always get rules, even if opted in. */
export function llmAccountAllowed(db, clientId) {
  if (process.env.LLM_PAID_TIER === '1') return true;
  const demo = String(process.env.DEMO_EMAIL || '').trim().toLowerCase();
  if (!demo) return false;
  try { return String(db.prepare('SELECT email FROM users WHERE id=?').get(clientId)?.email || '').toLowerCase() === demo; } catch { return false; }
}
export function copilotLlmAllowed(db, clientId) {
  if (process.env.COPILOT_LLM_ENABLED !== '1') return false;
  if (!llmAccountAllowed(db, clientId)) return false;
  try { return !!db.prepare('SELECT copilot_llm_opt_in FROM users WHERE id=?').get(clientId)?.copilot_llm_opt_in; } catch { return false; }
}
export function copilotProvider(db, clientId, opts = {}) { return copilotLlmAllowed(db, clientId) ? makeProvider(opts) : null; }
export function setCopilotLlmOptIn(db, clientId, on) { db.prepare('UPDATE users SET copilot_llm_opt_in=? WHERE id=?').run(on ? 1 : 0, clientId); }
