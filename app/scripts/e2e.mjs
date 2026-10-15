// End-to-end test of the reminder engine against a throwaway SQLite DB and fake outbox.
// Proves: approval gating, "still unpaid" tick, 5-day per-debtor cap, stop rules, opt-out, schedule stages.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chase-e2e-'));
process.env.OUTBOX_FILE = path.join(dir, 'outbox.log');
delete process.env.OPENAI_API_KEY;
const C = await import('../lib/core.mjs');
const db = C.openDb(path.join(dir, 'test.db'));
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) { pass++; console.log('PASS', msg); } else { fail++; console.log('FAIL', msg); } };
const outbox = () => db.prepare('SELECT * FROM outbox').all();
const drafts = (uid) => db.prepare(`SELECT r.* FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status='draft'`).all(uid);
const inv = (no) => db.prepare('SELECT * FROM invoices WHERE invoice_no=?').get(no);

const uid = C.createUser(db, 'test@example.com', 'password123', 'Test Co');
ok(C.checkPw('password123', db.prepare('SELECT pw_hash FROM users WHERE id=?').get(uid).pw_hash), 'password hashing + check');
const T0 = '2026-10-14';
const csv = `debtor_name,debtor_email,invoice_no,amount,currency,due_date
A Ltd,a@a.example,A-1,100,GBP,${C.addDays(T0, 3)}
B Ltd,b@b.example,B-1,200,USD,${C.addDays(T0, -3)}
B Ltd,b@b.example,B-2,300,USD,${C.addDays(T0, -10)}
C Ltd,c@c.example,C-1,400,EUR,${C.addDays(T0, -21)}
D Ltd,d@d.example,D-1,500,EUR,${C.addDays(T0, -35)}
E Ltd,e@e.example,E-1,50,EUR,${C.addDays(T0, 10)}
bad row,not-an-email,X,abc,EURO,never`;
const imp = C.importCsv(db, uid, csv);
ok(imp.imported === 6 && imp.errors.length === 1, `CSV import: 6 imported, 1 invalid rejected (${imp.imported}/${imp.errors.length})`);

// Schedule
await C.runScheduler(db, uid, T0);
const d0 = drafts(uid);
const stageOf = (no) => d0.find(r => r.invoice_id === inv(no).id)?.stage;
ok(stageOf('A-1') === -3 && stageOf('B-1') === 3 && stageOf('B-2') === 10 && stageOf('C-1') === 21 && stageOf('D-1') === 35, 'drafts at stages -3, +3, +10, +21, +35');
ok(stageOf('E-1') === undefined, 'no draft for invoice not yet in window');
ok(d0.every(r => r.body.includes('/optout/')), 'every draft has opt-out link');
ok(outbox().length === 0, 'GATING: scheduler created drafts but sent nothing');
await C.runScheduler(db, uid, T0);
ok(drafts(uid).length === d0.length, 'scheduler is idempotent (no duplicate drafts)');

// Approval without tick
const rA = d0.find(r => r.invoice_id === inv('A-1').id);
let res = C.approveBatch(db, uid, [{ reminderId: rA.id, stillUnpaid: false }], T0);
ok(res.sent.length === 0 && res.rejected.length === 1 && outbox().length === 0, 'GATING: approval without "still unpaid" tick sends nothing');

// Mark paid / replied / promised before approval -> stop
C.setInvoiceStatus(db, uid, inv('C-1').id, 'paid');
C.setInvoiceStatus(db, uid, inv('D-1').id, 'promised');
const rC = d0.find(r => r.invoice_id === inv('C-1').id), rD = d0.find(r => r.invoice_id === inv('D-1').id);
res = C.approveBatch(db, uid, [{ reminderId: rC.id, stillUnpaid: true }, { reminderId: rD.id, stillUnpaid: true }], T0);
ok(res.sent.length === 0 && outbox().length === 0, 'STOP: paid and promised invoices cannot be sent even if approved');

