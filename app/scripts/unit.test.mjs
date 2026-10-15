import { test } from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chase-unit-'));
process.env.OUTBOX_FILE = path.join(dir, 'outbox.log'); delete process.env.OPENAI_API_KEY;
const C = await import('../lib/core.mjs');
const fresh = () => { const db = C.openDb(path.join(dir, Math.random() + '.db')); const u = C.createUser(db, 'u@example.com', 'password123', 'U'); return { db, u }; };
const csv = (rows) => 'debtor_name,debtor_email,invoice_no,amount,currency,due_date,debtor_tz\n' + rows.join('\n');
const T = '2026-10-14'; // Wednesday
test('schedule stages are -3,+3,+10,+21,+35', () => assert.deepEqual(C.STAGES, [-3, 3, 10, 21, 35]));
test('date helpers', () => { assert.equal(C.addDays('2026-10-14', 5), '2026-10-19'); assert.equal(C.daysBetween('2026-10-14', '2026-10-19'), 5); });
test('CSV import validates and dedupes, reads tz', () => {
  const { db, u } = fresh();
  const r = C.importCsv(db, u, csv(['A,a@a.example,1,10,EUR,2026-10-01,Europe/Berlin', 'A,a@a.example,1,10,EUR,2026-10-01', 'bad,x,2,-1,EU,never']));
  assert.equal(r.imported, 1); assert.equal(r.errors.length, 2);
  assert.equal(db.prepare('SELECT debtor_tz FROM invoices').get().debtor_tz, 'Europe/Berlin');
});
test('sample-invoices.csv imports cleanly', () => {
  const { db, u } = fresh(); const r = C.importCsv(db, u, fs.readFileSync(new URL('../sample-invoices.csv', import.meta.url), 'utf8'));
  assert.ok(r.imported > 0); assert.equal(r.errors.length, 0);
});
test('business hours: Mon-Fri 09-17 in debtor tz', () => {
  assert.equal(C.isBusinessHours('UTC', '2026-10-14T10:00:00Z'), true);
  assert.equal(C.isBusinessHours('UTC', '2026-10-14T18:00:00Z'), false);
  assert.equal(C.isBusinessHours('UTC', '2026-10-17T10:00:00Z'), false); // Saturday
  assert.equal(C.isBusinessHours('America/New_York', '2026-10-14T10:00:00Z'), false); // 06:00 NY
  assert.equal(C.isBusinessHours('America/New_York', '2026-10-14T15:00:00Z'), true);
  assert.equal(C.isBusinessHours('Not/AZone', '2026-10-14T10:00:00Z'), true); // falls back to UTC
});
async function oneDraft(tz = 'UTC') {
  const { db, u } = fresh(); C.importCsv(db, u, csv([`A,a@a.example,1,10,EUR,2026-10-11,${tz}`]));
  await C.runScheduler(db, u, T); const r = db.prepare("SELECT * FROM reminders WHERE status='draft'").get(); return { db, u, r };
}
test('outside debtor hours: approved but held, released in hours', async () => {
  const { db, u, r } = await oneDraft('America/New_York');
  let res = C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T, { now: '2026-10-14T10:00:00Z' });
  assert.equal(res.sent.length, 0); assert.match(res.held[0].why, /business hours/);
  res = C.dispatchApproved(db, u, T, { now: '2026-10-14T15:00:00Z' }); assert.equal(res.sent.length, 1);
});
test('health check fails -> whole batch held, nothing sent', async () => {
  const { db, u, r } = await oneDraft();
  const res = C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T, { healthFn: () => ({ ok: false, detail: 'paused' }) });
  assert.equal(res.healthy, false); assert.equal(res.sent.length, 0);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM outbox WHERE kind='reminder'").get().c, 0);
  assert.equal(C.dispatchApproved(db, u, T).sent.length, 1); // recovers when healthy
});
test('FORCE_DB_DOWN triggers health failure', () => {
  const { db } = fresh(); process.env.FORCE_DB_DOWN = '1';
  try { assert.equal(C.healthCheck(db).ok, false); } finally { delete process.env.FORCE_DB_DOWN; }
  assert.equal(C.healthCheck(db).ok, true);
});
test('no tick -> not approved', async () => {
  const { db, u, r } = await oneDraft();
  const res = C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: false }], T);
  assert.equal(res.rejected.length, 1); assert.equal(res.sent.length, 0);
});
for (const st of ['paid', 'replied', 'promised']) test(`stop rule: ${st}`, async () => {
  const { db, u, r } = await oneDraft();
  C.setInvoiceStatus(db, u, r.invoice_id, st);
  assert.equal(C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T).sent.length, 0);
});
test('5-day per-debtor cap', async () => {
  const { db, u } = fresh(); C.importCsv(db, u, csv(['A,a@a.example,1,10,EUR,2026-10-11', 'A,a@a.example,2,10,EUR,2026-10-04']));
  await C.runScheduler(db, u, T);
  const items = db.prepare("SELECT id FROM reminders WHERE status='draft'").all().map(x => ({ reminderId: x.id, stillUnpaid: true }));
  assert.equal(C.approveBatch(db, u, items, T).sent.length, 1);
  assert.equal(C.dispatchApproved(db, u, C.addDays(T, 4)).sent.length, 0);
  assert.equal(C.dispatchApproved(db, u, C.addDays(T, 5)).sent.length, 1);
});
test('editDraft keeps opt-out link', async () => {
  const { db, u, r } = await oneDraft();
  assert.ok(C.editDraft(db, u, r.id, 'New subj', 'Short body'));
  const e = db.prepare('SELECT * FROM reminders WHERE id=?').get(r.id);
  assert.equal(e.subject, 'New subj'); assert.match(e.body, /\/optout\//);
});
test('postgres layer is prepared but not connected', async () => {
  const L = await import('../lib/db/index.mjs');
  assert.match(L.pgMigrationSql(), /CREATE TABLE IF NOT EXISTS invoices/);
  process.env.DB_DRIVER = 'postgres'; try { assert.throws(() => L.getDb(), /not enabled/); } finally { delete process.env.DB_DRIVER; }
  assert.deepEqual(await L.pgHealthCheck({ query: async () => { throw new Error('paused'); } }), { ok: false, detail: 'postgres unreachable or paused: paused' });
});
test('events: logged, unknown type rejected', async () => {
  const { db, u, r } = await oneDraft();
  C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T);
  const types = db.prepare('SELECT type FROM events WHERE client_id=?').all(u).map(x => x.type);
  for (const t of ['invoices_imported', 'reminder_drafted', 'first_batch_approved', 'reminder_approved', 'reminder_sent']) assert.ok(types.includes(t), t);
  assert.throws(() => C.logEvent(db, u, 'made_up'));
  const cols = db.prepare('PRAGMA table_info(events)').all().map(c => c.name);
  assert.deepEqual(cols, ['id', 'client_id', 'type', 'props', 'utm_source', 'created_at']);
});
test('promise date stored only on Growth plan', async () => {
  const { db, u, r } = await oneDraft();
  C.setInvoiceStatus(db, u, r.invoice_id, 'promised', { promisedDate: '2026-11-01' });
  assert.equal(db.prepare('SELECT promised_date FROM invoices').get().promised_date, null);
  C.setPlan(db, u, 'growth'); C.setInvoiceStatus(db, u, r.invoice_id, 'promised', { promisedDate: '2026-11-01' });
  assert.equal(db.prepare('SELECT promised_date FROM invoices').get().promised_date, '2026-11-01');
  assert.ok(db.prepare("SELECT 1 FROM events WHERE type='promise_to_pay'").get());
});
test('invoice_paid event carries days overdue and after_chase', async () => {
  const { db, u, r } = await oneDraft();
  C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T);
  C.setInvoiceStatus(db, u, r.invoice_id, 'paid', { today: T });
  const p = JSON.parse(db.prepare("SELECT props FROM events WHERE type='invoice_paid'").get().props);
  assert.equal(p.days_overdue_at_payment, 3); assert.equal(p.after_chase, true);
});
test('auto-pause: bounce > 2% pauses and blocks sends; admin unpause', async () => {
  const { db, u, r } = await oneDraft();
  for (let i = 0; i < 100; i++) C.logEvent(db, u, 'reminder_sent', {});
  C.recordDeliveryIssue(db, u, 'bounce'); C.recordDeliveryIssue(db, u, 'bounce');
  assert.equal(db.prepare('SELECT paused FROM users WHERE id=?').get(u).paused, 0); // 2/100 = 2%, not over
  const res0 = C.recordDeliveryIssue(db, u, 'bounce'); assert.equal(res0.paused, true);
  const res = C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T);
  assert.equal(res.paused, true); assert.equal(res.sent.length, 0);
  C.setPaused(db, u, false); assert.equal(C.dispatchApproved(db, u, T).sent.length, 1);
});
test('auto-pause: spam > 0.1%', () => {
  const { db, u } = fresh();
  for (let i = 0; i < 1000; i++) C.logEvent(db, u, 'reminder_sent', {});
  assert.equal(C.recordDeliveryIssue(db, u, 'spam').paused, false); // exactly 0.1%
  assert.equal(C.recordDeliveryIssue(db, u, 'spam').paused, true);
});
test('baseline: separate table, only due/paid dates; days-to-pay before vs after', async () => {
  const { db, u } = fresh();
  assert.equal(C.importBaseline(db, u, 'due_date,paid_date\n2026-07-01,2026-07-31\n2026-07-01,2026-07-21\nbad,2026-07-01').imported, 2);
  assert.equal(C.importBaseline(db, u, 'debtor_name,due_date,paid_date\nA,2026-07-01,2026-07-31').imported, 0); // no names allowed
  assert.equal(C.importBaseline(db, u, 'due_date,paid_date\nx@y.example,2026-07-01,2026-07-31').imported, 0); // extra column rejected
  assert.deepEqual(db.prepare('PRAGMA table_info(baseline)').all().map(c => c.name), ['id', 'client_id', 'due_date', 'paid_date', 'created_at']);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM invoices').get().c, 0); // baseline never becomes chaseable invoices
  C.importCsv(db, u, csv(['A,a@a.example,1,10,EUR,2026-10-11']));
  await C.runScheduler(db, u, T);
  const dr = db.prepare("SELECT * FROM reminders WHERE status='draft'").get();
  C.approveBatch(db, u, [{ reminderId: dr.id, stillUnpaid: true }], T);
  C.setInvoiceStatus(db, u, dr.invoice_id, 'paid', { today: C.addDays(T, 2) });
  const d = C.daysToPay(db, u);
  assert.deepEqual(d.baseline, { avg: 25, n: 2 }); assert.deepEqual(d.afterChase, { avg: 5, n: 1 });
  C.clearBaseline(db, u); assert.equal(C.daysToPay(db, u).baseline.n, 0);
});
test('main import rejects paid_date column (unpaid invoices only)', () => {
  const { db, u } = fresh();
  const r = C.importCsv(db, u, 'debtor_name,debtor_email,invoice_no,amount,currency,due_date,paid_date\nA,a@a.example,1,10,EUR,2026-07-01,2026-07-31');
  assert.equal(r.imported, 0); assert.match(r.errors[0], /Set your baseline/);
});
test('labels read marked replied / marked promised', () => {
  assert.equal(C.stageLabel({ status: 'replied' }, T), 'marked replied');
  assert.equal(C.stageLabel({ status: 'promised' }, T), 'marked promised');
});
const many = (n, pre = 'X') => Array.from({ length: n }, (_, i) => `D${i},d${i}@d.example,${pre}${i},10,EUR,2026-10-01,UTC`);
for (const [plan, cap] of [['pilot', 10], ['starter', 50]]) test(`plan cap ${plan}=${cap}: at cap ok, over cap blocked with message`, () => {
  const { db, u } = fresh(); C.setPlan(db, u, plan);
  assert.equal(C.importCsv(db, u, csv(many(cap))).imported, cap);
  const r = C.importCsv(db, u, csv(many(1, 'Y')));
  assert.equal(r.imported, 0); assert.equal(r.capBlocked, true); assert.match(r.errors[0], new RegExp(`${plan} plan allows ${cap} active`));
});
test('plan cap growth: unlimited (500 imports fine)', () => {
  const { db, u } = fresh(); C.setPlan(db, u, 'growth');
  assert.equal(C.importCsv(db, u, csv(many(500))).imported, 500);
});
test('plan cap: whole file blocked, baseline and paid invoices do not count', () => {
  const { db, u } = fresh(); C.setPlan(db, u, 'pilot');
  assert.equal(C.importCsv(db, u, csv(many(11))).imported, 0);
  assert.equal(C.importCsv(db, u, csv(many(10))).imported, 10);
  assert.equal(C.importBaseline(db, u, 'due_date,paid_date\n' + Array(20).fill('2026-07-01,2026-07-21').join('\n')).imported, 20);
  C.setInvoiceStatus(db, u, db.prepare("SELECT id FROM invoices WHERE invoice_no='X0'").get().id, 'paid');
  assert.equal(C.importCsv(db, u, csv(many(1, 'Z'))).imported, 1);
});
test('password reset: token flow, fake outbox, single use, expiry, sessions cleared', () => {
  const { db, u } = fresh(); C.createSession(db, u);
  assert.equal(C.requestPasswordReset(db, 'nobody@example.com'), null);
  const tok = C.requestPasswordReset(db, 'u@example.com', 'http://localhost:3000');
  const mail = db.prepare("SELECT * FROM outbox WHERE kind='system'").get();
  assert.equal(mail.to_email, 'u@example.com'); assert.ok(mail.body.includes(`/reset/${tok}`));
  assert.ok(!db.prepare('SELECT 1 FROM password_resets WHERE token_hash=?').get(tok)); // stored hashed
  assert.equal(C.resetPassword(db, tok, 'short').ok, false);
  assert.equal(C.resetPassword(db, tok, 'newpassword1').ok, true);
  assert.ok(C.checkPw('newpassword1', db.prepare('SELECT pw_hash FROM users WHERE id=?').get(u).pw_hash));
  assert.equal(db.prepare('SELECT COUNT(*) c FROM sessions WHERE user_id=?').get(u).c, 0);
  assert.equal(C.resetPassword(db, tok, 'another123').ok, false); // single use
  const t2 = C.requestPasswordReset(db, 'u@example.com', '', Date.now());
  assert.equal(C.resetPassword(db, t2, 'another123', Date.now() + 2 * 3600e3).ok, false); // expired
});
test('health alert: row + fake email to admin, one per open alert, resolvable', async () => {
  const { db, u, r } = await oneDraft();
  process.env.FORCE_DB_DOWN = '1';
  try {
    assert.equal(C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T).healthy, false);
    C.healthCheck(db);
  } finally { delete process.env.FORCE_DB_DOWN; }
  assert.equal(C.openAlerts(db).length, 1);
  const mails = db.prepare("SELECT * FROM outbox WHERE kind='system'").all();
  assert.equal(mails.length, 1); assert.equal(mails[0].to_email, 'admin@example.com'); assert.match(mails[0].subject, /alert/);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM outbox WHERE kind='reminder'").get().c, 0);
  C.resolveAlert(db, C.openAlerts(db)[0].id); assert.equal(C.openAlerts(db).length, 0);
});
test('session expiry: valid < 7 days, expired deleted', () => {
  const { db, u } = fresh(); const t = C.createSession(db, u);
  assert.equal(C.sessionUser(db, t).id, u);
  assert.equal(C.sessionUser(db, t, Date.now() + 6.9 * 86400e3).id, u);
  assert.equal(C.sessionUser(db, t, Date.now() + 7.1 * 86400e3), null);
  assert.equal(C.sessionUser(db, t), null); // deleted
  assert.equal(C.sessionUser(db, 'nope'), null);
});
test('password reset invalidates all existing sessions', () => {
  const { db, u } = fresh(); const s1 = C.createSession(db, u), s2 = C.createSession(db, u);
  C.resetPassword(db, C.requestPasswordReset(db, 'u@example.com'), 'brandnewpw1');
  assert.equal(C.sessionUser(db, s1), null); assert.equal(C.sessionUser(db, s2), null);
});
test('rate limits: login 10/15min, reset 5/h, signup 5/h, per key, window resets', async () => {
  const R = await import('../lib/ratelimit.mjs'); R._resetRateLimits(); const now = 1e12;
  for (const [a, max, win] of [['login', 10, 15 * 60e3], ['reset', 5, 3600e3], ['signup', 5, 3600e3]]) {
    for (let i = 0; i < max; i++) assert.equal(R.rateLimit(a, 'ip:1', now).ok, true);
    assert.equal(R.rateLimit(a, 'ip:1', now).ok, false);
    assert.equal(R.rateLimit(a, 'ip:2', now).ok, true);
    assert.equal(R.rateLimit(a, 'ip:1', now + win).ok, true);
  }
});
test('account deletion removes all client data and logs account_deleted', async () => {
  const { db, u, r } = await oneDraft();
  const other = C.createUser(db, 'o@example.com', 'password123', 'O'); C.importCsv(db, other, csv(['O,o@o.example,O1,10,EUR,2026-10-11']));
  C.approveBatch(db, u, [{ reminderId: r.id, stillUnpaid: true }], T); C.createSession(db, u);
  C.optOut(db, db.prepare('SELECT optout_token FROM invoices WHERE user_id=?').get(u).optout_token);
  C.importBaseline(db, u, 'due_date,paid_date\n2026-07-01,2026-07-31'); C.requestPasswordReset(db, 'u@example.com');
  C.importCsv(db, u, csv(['Z,z@z.example,Z1,10,EUR,2026-10-11'])); await C.runScheduler(db, u, T); // leaves a pending draft
  assert.ok(db.prepare("SELECT COUNT(*) c FROM reminders WHERE status='draft'").get().c >= 1);
  assert.ok(C.deleteAccount(db, u));
  // Every table: no row with this client's id in user_id / client_id (and users.id) remains.
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(t => t.name);
  let checked = 0;
  for (const t of tables) for (const c of db.prepare(`PRAGMA table_info(${t})`).all().map(x => x.name).filter(n => ['user_id', 'client_id'].includes(n) || (t === 'users' && n === 'id'))) {
    assert.equal(db.prepare(`SELECT COUNT(*) c FROM ${t} WHERE ${c}=?`).get(u).c, 0, `${t}.${c}`); checked++;
  }
  assert.ok(checked >= 8, `checked ${checked} columns`);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM reminders').get().c, 0);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM events WHERE type='account_deleted' AND client_id IS NULL").get().c, 1);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM invoices WHERE user_id=?').get(other).c, 1); // others untouched
  assert.equal(C.deleteAccount(db, u), false);
});
test('editable drafts: subject and body edits saved, event logged, unchanged edit not logged', async () => {
  const { db, u, r } = await oneDraft();
  assert.ok(C.editDraft(db, u, r.id, r.subject, r.body));
  assert.equal(db.prepare("SELECT COUNT(*) c FROM events WHERE type='reminder_edited'").get().c, 0);
  assert.ok(C.editDraft(db, u, r.id, 'S2', r.body.replace('Hi', 'Hello')));
  const e = db.prepare('SELECT * FROM reminders WHERE id=?').get(r.id); assert.equal(e.subject, 'S2'); assert.match(e.body, /^Hello/);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM events WHERE type='reminder_edited'").get().c, 1);
  const other = C.createUser(db, 'x@example.com', 'password123', 'X'); assert.equal(C.editDraft(db, other, r.id, 'hack', 'hack'), false);
});
test('preview seed: refuses a weak admin password, uses ADMIN_PASSWORD', async () => {
  const { execFileSync } = await import('node:child_process');
  const env = { ...process.env, PREVIEW_MODE: '1', DB_FILE: path.join(dir, 'seed.db') };
  assert.throws(() => execFileSync('node', ['scripts/seed.mjs'], { env: { ...env, ADMIN_PASSWORD: 'too-short-pw' }, stdio: 'pipe' }));
  const pw = 'f'.repeat(8) + Math.random().toString(36).slice(2, 12) + 'xyz';
  execFileSync('node', ['scripts/seed.mjs'], { env: { ...env, ADMIN_PASSWORD: pw }, stdio: 'pipe' });
  const db = C.openDb(env.DB_FILE); const h = db.prepare("SELECT pw_hash FROM users WHERE email='admin@example.com'").get().pw_hash;
  assert.ok(C.checkPw(pw, h)); assert.ok(!C.checkPw('too-short-pw', h));
});
test('plan cap also applies when reopening a paid invoice', () => {
  const { db, u } = fresh(); C.setPlan(db, u, 'pilot');
  C.importCsv(db, u, csv(many(10)));
  const id = db.prepare("SELECT id FROM invoices WHERE invoice_no='X0'").get().id;
  C.setInvoiceStatus(db, u, id, 'paid'); C.importCsv(db, u, csv(many(1, 'N')));
  assert.equal(C.setInvoiceStatus(db, u, id, 'open').ok, false);
  assert.equal(db.prepare('SELECT status FROM invoices WHERE id=?').get(id).status, 'paid');
});
test('suppression: opt-out stores only a SHA-256 hash, survives account deletion, blocks re-imported debtor', async () => {
  const { db, u, r } = await oneDraft();
  const inv = db.prepare('SELECT * FROM invoices WHERE id=?').get(r.invoice_id);
  C.optOut(db, inv.optout_token);
  const rows = db.prepare('SELECT * FROM suppression').all();
  assert.equal(rows.length, 1); assert.equal(rows[0].email_hash, C.emailHash('A@A.example ')); assert.ok(!JSON.stringify(rows).includes('@'));
  assert.deepEqual(db.prepare('PRAGMA table_info(suppression)').all().map(c => c.name), ['email_hash', 'created_at']);
  C.deleteAccount(db, u);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM suppression').get().c, 1);
  const u2 = C.createUser(db, 'new@example.com', 'password123', 'N'); C.importCsv(db, u2, csv(['A,a@a.example,1,10,EUR,2026-10-11']));
  assert.equal((await C.runScheduler(db, u2, T)).created, 0);
});
test('background sender: releases held reminders when rules allow, respects hours/cap/health', async () => {
  const { db, u } = fresh(); C.importCsv(db, u, csv(['A,a@a.example,1,10,EUR,2026-10-11,America/New_York', 'A,a@a.example,2,10,EUR,2026-10-04,America/New_York']));
  await C.runScheduler(db, u, T);
  const items = db.prepare("SELECT id FROM reminders WHERE status='draft'").all().map(x => ({ reminderId: x.id, stillUnpaid: true }));
  assert.equal(C.approveBatch(db, u, items, T, { now: '2026-10-14T10:00:00Z' }).sent.length, 0); // 06:00 NY
  assert.equal(C.dispatchAllHeld(db, '2026-10-14T23:00:00Z').sent, 0); // 19:00 NY
  assert.equal(C.dispatchAllHeld(db, '2026-10-14T15:00:00Z').sent, 1); // in hours; 2nd held by 5-day cap
  assert.equal(C.dispatchAllHeld(db, '2026-10-17T15:00:00Z').sent, 0); // Saturday
  process.env.FORCE_DB_DOWN = '1'; try { assert.equal(C.dispatchAllHeld(db, '2026-10-19T15:00:00Z').healthy, false); } finally { delete process.env.FORCE_DB_DOWN; }
  assert.equal(C.dispatchAllHeld(db, '2026-10-19T15:00:00Z').sent, 1); // Monday, day 5
  assert.equal(db.prepare("SELECT COUNT(*) c FROM outbox WHERE kind='reminder'").get().c, 2);
});
test('rate limit buckets for waitlist/optout/write exist', async () => {
  const R = await import('../lib/ratelimit.mjs'); for (const k of ['waitlist', 'optout', 'write']) assert.ok(R.LIMITS[k]);
});
