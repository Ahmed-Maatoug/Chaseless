// These suites exercise the LLM path with ordinary test accounts; the demo-only guard is covered in scripts/llm-guard.test.mjs.
process.env.LLM_PAID_TIER = '1';
import { test } from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const C = await import('../lib/core.mjs'); const D = await import('../lib/demo.mjs'); const I = await import('../lib/insights.mjs');
const file = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'demo-')), 'd.db');
const withEnvAsync = async (env, fn) => { const o = {}; for (const k in env) { o[k] = process.env[k]; process.env[k] = env[k]; } try { return await fn(); } finally { for (const k in o) o[k] === undefined ? delete process.env[k] : (process.env[k] = o[k]); } };
const withEnv = (env, fn) => { const o = {}; for (const k in env) { o[k] = process.env[k]; env[k] === undefined ? delete process.env[k] : (process.env[k] = env[k]); } try { return fn(); } finally { for (const k in o) o[k] === undefined ? delete process.env[k] : (process.env[k] = o[k]); } };
test('demo: login from env only, seeded invoices, no admin, opt-in from env', () => withEnv({ DEMO_EMAIL: 'demo@chaseless.example', DEMO_PASSWORD: 'long-demo-password-1', DEMO_COPILOT_OPT_IN: '1' }, () => {
  const db = D.openDemoDb({ file: file(), today: '2026-10-14' });
  const users = db.prepare('SELECT * FROM users').all();
  assert.equal(users.length, 1); assert.equal(users[0].email, 'demo@chaseless.example'); assert.equal(users[0].is_admin, 0); assert.equal(users[0].copilot_llm_opt_in, 1);
  assert.ok(C.checkPw('long-demo-password-1', users[0].pw_hash));
  assert.equal(db.prepare('SELECT COUNT(*) c FROM invoices').get().c, 9);
  assert.equal(db.prepare("SELECT due_date FROM invoices WHERE invoice_no='INV-2005'").get().due_date, '2026-09-04');
}));
test('demo: resets on every cold start (fresh DB)', () => withEnv({ DEMO_EMAIL: 'd@x.example', DEMO_PASSWORD: 'long-demo-password-1' }, () => {
  const f = file(); const db = D.openDemoDb({ file: f }); db.prepare("UPDATE invoices SET status='paid'").run(); db.close();
  const db2 = D.openDemoDb({ file: f }); assert.equal(db2.prepare("SELECT COUNT(*) c FROM invoices WHERE status='paid'").get().c, 3);
}));
test('demo: no env login -> no users created (never a default password)', () => withEnv({ DEMO_EMAIL: undefined, DEMO_PASSWORD: undefined }, () => {
  assert.equal(D.openDemoDb({ file: file() }).prepare('SELECT COUNT(*) c FROM users').get().c, 0);
  withEnv({ DEMO_EMAIL: 'a@x.example', DEMO_PASSWORD: 'short' }, () => assert.equal(D.openDemoDb({ file: file() }).prepare('SELECT COUNT(*) c FROM users').get().c, 0));
}));
test('demo mode toggles on VERCEL=1 or DEMO_RESET=1; sender is a no-op there', () => {
  withEnv({ VERCEL: '1', DEMO_RESET: undefined }, () => { assert.equal(D.demoMode(), true); const db = C.openDb(file()); assert.equal(C.dispatchAllHeld(db).disabled, true); });
  withEnv({ VERCEL: undefined, DEMO_RESET: undefined }, () => assert.equal(D.demoMode(), false));
});
test('DEMO_COPILOT_OPT_IN opts in only the seeded demo account; sign-ups stay opted out', () => withEnv({ DEMO_EMAIL: 'demo@x.example', DEMO_PASSWORD: 'long-demo-password-1', DEMO_COPILOT_OPT_IN: '1' }, () => {
  const db = D.openDemoDb({ file: file() });
  const other = C.createUser(db, 'real@client.example', 'another-password-1');
  assert.equal(db.prepare('SELECT copilot_llm_opt_in o FROM users WHERE id=?').get(other).o, 0);
  assert.equal(db.prepare("SELECT copilot_llm_opt_in o FROM users WHERE email='demo@x.example'").get().o, 1);
}));
test('undo Mark paid restores the PREVIOUS status and promise date, not always open', () => {
  const db = C.openDb(file()); const u = C.createUser(db, 'u@x.example', 'password-123456'); db.prepare("UPDATE users SET plan='growth' WHERE id=?").run(u);
  C.importCsv(db, u, 'debtor_name,debtor_email,invoice_no,amount,currency,due_date\nA,a@a.example,I1,10,USD,2026-09-01\nB,b@b.example,I2,10,USD,2026-09-01');
  const [i1, i2] = db.prepare('SELECT id FROM invoices ORDER BY id').all().map((r) => r.id);
  C.setInvoiceStatus(db, u, i1, 'promised', { promisedDate: '2026-11-01' }); C.setInvoiceStatus(db, u, i1, 'paid');
  assert.equal(C.setInvoiceStatus(db, u, i1, 'undo_paid').ok, true);
  const r = db.prepare('SELECT status, promised_date, paid_date FROM invoices WHERE id=?').get(i1);
  assert.deepEqual([r.status, r.promised_date, r.paid_date], ['promised', '2026-11-01', null]);
  C.setInvoiceStatus(db, u, i2, 'replied'); C.setInvoiceStatus(db, u, i2, 'paid'); C.undoPaid(db, u, i2);
  assert.equal(db.prepare('SELECT status FROM invoices WHERE id=?').get(i2).status, 'replied');
  assert.equal(C.undoPaid(db, u, i2).ok, false); // nothing to undo twice
});
test('signed sessions (SESSION_SECRET) work across separate demo DBs, reject tampering and expiry', () => withEnv({ SESSION_SECRET: 'x'.repeat(32), DEMO_EMAIL: 'demo@x.example', DEMO_PASSWORD: 'long-demo-password-1' }, () => {
  const a = D.openDemoDb({ file: file() }); const b = D.openDemoDb({ file: file() });
  const t = C.createSession(a, a.prepare('SELECT id FROM users').get().id);
  assert.equal(C.sessionUser(b, t).email, 'demo@x.example');
  assert.equal(C.sessionUser(b, t.slice(0, -2) + 'AA'), null);
  assert.equal(C.sessionUser(b, t, Date.now() + 8 * 86400e3), null);
}));
test('revertInvoiceStatus restores status, promised_date and the reminder drafts the change skipped', () => {
  const db = C.openDb(file()); const u = C.createUser(db, 'r@x.example', 'password-123456'); db.prepare("UPDATE users SET plan='growth' WHERE id=?").run(u);
  C.importCsv(db, u, 'debtor_name,debtor_email,invoice_no,amount,currency,due_date\nA,a@a.example,I1,10,USD,2026-09-01');
  const id = db.prepare('SELECT id FROM invoices').get().id;
  const ins = db.prepare(`INSERT INTO reminders(invoice_id,stage,scheduled_date,status,subject,body) VALUES(?,?,?,?,'s','b')`);
  ins.run(id, 21, '2026-09-22', 'draft'); ins.run(id, 35, '2026-10-06', 'approved'); ins.run(id, 3, '2026-09-04', 'sent');
  C.setInvoiceStatus(db, u, id, 'promised', { promisedDate: '2026-11-01' });
  assert.equal(db.prepare("SELECT COUNT(*) c FROM reminders WHERE status='skipped'").get().c, 2);
  C.setInvoiceStatus(db, u, id, 'paid');
  assert.equal(C.revertInvoiceStatus(db, u, id).status, 'promised'); // back to promised, drafts stay skipped (promise stops them)
  let inv = db.prepare('SELECT * FROM invoices WHERE id=?').get(id);
  assert.deepEqual([inv.status, inv.promised_date, inv.paid_date], ['promised', '2026-11-01', null]);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM reminders WHERE status='skipped'").get().c, 2);
  assert.equal(C.revertInvoiceStatus(db, u, id).ok, false); // single step only
  // open -> paid -> revert restores the drafts with their own previous status; sent stays sent
  C.setInvoiceStatus(db, u, id, 'open'); db.prepare("UPDATE reminders SET status=CASE stage WHEN 21 THEN 'draft' WHEN 35 THEN 'approved' ELSE status END, note=NULL").run();
  C.setInvoiceStatus(db, u, id, 'paid'); C.revertInvoiceStatus(db, u, id);
  assert.deepEqual(db.prepare('SELECT stage, status FROM reminders ORDER BY stage').all().map((r) => `${r.stage}:${r.status}`), ['3:sent', '21:draft', '35:approved']);
  assert.equal(db.prepare('SELECT status FROM invoices WHERE id=?').get(id).status, 'open');
  assert.equal(C.revertInvoiceStatus(db, u + 99, id), false); // other client's invoice: not found
});
test('rich demo seed: every state, wins + streak, low-health client, one pending draft, 2+ currencies, example.com only', () => withEnv({ DEMO_EMAIL: 'demo@example.com', DEMO_PASSWORD: 'long-demo-password-1' }, () => {
  const db = D.openDemoDb({ file: file(), today: '2026-10-15' }); const id = db.prepare('SELECT id FROM users').get().id;
  const st = new Set(db.prepare('SELECT status FROM invoices').all().map((r) => r.status));
  for (const s of ['open', 'promised', 'replied', 'paid']) assert.ok(st.has(s), s);
  assert.ok(db.prepare("SELECT 1 FROM invoices WHERE status='open' AND due_date < '2026-10-15'").get());
  assert.ok(db.prepare("SELECT 1 FROM invoices WHERE status='promised' AND promised_date >= '2026-10-15'").get());
  assert.ok(db.prepare("SELECT COUNT(*) c FROM invoices WHERE status='paid'").get().c >= 2);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM reminders WHERE status='draft'").get().c, 1);
  assert.ok(db.prepare('SELECT COUNT(DISTINCT currency) c FROM invoices').get().c >= 2);
  assert.ok(db.prepare('SELECT debtor_email e FROM invoices').all().every((r) => /@example\.com$/.test(r.e)));
  assert.ok(I.getWins(db, id).length >= 3); assert.ok(I.getStreak(db, id, '2026-10-15').days >= 2);
  assert.equal(I.getClientHealth(db, id, '2026-10-15')[0].band, 'risk');
}));
test('phones masked in the provider payload; amounts, dates and invoice numbers kept', async () => {
  const L = await import('../lib/llm.mjs');
  const saved = { ...process.env }; Object.assign(process.env, { LLM_PROVIDER: 'gemini', GEMINI_API_KEY: 'test-key' });
  try {
    let body; const p = L.makeProvider({ fetchImpl: async (u, init) => { body = init.body; return { ok: true, json: async () => ({ choices: [{ message: { content: 'ok' } }], usage: {} }) }; } });
    const note = 'Call +44 20 7946 0958 or 0044 (0)20 7946 0959 or (555) 123-4567 or 06 12 34 56 78. Owes 1,200.50 GBP and 12345678.00 EUR on INV-20261001, due 2026-10-01, ref PO-88812345.';
    await p.chat([{ role: 'tool', tool_call_id: 't', content: JSON.stringify([{ invoice_no: 'INV-20261001', notes: note }]) }], []);
    assert.doesNotMatch(body, /7946|123-4567|12 34 56/); assert.equal((body.match(/\[phone removed\]/g) || []).length, 4);
    for (const keep of ['1,200.50', '12345678.00', 'INV-20261001', '2026-10-01', 'PO-88812345']) assert.ok(body.includes(keep), keep);
  } finally { for (const k of ['LLM_PROVIDER', 'GEMINI_API_KEY']) { if (k in saved) process.env[k] = saved[k]; else delete process.env[k]; } }
});
test('plan gating: Growth features need the Growth plan; demo account is Growth', async () => {
  const P = await import('../lib/plans.mjs');
  for (const f of ['priorities', 'health', 'forecast', 'digest', 'copilot', 'voice']) { assert.equal(P.planAllows({ plan: 'starter' }, f), false, f); assert.equal(P.planAllows({ plan: 'growth' }, f), true); }
  assert.equal(P.planAllows({ plan: 'pilot' }, 'onboarding'), true);
  assert.deepEqual([C.PLAN_CAPS.pilot, C.PLAN_CAPS.starter, C.PLAN_CAPS.growth], [10, 50, Infinity]);
  withEnv({ DEMO_EMAIL: 'demo@example.com', DEMO_PASSWORD: 'long-demo-password-1' }, () => assert.equal(D.openDemoDb({ file: file() }).prepare('SELECT plan FROM users').get().plan, 'growth'));
});
test('shared demo account is read-only-safe: no reset, no delete, never admin; demo session marked', () => withEnv({ SESSION_SECRET: 'y'.repeat(32), DEMO_RESET: '1', DEMO_EMAIL: 'demo@example.com', DEMO_PASSWORD: 'long-demo-password-1' }, () => {
  const db = D.openDemoDb({ file: file() }); const id = db.prepare('SELECT id FROM users').get().id;
  db.prepare('UPDATE users SET is_admin=1 WHERE id=?').run(id);
  assert.equal(C.requestPasswordReset(db, 'demo@example.com', 'http://x'), null);
  assert.equal(C.deleteAccount(db, id).ok, false); assert.ok(db.prepare('SELECT 1 FROM users WHERE id=?').get(id));
  const s = C.sessionUser(db, C.createSession(db, id, { demo: true }));
  assert.equal(s.demo_session, 1); assert.equal(s.is_admin, 0);
  const other = C.createUser(db, 'real@client.example', 'another-password-1');
  assert.ok(!C.sessionUser(db, C.createSession(db, other)).demo_session);
  assert.ok(C.requestPasswordReset(db, 'real@client.example', 'http://x'));
}));
test('phone masking consumes the leading ( and +country code (N6)', async () => {
  const L = await import('../lib/llm.mjs');
  for (const [inp, out] of [['call (555) 123-4567 today', 'call [phone removed] today'], ['+44 20 7946 0958', '[phone removed]'], ['tel +1 (212) 555-0100.', 'tel [phone removed].'], ['(415) 555-0132', '[phone removed]']])
    assert.equal(L.maskPhones(inp), out);
  for (const keep of ['1,200.50 GBP', 'due 2026-10-01', 'INV-20261001', '(net 30)', 'amount 12345678.00']) assert.equal(L.maskPhones(keep), keep);
});
test('demo AI budget: 3 per session/day, 3 per IP/day, global budget, owner bypass, 4th call falls back politely', async () => withEnvAsync({ SESSION_SECRET: 'z'.repeat(32), OWNER_COPILOT_TOKEN: 'owner-test-token-123' }, async () => {
  const Q = await import('../lib/aiquota.mjs'); const CP = await import('../lib/copilot.mjs'); Q._resetForTests();
  const now = Date.parse('2026-10-16T09:00:00Z'); let cookie;
  for (let i = 0; i < 3; i++) { const r = Q.takeQuota({ isDemo: true, counterCookie: cookie, ip: '1.1.1.1', now }); assert.equal(r.allow, true); cookie = r.cookie; }
  assert.deepEqual(Q.takeQuota({ isDemo: true, counterCookie: cookie, ip: '9.9.9.9', now }).reason, 'session');      // 4th in session
  assert.equal(Q.takeQuota({ isDemo: true, counterCookie: undefined, ip: '1.1.1.1', now }).reason, 'ip');           // new session, same IP
  assert.equal(Q.readCounter(cookie.replace(/\.3\./, '.0.'), now), 0); assert.equal(Q.readCounter(cookie, now), 3);
  assert.equal(Q.readCounter(cookie, now + 86400e3), 0);                                                             // next day resets
  for (let i = 0; i < 20; i++) Q.takeQuota({ isDemo: true, ip: `10.0.0.${i}`, now });
  assert.equal(Q.takeQuota({ isDemo: true, ip: '3.3.3.3', now }).reason, 'global');
  assert.equal(Q.takeQuota({ isDemo: true, owner: true, ip: '3.3.3.3', now }).allow, true);
  assert.equal(Q.takeQuota({ isDemo: false, ip: '3.3.3.3', now }).allow, true);                                     // real accounts not capped here
  assert.ok(Q.isOwner(Q.sha('owner-test-token-123'))); assert.ok(!Q.isOwner(Q.sha('nope'))); assert.ok(Q.ownerTokenOk('owner-test-token-123')); assert.ok(!Q.ownerTokenOk('x'));
  // 4th call: provider is never called and the reply starts with the polite line
  const db = C.openDb(file()); const u = C.createUser(db, 'q@x.example', 'password-123456');
  let calls = 0; const provider = { name: 'mock', chat: async () => { calls++; throw new Error('should not be called'); } };
  const r = await CP.askCopilot(db, u, 'who owes me the most?', { provider, allowLlm: false });
  assert.equal(calls, 0); assert.equal(r.engine, 'rules'); assert.ok(r.reply.startsWith(Q.RESTING_LINE));
  // provider quota 429 -> same polite fallback
  const p429 = { name: 'mock', chat: async () => { throw new Error('LLM HTTP 429'); } };
  assert.ok((await CP.askCopilot(db, u, 'who owes me the most?', { provider: p429 })).reply.startsWith(Q.RESTING_LINE));
  const p500 = { name: 'mock', chat: async () => { throw new Error('LLM HTTP 500'); } };
  assert.ok(!(await CP.askCopilot(db, u, 'who owes me the most?', { provider: p500 })).reply.startsWith(Q.RESTING_LINE));
}));
test('demo forecast: GBP low end is above 0 (weighted floor for the overdue Larkspur invoice)', () => withEnv({ DEMO_EMAIL: 'demo@example.com', DEMO_PASSWORD: 'long-demo-password-1' }, () => {
  const db = D.openDemoDb({ file: file(), today: '2026-10-16' }); const id = db.prepare('SELECT id FROM users').get().id;
  const f = I.getForecast(db, id, '2026-10-16'); const gbp = f.find((p) => p.currency === 'GBP'); const usd = f.find((p) => p.currency === 'USD');
  assert.ok(gbp && gbp.low > 0 && gbp.low <= gbp.expected, JSON.stringify(gbp));
  assert.ok(usd.low >= 3400); // the open USD promise (Tidewater, 3,400) always counts in the low end
}));
test('demo reset leaves onboarding clean (not dismissed, no tone, no domain, no sandbox)', () => withEnv({ DEMO_EMAIL: 'demo@example.com', DEMO_PASSWORD: 'long-demo-password-1' }, () => {
  const f = file(); let db = D.openDemoDb({ file: f }); const id = db.prepare('SELECT id FROM users').get().id;
  db.prepare("UPDATE users SET onboarding_dismissed=1, tone='firm', sending_domain='x.example' WHERE id=?").run(id); db.close();
  db = D.openDemoDb({ file: f }); const u = db.prepare('SELECT * FROM users').get();
  assert.deepEqual([u.onboarding_dismissed, u.tone, u.sending_domain, u.domain_records_added], [0, null, null, 0]);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM invoices WHERE is_sandbox=1').get().c, 0);
}));
