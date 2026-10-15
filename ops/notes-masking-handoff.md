# Notes masking: handoff to Engineer

From Ops, 2026-10-15. This patch masks email addresses as `[email removed]` in every message sent to the LLM provider. It sits at the one choke point, `chat()` in `lib/llm.mjs`, which Gemini and Groq both go through. It covers notes, CSV fields, tool outputs and tool-call arguments.

With this patch, `npm test` unit suites ran 114 passing, 0 failing, and `tsc --noEmit` was clean. The 2 plan-cap failures in `unit.test.mjs` (starter=30, growth=150) come from the uncommitted PLAN_CAPS change in `lib/core.mjs` (10/50/unlimited). Those tests need updating; it is not this patch.

**TODO before shipping:** the legal docs now promise that phone numbers are removed too. Add a phone regex, e.g. `/(?<![\w.])\+?\d[\d\s().-]{7,}\d(?!\w)/g` → `[phone removed]`. Make sure it does not catch amounts, dates or invoice numbers, and add test cases for that.

Apply with `git apply` from `app/`:

```diff
diff --git a/app/lib/llm.mjs b/app/lib/llm.mjs
index f4f136d..9833d0e 100644
--- a/app/lib/llm.mjs
+++ b/app/lib/llm.mjs
@@ -22,6 +22,20 @@ function resolve() {
   return { name, key, base: p.base, model: process.env.LLM_MODEL || p.model };
 }
 export function llmConfigured() { try { return !!resolve(); } catch { return false; } }
+// PII masking: the single choke point before ANY provider call (gemini and groq share chat()).
+// Free text (invoice/client notes, CSV fields, the question itself) can contain email addresses; strip them.
+const EMAIL_RE = /[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*(?:@|\s*(?:\[at\]|\(at\))\s*)(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}/g;
+export function maskEmails(text) { return typeof text === 'string' ? text.replace(EMAIL_RE, '[email removed]') : text; }
+export function maskMessages(messages) {
+  return (messages || []).map((m) => {
+    if (!m || typeof m !== 'object') return m;
+    const out = { ...m };
+    if (typeof out.content === 'string') out.content = maskEmails(out.content);
+    else if (Array.isArray(out.content)) out.content = out.content.map((c) => (c && typeof c.text === 'string' ? { ...c, text: maskEmails(c.text) } : c));
+    if (Array.isArray(out.tool_calls)) out.tool_calls = out.tool_calls.map((t) => (t?.function && typeof t.function.arguments === 'string' ? { ...t, function: { ...t.function, arguments: maskEmails(t.function.arguments) } } : t));
+    return out;
+  });
+}
 export function makeProvider({ fetchImpl = globalThis.fetch } = {}) {
   const cfg = resolve();
   if (!cfg) return null;
@@ -30,7 +44,7 @@ export function makeProvider({ fetchImpl = globalThis.fetch } = {}) {
     async chat(messages, tools) {
       const res = await fetchImpl(`${cfg.base}/chat/completions`, {
         method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.key}` },
-        body: JSON.stringify({ model: cfg.model, messages, tools, tool_choice: 'auto', temperature: 0.2, max_tokens: 400 }),
+        body: JSON.stringify({ model: cfg.model, messages: maskMessages(messages), tools, tool_choice: 'auto', temperature: 0.2, max_tokens: 400 }),
         signal: AbortSignal.timeout(20000),
       });
       if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
diff --git a/app/scripts/copilot.test.mjs b/app/scripts/copilot.test.mjs
index 636e5bc..69d94e0 100644
--- a/app/scripts/copilot.test.mjs
+++ b/app/scripts/copilot.test.mjs
@@ -211,3 +211,18 @@ test('cards carry the real invoice number; model never sees internal ids', async
   assert.ok(r.cards[0].invoiceId > 0); // UI still gets ids for actions
   assert.match((await ask(s, 'who should I chase today')).reply, /Big Ltd, INV-1 \(/);
 });
+
+// ---------- PII masking at the provider choke point ----------
+test('llm: emails in notes are masked in the outgoing provider payload', async () => {
+  const saved = { ...process.env };
+  Object.assign(process.env, { LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'test-key' });
+  try {
+    let body; const p = L.makeProvider({ fetchImpl: async (url, init) => { body = init.body; return { ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }], usage: {} }) }; } });
+    const note = 'Call Jane, she said pay to jane.doe+ap@big-ltd.co.uk or J.Smith@Example.COM, alt bob (at) corp.example';
+    await p.chat([{ role: 'user', content: 'who owes?' }, { role: 'tool', tool_call_id: 't1', content: JSON.stringify([{ invoice_no: 'INV-1', notes: note }]) }], []);
+    assert.doesNotMatch(body, /jane\.doe|J\.Smith|bob \(at\)|@big-ltd|@Example/i);
+    assert.equal((body.match(/\[email removed\]/g) || []).length, 3);
+    assert.match(body, /INV-1/); assert.match(body, /Call Jane/);
+    assert.equal(L.maskEmails('no emails here, 5 @ 10 EUR'), 'no emails here, 5 @ 10 EUR');
+  } finally { for (const k of ['LLM_PROVIDER', 'GEMINI_API_KEY']) { if (k in saved) process.env[k] = saved[k]; else delete process.env[k]; } }
+});
```
