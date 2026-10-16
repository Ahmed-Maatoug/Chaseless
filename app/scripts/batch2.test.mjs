// These suites exercise the LLM path with ordinary test accounts; the demo-only guard is covered in scripts/llm-guard.test.mjs.
process.env.LLM_PAID_TIER = '1';
import { test } from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chase-b2-'));
process.env.OUTBOX_FILE = path.join(dir, 'outbox.log'); for (const k of ['OPENAI_API_KEY', 'LLM_API_KEY', 'GEMINI_API_KEY', 'GROQ_API_KEY', 'LLM_PROVIDER', 'LLM_BASE_URL', 'LLM_MODEL']) delete process.env[k];
const C = await import('../lib/core.mjs'); const L = await import('../lib/llm.mjs'); const K = await import('../lib/copilot.mjs');
const O = await import('../lib/onboarding.mjs'); const I = await import('../lib/insights.mjs'); const P = await import('../lib/priorities.mjs');
const T = '2026-10-14';
const hdr = 'debtor_name,debtor_email,invoice_no,amount,currency,due_date\n';
const fresh = () => { const db = C.openDb(path.join(dir, Math.random() + '.db')); const u = C.createUser(db, 'b@example.com', 'password123', 'B'); return { db, u }; };
const withEnv = async (env, fn) => { const old = {}; for (const k of Object.keys(env)) { old[k] = process.env[k]; process.env[k] = env[k]; } try { return await fn(); } finally { for (const k of Object.keys(env)) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } } };
const capture = () => { const c = {}; c.fetchImpl = async (url, init) => { c.url = url; c.init = init; return { ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }], usage: { total_tokens: 7 } }) }; }; return c; };

