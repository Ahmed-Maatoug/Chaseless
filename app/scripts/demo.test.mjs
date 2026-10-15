import { test } from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const C = await import('../lib/core.mjs'); const D = await import('../lib/demo.mjs');
const file = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'demo-')), 'd.db');
const withEnv = (env, fn) => { const o = {}; for (const k in env) { o[k] = process.env[k]; env[k] === undefined ? delete process.env[k] : (process.env[k] = env[k]); } try { return fn(); } finally { for (const k in o) o[k] === undefined ? delete process.env[k] : (process.env[k] = o[k]); } };
test('demo: login from env only, seeded invoices, no admin, opt-in from env', () => withEnv({ DEMO_EMAIL: 'demo@chaseless.example', DEMO_PASSWORD: 'long-demo-password-1', DEMO_COPILOT_OPT_IN: '1' }, () => {
  const db = D.openDemoDb({ file: file(), today: '2026-10-14' });
  const users = db.prepare('SELECT * FROM users').all();
  assert.equal(users.length, 1); assert.equal(users[0].email, 'demo@chaseless.example'); assert.equal(users[0].is_admin, 0); assert.equal(users[0].copilot_llm_opt_in, 1);
  assert.ok(C.checkPw('long-demo-password-1', users[0].pw_hash));
  assert.equal(db.prepare('SELECT COUNT(*) c FROM invoices').get().c, 7);
  assert.equal(db.prepare("SELECT due_date FROM invoices WHERE invoice_no='INV-1005'").get().due_date, '2026-09-04');
}));
test('demo: resets on every cold start (fresh DB)', () => withEnv({ DEMO_EMAIL: 'd@x.example', DEMO_PASSWORD: 'long-demo-password-1' }, () => {
  const f = file(); const db = D.openDemoDb({ file: f }); db.prepare("UPDATE invoices SET status='paid'").run(); db.close();
  const db2 = D.openDemoDb({ file: f }); assert.equal(db2.prepare("SELECT COUNT(*) c FROM invoices WHERE status='paid'").get().c, 0);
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