// Approve both B invoices (same debtor) -> only one goes out (5-day cap)
const rB1 = d0.find(r => r.invoice_id === inv('B-1').id), rB2 = d0.find(r => r.invoice_id === inv('B-2').id);
res = C.approveBatch(db, uid, [{ reminderId: rA.id, stillUnpaid: true }, { reminderId: rB1.id, stillUnpaid: true }, { reminderId: rB2.id, stillUnpaid: true }], T0);
ok(res.sent.length === 2 && res.held.length === 1, `approved A-1 + B-1 sent, B-2 held by 5-day debtor cap (sent ${res.sent.length}, held ${res.held.length})`);
ok(outbox().length === 2 && fs.readFileSync(process.env.OUTBOX_FILE, 'utf8').includes('FAKE SEND'), 'fake outbox table + file written');
ok(C.dispatchApproved(db, uid, C.addDays(T0, 4)).sent.length === 0, '5-day cap: still held on day 4');
ok(C.dispatchApproved(db, uid, C.addDays(T0, 5)).sent.length === 1, '5-day cap: released on day 5');

// Replied stops future chasing
C.setInvoiceStatus(db, uid, inv('B-1').id, 'replied');
await C.runScheduler(db, uid, C.addDays(T0, 30));
ok(!drafts(uid).some(r => r.invoice_id === inv('B-1').id || r.invoice_id === inv('C-1').id || r.invoice_id === inv('D-1').id), 'STOP: no new drafts for paid/replied/promised invoices');

// Opt-out
const dA = drafts(uid).find(r => r.invoice_id === inv('A-1').id);
ok(!!dA, 'A-1 gets a later-stage draft after 30 days');
ok(C.optOut(db, inv('A-1').optout_token), 'opt-out link works');
ok(!drafts(uid).some(r => r.invoice_id === inv('A-1').id), 'opt-out cancels pending drafts');
const before = outbox().length;
res = C.approveBatch(db, uid, [{ reminderId: dA.id, stillUnpaid: true }], C.addDays(T0, 30));
ok(outbox().length === before, 'STOP: opted-out debtor never receives mail');
await C.runScheduler(db, uid, C.addDays(T0, 60));
ok(!drafts(uid).some(r => r.invoice_id === inv('A-1').id), 'no new drafts for opted-out debtor');

// Tenant isolation
const uid2 = C.createUser(db, 'other@example.com', 'password123', 'Other');
const someDraft = drafts(uid)[0];
if (someDraft) { res = C.approveBatch(db, uid2, [{ reminderId: someDraft.id, stillUnpaid: true }], C.addDays(T0, 60)); ok(res.rejected.length === 1, "another account can't approve your drafts"); }

// Every outbox mail was approved
ok(db.prepare(`SELECT COUNT(*) c FROM outbox o JOIN reminders r ON r.id=o.reminder_id WHERE r.approved_at IS NULL`).get().c === 0, 'GATING: every outbox email has an approval');

// Optional HTTP smoke test if the dev server is up
try {
  const html = await (await fetch('http://localhost:3000/', { signal: AbortSignal.timeout(20000) })).text();
  ok(html.includes('Get paid without the awkward follow-ups.') && html.includes('$49') && html.includes('Checkout coming soon'), 'HTTP: landing page live, pricing shown, checkout flag off');
} catch { console.log('SKIP HTTP smoke test (server on :3000 not reachable)'); }

// Link + button crawler (zero 404/500/no-op). Runs when CRAWL_URL is set (needs Chrome + demo login via CRAWL_SECRET_FILE or DEMO_EMAIL/DEMO_PASSWORD).
if (process.env.CRAWL_URL) {
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync(process.execPath, [new URL('./crawl.mjs', import.meta.url).pathname, process.env.CRAWL_URL, ...(process.env.CRAWL_BUTTONS === '1' ? ['--buttons'] : [])], { encoding: 'utf8', timeout: 15 * 60e3 });
  let res = null; try { res = JSON.parse(r.stdout); } catch {}
  ok(r.status === 0 && res && res.pagesIn > 10, `CRAWL ${process.env.CRAWL_URL}: ${res ? `${res.pagesOut} public + ${res.pagesIn} signed-in pages, ${res.issues.length} issues` : 'crawler failed'}`);
  if (res?.issues?.length) console.log(JSON.stringify(res.issues, null, 1));
} else console.log('SKIP crawler (set CRAWL_URL to run it)');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