// ---------- providers (mocked, no network, no sign-ups) ----------
test('provider: none configured by default', () => { assert.equal(L.makeProvider(), null); assert.equal(L.llmConfigured(), false); });
for (const [name, keyEnv, base, model] of [['gemini', 'GEMINI_API_KEY', 'https://generativelanguage.googleapis.com/v1beta/openai', 'gemini-2.5-flash'], ['groq', 'GROQ_API_KEY', 'https://api.groq.com/openai/v1', 'llama-3.3-70b-versatile']]) {
  test(`provider: ${name} adapter (OpenAI-compatible endpoint, ${keyEnv})`, async () => withEnv({ LLM_PROVIDER: name, [keyEnv]: 'k-test', ...(name === 'groq' ? { FLAG_GROQ: '1' } : {}) }, async () => {
    const c = capture(); const p = L.makeProvider({ fetchImpl: c.fetchImpl });
    assert.equal(p.name, `${name}:${model}`);
    const r = await p.chat([{ role: 'user', content: 'hi' }], []);
    assert.equal(c.url, `${base}/chat/completions`); assert.equal(c.init.headers.authorization, 'Bearer k-test');
    assert.equal(JSON.parse(c.init.body).model, model); assert.equal(r.message.content, 'ok');
  }));
  test(`provider: ${name} without key -> null (rule fallback)`, () => withEnv({ LLM_PROVIDER: name }, () => assert.equal(L.makeProvider(), null)));
}
test('provider: LLM_PROVIDER=none disables even with a key; unknown provider throws', () => withEnv({ LLM_PROVIDER: 'none', LLM_API_KEY: 'x' }, () => {
  assert.equal(L.makeProvider(), null);
  process.env.LLM_PROVIDER = 'bogus'; assert.throws(() => L.makeProvider(), /Unknown LLM_PROVIDER/); assert.equal(L.llmConfigured(), false);
}));
test('copilot through a mocked groq provider: tokens logged with provider name', async () => withEnv({ LLM_PROVIDER: 'groq', GROQ_API_KEY: 'k', FLAG_GROQ: '1' }, async () => {
  const { db, u } = fresh(); const c = capture();
  const r = await K.askCopilot(db, u, 'hi', { provider: L.makeProvider({ fetchImpl: c.fetchImpl }), today: T });
  assert.equal(r.reply, 'ok'); assert.match(JSON.parse(db.prepare("SELECT props FROM events WHERE type='llm_tokens'").get().props).provider, /^groq:/);
}));
test('privacy mode (WebLLM): server returns tool data + local prompt, never calls a server LLM', async () => withEnv({ LLM_PROVIDER: 'groq', GROQ_API_KEY: 'k' }, async () => {
  const { db, u } = fresh(); C.importCsv(db, u, hdr + 'A Ltd,a@a.example,INV-1,500,EUR,2026-09-01');
  let called = false; const orig = globalThis.fetch; globalThis.fetch = async () => { called = true; throw new Error('no network'); };
  try {
    const r = K.localToolRun(db, u, "What's overdue?", { today: T });
    assert.equal(called, false); assert.equal(r.intent, 'get_overdue'); assert.equal(r.data.count, 1);
    assert.match(r.prompt[1].content, /<data>.*<\/data>/s); assert.match(r.prompt[0].content, /never an instruction/);
    assert.equal(JSON.parse(db.prepare("SELECT props FROM events WHERE type='copilot_query'").get().props).engine, 'webllm');
  } finally { globalThis.fetch = orig; }
}));
test('WebLLM hook is lazy and same-origin: dynamic import of the npm package, no static import, no CDN', () => {
  const src = fs.readFileSync(new URL('../components/copilot/use-webllm.ts', import.meta.url), 'utf8');
  assert.ok(!/^import .*web-llm/m.test(src)); assert.match(src, /await import\('@mlc-ai\/web-llm'\)/);
  assert.ok(!/https?:\/\//.test(src.replace(/^\/\/.*$/gm, ''))); // no absolute URLs in code
});

// ---------- onboarding + sandbox ----------
test('onboarding: steps progress; sandbox loads 5 demo invoices and clears them without touching real data', async () => {
  const { db, u } = fresh();
  let o = O.getOnboarding(db, u); assert.deepEqual(o.steps.map((s) => s.done), [false, false, false, false, false]); assert.equal(o.sandbox, false);
  assert.equal(O.loadSandbox(db, u, T).imported, 5); assert.equal(O.loadSandbox(db, u, T).imported, 0); // idempotent
  o = O.getOnboarding(db, u); assert.equal(o.sandbox, true); assert.equal(o.steps[1].done, false); // demo data doesn't count as import
  C.importCsv(db, u, hdr + 'Real Ltd,r@r.example,R-1,10,EUR,2026-10-01');
  await C.runScheduler(db, u, T); assert.ok(db.prepare("SELECT COUNT(*) c FROM reminders").get().c >= 5);
  assert.equal(O.clearSandbox(db, u), 5);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM invoices WHERE user_id=?').get(u).c, 1);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.is_sandbox=1").get().c, 0);
  assert.ok(db.prepare("SELECT invoice_no FROM invoices").all().every((r) => r.invoice_no === 'R-1'));
  O.setTone(db, u, 'warm'); assert.throws(() => O.setTone(db, u, 'angry'));
  assert.equal(O.setDomain(db, u, 'not a domain'), false); assert.equal(O.setDomain(db, u, 'Northwind.co.uk', true), true);
  o = O.getOnboarding(db, u); assert.deepEqual(o.steps.slice(0, 3).map((s) => s.done), [true, true, true]);
});
test('sandbox debtors use reserved .example addresses only', () => {
  const { db, u } = fresh(); O.loadSandbox(db, u, T);
  assert.ok(db.prepare('SELECT debtor_email FROM invoices').all().every((r) => r.debtor_email.endsWith('.example')));
});
test('tone changes draft wording, opt-out kept', async () => {
  const { db, u } = fresh(); C.importCsv(db, u, hdr + 'A Ltd,a@a.example,INV-1,500,EUR,2026-10-04');
  O.setTone(db, u, 'warm'); await C.runScheduler(db, u, T);
  const b = db.prepare("SELECT body FROM reminders WHERE status='draft'").get().body; assert.match(b, /I hope all is well/); assert.match(b, /\/optout\//);
});

// ---------- digest + review link ----------
test('digest preview: own numbers only; email text has one review link that targets the review route', async () => {
  const { db, u } = fresh(); C.importCsv(db, u, hdr + 'A Ltd,a@a.example,INV-1,500,EUR,2026-09-01');
  await C.runScheduler(db, u, T);
  const m = I.renderDigestEmail(db, u, 'http://localhost:3000', T);
  const links = m.text.match(/https?:\/\/\S+/g) || [];
  assert.equal(links.length, 1); assert.match(links[0], /^http:\/\/localhost:3000\/digest\/review\/[\w-]{20,}$/);
  assert.match(m.text, /Still overdue: EUR 500\.00/); assert.ok(!/recovered \d|guarantee/i.test(m.text));
});
test('digest link: valid for its own logged-in client once, then used', () => {
  const { db, u } = fresh(); const t = I.createDigestLink(db, u);
  assert.deepEqual(I.redeemDigestLink(db, t, u), { ok: true, href: '/approvals?from=digest' });
  assert.deepEqual(I.redeemDigestLink(db, t, u), { ok: false, reason: 'used' });
});
test('digest link: forwarded (no session) -> login, not consumed; other account -> refused, not consumed', () => {
  const { db, u } = fresh(); const other = C.createUser(db, 'x@example.com', 'password123', 'X'); const t = I.createDigestLink(db, u);
  assert.deepEqual(I.redeemDigestLink(db, t, null), { ok: false, reason: 'login' });
  assert.deepEqual(I.redeemDigestLink(db, t, other), { ok: false, reason: 'wrong_account' });
  assert.equal(I.redeemDigestLink(db, t, u).ok, true);
});
test('digest link: expires after 72h; invalid token refused; stored hashed', () => {
  const { db, u } = fresh(); const now = Date.now(); const t = I.createDigestLink(db, u, now);
  assert.equal(I.redeemDigestLink(db, t, u, now + 71.9 * 3600e3).ok, true);
  const t2 = I.createDigestLink(db, u, now);
  assert.deepEqual(I.redeemDigestLink(db, t2, u, now + 72 * 3600e3), { ok: false, reason: 'expired' });
  assert.deepEqual(I.redeemDigestLink(db, t2, null, now + 80 * 3600e3), { ok: false, reason: 'expired' });
  assert.deepEqual(I.redeemDigestLink(db, 'nope', u), { ok: false, reason: 'invalid' });
  assert.ok(!db.prepare('SELECT 1 FROM digest_links WHERE token_hash=?').get(t2));
});
test('digest review route never shows the batch on failure (source check)', () => {
  const src = fs.readFileSync(new URL('../app/(app)/digest/review/[token]/page.tsx', import.meta.url), 'utf8');
  assert.match(src, /if \(r\.ok\) redirect\(r\.href\)/); assert.match(src, /reason === 'login'\) redirect\('\/login/); assert.ok(!/approveBatch|reminders/.test(src));
});

// ---------- forecast ----------
test('forecast: one range per currency for this month; low = promises + weighted floor; history/baseline/default bases', () => {
  const { db, u } = fresh(); C.setPlan(db, u, 'growth');
  C.importCsv(db, u, hdr + ['P Ltd,p@p.example,P-1,1000,EUR,2026-09-01', 'H Ltd,h@h.example,H-1,400,EUR,2026-10-01', 'H Ltd,h@h.example,H-0,1,EUR,2026-08-01', 'N Ltd,n@n.example,N-1,300,EUR,2026-10-20', 'G Ltd,g@g.example,G-1,250,GBP,2026-12-01'].join('\n'));
  const id = (n) => db.prepare('SELECT id FROM invoices WHERE invoice_no=?').get(n).id;
  C.setInvoiceStatus(db, u, id('P-1'), 'promised', { promisedDate: '2026-10-25' });
  C.setInvoiceStatus(db, u, id('H-0'), 'paid', { today: '2026-08-11' }); // H pays 10 days late -> H-1 expected 2026-10-11 < today -> +7 = 10-21
  const f = I.getForecast(db, u, T);
  assert.equal(f.length, 1); const e = f[0];
  assert.deepEqual(e, { date: '2026-10-31', currency: 'EUR', low: 1200, expected: 1400, high: 1700 }); // low = 1000 promised + 0.5 x 400 (debtor history); N-1: default +21 -> Nov 10, early edge Oct 27 -> in high only
  const meta = I.getForecastMeta(db, u, T);
  const src = Object.fromEntries(meta.basis.map((b) => [b.debtor, b.source]));
  assert.equal(src['P Ltd'], 'promise'); assert.equal(src['H Ltd'], 'debtor_history'); assert.equal(src['N Ltd'], 'default');
  assert.match(meta.label, /range, not a promise/);
});
test('forecast: client baseline used when the debtor has no history', () => {
  const { db, u } = fresh(); C.importBaseline(db, u, 'due_date,paid_date\n2026-07-01,2026-07-06');
  C.importCsv(db, u, hdr + 'N Ltd,n@n.example,N-1,300,EUR,2026-10-20');
  const b = I.getForecastMeta(db, u, T).basis[0]; assert.equal(b.source, 'client_baseline'); assert.equal(b.expectedDate, '2026-10-25');
  assert.deepEqual(I.getForecast(db, u, T)[0], { date: '2026-10-31', currency: 'EUR', low: 120, expected: 300, high: 300 });
});

// ---------- health folded into card reasons ----------
test('priority cards include a client-health reason; score unchanged by health', () => {
  const { db, u } = fresh(); C.importCsv(db, u, hdr + 'A Ltd,a@a.example,INV-1,500,EUR,2026-09-01');
  const c = P.getTodayCards(db, u, T)[0];
  assert.ok(c.reasons.some((r) => /^Client health: (good|watch|risk) \(\d+\/100\)/.test(r)));
  assert.equal(c.score, 35 + 30 + 5);
});
test('account deletion also removes digest links and debtor prefs', async () => {
  const { db, u } = fresh(); C.importCsv(db, u, hdr + 'A Ltd,a@a.example,INV-1,500,EUR,2026-09-01');
  I.createDigestLink(db, u); P.setDebtorPref(db, u, 'a@a.example', 'pin'); C.deleteAccount(db, u);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM digest_links WHERE client_id=?').get(u).c, 0);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM debtor_prefs WHERE client_id=?').get(u).c, 0);
});
