// Core domain logic (plain ESM, shared by Next.js and the node test scripts).
import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const STAGES = [-3, 3, 10, 21, 35]; // days relative to due date
export const MIN_GAP_DAYS = 5;
const DAY = 86400000;

function addCol(db, sql) { try { db.exec(sql); } catch (e) { if (!/duplicate column/.test(e.message)) throw e; } }
export function openDb(file) {
  const f = file || process.env.DB_FILE || path.join(process.cwd(), 'data', 'app.db');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const db = new Database(f);
  db.pragma('busy_timeout = 5000'); // parallel build workers / instances share the file
  db.pragma('journal_mode = WAL');
  db.exec(`
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, pw_hash TEXT NOT NULL, brand TEXT NOT NULL DEFAULT 'Your business', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE IF NOT EXISTS waitlist(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  CREATE TABLE IF NOT EXISTS invoices(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, debtor_name TEXT NOT NULL, debtor_email TEXT NOT NULL, invoice_no TEXT NOT NULL, amount REAL NOT NULL, currency TEXT NOT NULL, due_date TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', optout_token TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(user_id, invoice_no));
  CREATE TABLE IF NOT EXISTS reminders(id INTEGER PRIMARY KEY, invoice_id INTEGER NOT NULL, stage INTEGER NOT NULL, scheduled_date TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft', subject TEXT NOT NULL, body TEXT NOT NULL, note TEXT, approved_at TEXT, sent_at TEXT, UNIQUE(invoice_id, stage));
  CREATE TABLE IF NOT EXISTS outbox(id INTEGER PRIMARY KEY, reminder_id INTEGER NOT NULL, user_id INTEGER NOT NULL, to_email TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, sent_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS optouts(user_id INTEGER NOT NULL, debtor_email TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id, debtor_email));
  `);
  const cols = db.prepare('PRAGMA table_info(invoices)').all().map((c) => c.name);
  if (!cols.includes('debtor_tz')) addCol(db, `ALTER TABLE invoices ADD COLUMN debtor_tz TEXT NOT NULL DEFAULT 'UTC'`);
  const ucols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  if (!ucols.includes('is_admin')) addCol(db, `ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0`);
  addCol(db, `ALTER TABLE users ADD COLUMN plan TEXT NOT NULL DEFAULT 'starter'`);
  addCol(db, `ALTER TABLE users ADD COLUMN paused INTEGER NOT NULL DEFAULT 0`);
  addCol(db, `ALTER TABLE users ADD COLUMN pause_reason TEXT`);
  addCol(db, `ALTER TABLE invoices ADD COLUMN promised_date TEXT`);
  addCol(db, `ALTER TABLE invoices ADD COLUMN paid_date TEXT`);
  addCol(db, `ALTER TABLE users ADD COLUMN tone TEXT`);
  addCol(db, `ALTER TABLE users ADD COLUMN copilot_llm_opt_in INTEGER NOT NULL DEFAULT 0`);
  addCol(db, `ALTER TABLE reminders ADD COLUMN edited INTEGER NOT NULL DEFAULT 0`);
  addCol(db, `ALTER TABLE invoices ADD COLUMN notes TEXT`);
  db.exec(`CREATE TABLE IF NOT EXISTS draft_proposals(id TEXT PRIMARY KEY, client_id INTEGER NOT NULL, invoice_id INTEGER NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  addCol(db, `ALTER TABLE users ADD COLUMN sending_domain TEXT`);
  addCol(db, `ALTER TABLE users ADD COLUMN domain_records_added INTEGER NOT NULL DEFAULT 0`);
  addCol(db, `ALTER TABLE users ADD COLUMN onboarding_dismissed INTEGER NOT NULL DEFAULT 0`);
  addCol(db, `ALTER TABLE invoices ADD COLUMN is_sandbox INTEGER NOT NULL DEFAULT 0`);
  addCol(db, `ALTER TABLE invoices ADD COLUMN prev_status TEXT`);
  addCol(db, `ALTER TABLE invoices ADD COLUMN prev_promised_date TEXT`);
  addCol(db, `ALTER TABLE invoices ADD COLUMN is_baseline INTEGER NOT NULL DEFAULT 0`); // legacy, always 0 now
  db.exec(`CREATE TABLE IF NOT EXISTS baseline(id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL, due_date TEXT NOT NULL, paid_date TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  db.exec(`CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, client_id INTEGER, type TEXT NOT NULL, props TEXT NOT NULL DEFAULT '{}', utm_source TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  addCol(db, `ALTER TABLE outbox ADD COLUMN kind TEXT NOT NULL DEFAULT 'reminder'`);
  db.exec(`CREATE TABLE IF NOT EXISTS suppression(email_hash TEXT PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  db.exec(`CREATE TABLE IF NOT EXISTS password_resets(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at TEXT NOT NULL, used_at TEXT)`);
  db.exec(`CREATE TABLE IF NOT EXISTS alerts(id INTEGER PRIMARY KEY, kind TEXT NOT NULL, detail TEXT, resolved_at TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  db.exec(`CREATE TABLE IF NOT EXISTS health_log(id INTEGER PRIMARY KEY, ok INTEGER NOT NULL, detail TEXT, checked_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  return db;
}

/** Debtor business hours: Mon-Fri, 09:00-17:00 in the debtor's IANA timezone. */
export const BUSINESS_START = 9, BUSINESS_END = 17;
export function isBusinessHours(tz, now) {
  let parts;
  try { parts = new Intl.DateTimeFormat('en-US', { timeZone: tz || 'UTC', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(now)); }
  catch { parts = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(now)); }
  const wd = parts.find((p) => p.type === 'weekday').value; const h = Number(parts.find((p) => p.type === 'hour').value);
  return !['Sat', 'Sun'].includes(wd) && h >= BUSINESS_START && h < BUSINESS_END;
}

/** DB health check run before every batch. A failing check holds the whole batch. Override with healthFn for Postgres/Supabase. */
export function healthCheck(db) {
  try {
    if (process.env.FORCE_DB_DOWN === '1') throw new Error('forced down (FORCE_DB_DOWN=1)');
    const one = db.prepare('SELECT 1 AS x').get()?.x;
    const qc = db.prepare('PRAGMA quick_check').get();
    const ok = one === 1 && Object.values(qc)[0] === 'ok';
    const detail = ok ? 'ok' : 'quick_check failed';
    try { db.prepare('INSERT INTO health_log(ok,detail) VALUES(?,?)').run(ok ? 1 : 0, detail); } catch {}
    if (!ok) raiseAlert(db, 'db_health', detail);
    return { ok, detail };
  } catch (e) {
    try { db.prepare('INSERT INTO health_log(ok,detail) VALUES(0,?)').run(String(e.message)); } catch {}
    raiseAlert(db, 'db_health', String(e.message));
    return { ok: false, detail: String(e.message) };
  }
}

/** System mail (alerts, password reset) — FAKE OUTBOX ONLY, never delivered. */
export function fakeSystemEmail(db, to, subject, body) {
  const outFile = process.env.OUTBOX_FILE || path.join(process.cwd(), 'data', 'outbox.log');
  const now = new Date().toISOString();
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.appendFileSync(outFile, `=== FAKE SEND (not delivered, system) ${now} to ${to}\nSubject: ${subject}\n${body}\n\n`);
  try { db.prepare(`INSERT INTO outbox(reminder_id,user_id,to_email,subject,body,sent_at,kind) VALUES(0,0,?,?,?,?,'system')`).run(to, subject, body, now.slice(0, 10)); } catch {}
}
export const adminAlertEmail = () => process.env.ADMIN_ALERT_EMAIL || 'admin@example.com';
/** Records an alert row (if the DB is writable), and emails the admin via the fake outbox. Throttled: one open alert per kind. */
export function raiseAlert(db, kind, detail) {
  console.error(`[ALERT] ${kind}: ${detail} (batch held)`);
  let isNew = true;
  try {
    if (db.prepare('SELECT 1 FROM alerts WHERE kind=? AND resolved_at IS NULL').get(kind)) isNew = false;
    else db.prepare('INSERT INTO alerts(kind,detail) VALUES(?,?)').run(kind, detail);
  } catch {}
  if (isNew) fakeSystemEmail(db, adminAlertEmail(), `[Chaseless alert] ${kind}`, `Health check failed: ${detail}\nReminder batches are held until it recovers. Resolve in /admin.`);
  return isNew;
}
export function openAlerts(db) { return db.prepare('SELECT * FROM alerts WHERE resolved_at IS NULL ORDER BY id DESC').all(); }
export function resolveAlert(db, id) { db.prepare('UPDATE alerts SET resolved_at=CURRENT_TIMESTAMP WHERE id=?').run(id); }

/** Password reset: single-use token, 1h expiry, stored hashed. Email goes to the fake outbox only. */
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
/** The shared demo account (DEMO_EMAIL on a demo deploy) is read-only-safe: no password reset/change, no deletion, never admin. */
export const isProtectedDemoUser = (u) => !!u && (process.env.DEMO_RESET === '1' || process.env.VERCEL === '1') && !!process.env.DEMO_EMAIL && String(u.email).toLowerCase() === String(process.env.DEMO_EMAIL).trim().toLowerCase();
export function requestPasswordReset(db, email, baseUrl, now = Date.now()) {
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(String(email).toLowerCase().trim());
  if (!u || isProtectedDemoUser(u)) return null; // caller shows the same message either way
  const token = crypto.randomBytes(24).toString('hex');
  db.prepare('INSERT INTO password_resets(token_hash,user_id,expires_at) VALUES(?,?,?)').run(sha(token), u.id, new Date(now + 3600e3).toISOString());
  fakeSystemEmail(db, u.email, 'Reset your Chaseless password', `Reset link (valid 1 hour, single use): ${baseUrl || 'http://localhost:3000'}/reset/${token}\nIf you didn't ask for this, ignore this email.`);
  return token;
}
export function resetPassword(db, token, newPw, now = Date.now()) {
  if (!newPw || newPw.length < 8) return { ok: false, why: 'Password must be 8+ characters.' };
  const r = db.prepare('SELECT * FROM password_resets WHERE token_hash=?').get(sha(String(token)));
  if (!r || r.used_at || new Date(r.expires_at).getTime() < now) return { ok: false, why: 'This reset link is invalid or expired.' };
  if (isProtectedDemoUser(db.prepare('SELECT email FROM users WHERE id=?').get(r.user_id))) return { ok: false, why: 'The shared demo account cannot change its password.' };
  db.prepare('UPDATE users SET pw_hash=? WHERE id=?').run(hashPw(newPw), r.user_id);
  db.prepare('UPDATE password_resets SET used_at=? WHERE token_hash=?').run(new Date(now).toISOString(), r.token_hash);
  db.prepare('DELETE FROM sessions WHERE user_id=?').run(r.user_id);
  return { ok: true };
}

export const SESSION_TTL_DAYS = 7;
/** Returns the user for a session token, or null if missing/expired (expired sessions are deleted). */
// Stateless signed sessions (SESSION_SECRET set, used by the Vercel demo where every function has its own /tmp DB).
const sigOf = (body) => crypto.createHmac('sha256', process.env.SESSION_SECRET).update(body).digest('base64url');
function signedSession(db, userId, now = Date.now(), demo = false) {
  const u = db.prepare('SELECT email FROM users WHERE id=?').get(userId);
  const body = `s1.${Buffer.from(u.email).toString('base64url')}.${now}${demo ? '.d' : ''}`;
  return `${body}.${sigOf(body)}`;
}
function verifySigned(db, token, now) {
  const i = token.lastIndexOf('.'); const body = token.slice(0, i); const sig = token.slice(i + 1);
  const want = sigOf(body);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  const [, em, iat, d] = body.split('.');
  if (!(now - Number(iat) < SESSION_TTL_DAYS * 86400e3)) return null;
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(Buffer.from(em, 'base64url').toString());
  if (!u) return null;
  return d === 'd' || isProtectedDemoUser(u) ? { ...u, is_admin: 0, demo_session: 1 } : u;
}
export function sessionUser(db, token, now = Date.now()) {
  if (!token) return null;
  if (process.env.SESSION_SECRET && String(token).startsWith('s1.')) return verifySigned(db, String(token), now);
  const s = db.prepare('SELECT * FROM sessions WHERE token=?').get(token);
  if (!s) return null;
  const created = new Date(String(s.created_at).replace(' ', 'T') + (String(s.created_at).includes('Z') ? '' : 'Z')).getTime();
  if (!(now - created < SESSION_TTL_DAYS * 86400e3)) { db.prepare('DELETE FROM sessions WHERE token=?').run(token); return null; }
  return db.prepare('SELECT * FROM users WHERE id=?').get(s.user_id) || null;
}
/** Deletes all of a client's data (GDPR erasure) and logs an anonymous account_deleted event. */
export function deleteAccount(db, userId) {
  if (isProtectedDemoUser(db.prepare('SELECT email FROM users WHERE id=?').get(userId))) return { ok: false, why: 'The shared demo account cannot be deleted.' };
  const u = db.prepare('SELECT plan FROM users WHERE id=?').get(userId);
  if (!u) return false;
  db.transaction(() => {
    db.prepare('DELETE FROM outbox WHERE user_id=?').run(userId);
    db.prepare('DELETE FROM reminders WHERE invoice_id IN (SELECT id FROM invoices WHERE user_id=?)').run(userId);
    for (const t of ['invoices', 'optouts', 'sessions', 'password_resets']) db.prepare(`DELETE FROM ${t} WHERE user_id=?`).run(userId);
    db.prepare('DELETE FROM events WHERE client_id=?').run(userId);
    db.prepare('DELETE FROM baseline WHERE client_id=?').run(userId);
    for (const [t, c] of [['digest_links', 'client_id'], ['debtor_prefs', 'client_id'], ['draft_proposals', 'client_id']]) { try { db.prepare(`DELETE FROM ${t} WHERE ${c}=?`).run(userId); } catch {} }
    db.prepare('DELETE FROM users WHERE id=?').run(userId);
    logEvent(db, null, 'account_deleted', { plan: u.plan });
  })();
  return true;
}

export const PLAN_CAPS = { pilot: 10, starter: 50, growth: Infinity }; // approved split: 10 / 50 / unlimited
export function activeInvoiceCount(db, userId) {
  return db.prepare(`SELECT COUNT(*) c FROM invoices WHERE user_id=? AND is_baseline=0 AND status IN ('open','replied','promised')`).get(userId).c;
}

export const EVENT_TYPES = ['landing_view','invoice_paid_undone','pricing_view','waitlist_signup','checkout_started','checkout_paid','onboarding_started','domain_verified','invoices_imported','first_batch_approved','reminder_drafted','reminder_edited','reminder_approved','reminder_sent','email_bounced','spam_complaint','opt_out','debtor_replied','promise_to_pay','invoice_paid','client_cancelled','account_deleted','copilot_opened','copilot_query','llm_tokens','card_shown','card_action','why_viewed','debtor_pref','draft_firmer','onboarding_step','sandbox_loaded','sandbox_cleared','digest_viewed','draft_proposed','draft_confirmed','copilot_llm_opt_in'];
/** First-party event log. No cookies or client IDs for anonymous visitors; client_id only for signed-in clients. */
export function logEvent(db, clientId, type, props = {}, utmSource = null) {
  if (!EVENT_TYPES.includes(type)) throw new Error(`unknown event ${type}`);
  db.prepare('INSERT INTO events(client_id,type,props,utm_source) VALUES(?,?,?,?)').run(clientId ?? null, type, JSON.stringify(props), utmSource);
}
export const BOUNCE_LIMIT = 0.02, SPAM_LIMIT = 0.001;
export function deliveryRates(db, clientId) {
  const c = (t) => db.prepare('SELECT COUNT(*) c FROM events WHERE client_id=? AND type=?').get(clientId, t).c;
  const sent = c('reminder_sent'), bounces = c('email_bounced'), spam = c('spam_complaint');
  return { sent, bounces, spam, bounceRate: sent ? bounces / sent : 0, spamRate: sent ? spam / sent : 0 };
}
/** Auto-pause a client when bounces > 2% or spam complaints > 0.1% of sent. */
export function checkAutoPause(db, clientId) {
  const r = deliveryRates(db, clientId);
  let why = null;
  if (r.bounceRate > BOUNCE_LIMIT) why = `bounce rate ${(r.bounceRate * 100).toFixed(2)}% > 2%`;
  else if (r.spamRate > SPAM_LIMIT) why = `spam complaint rate ${(r.spamRate * 100).toFixed(2)}% > 0.1%`;
  if (why) db.prepare('UPDATE users SET paused=1, pause_reason=? WHERE id=?').run(why, clientId);
  return { paused: !!why, why, ...r };
}
/** Bounces/complaints would come from the email provider webhook; locally they are simulated (fake outbox never bounces). */
export function recordDeliveryIssue(db, clientId, kind, email) {
  logEvent(db, clientId, kind === 'spam' ? 'spam_complaint' : 'email_bounced', { email });
  return checkAutoPause(db, clientId);
}
export function setPaused(db, clientId, paused, reason = null) { db.prepare('UPDATE users SET paused=?, pause_reason=? WHERE id=?').run(paused ? 1 : 0, paused ? reason : null, clientId); }
export function setPlan(db, clientId, plan) { if (!['pilot', 'starter', 'growth'].includes(plan)) throw new Error('bad plan'); db.prepare('UPDATE users SET plan=? WHERE id=?').run(plan, clientId); }

export function editDraft(db, userId, reminderId, subject, body) {
  const r = db.prepare(`SELECT r.*, i.optout_token FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE r.id=? AND i.user_id=? AND r.status='draft'`).get(reminderId, userId);
  if (!r) return false;
  if (!body.includes(`/optout/${r.optout_token}`)) body += `\n\n--\nDon't want these reminders? Opt out: ${r.body.match(/https?:\S*\/optout\/\S+/)?.[0] || ''}`;
  if (subject === r.subject && body === r.body) return true;
  db.prepare('UPDATE reminders SET subject=?, body=?, edited=1 WHERE id=?').run(subject, body, reminderId);
  logEvent(db, userId, 'reminder_edited', { reminder_id: reminderId });
  return true;
}

/** Days-to-pay (paid_date - due_date): imported historical baseline vs invoices paid after Chaseless reminders. */
export function daysToPay(db, userId) {
  const avg = (where) => { const r = db.prepare(`SELECT AVG(julianday(paid_date) - julianday(due_date)) a, COUNT(*) n FROM invoices i WHERE user_id=? AND status='paid' AND paid_date IS NOT NULL AND ${where}`).get(userId); return { avg: r.n ? Math.round(r.a * 10) / 10 : null, n: r.n }; };
  const b = db.prepare('SELECT AVG(julianday(paid_date) - julianday(due_date)) a, COUNT(*) n FROM baseline WHERE client_id=?').get(userId);
  return { baseline: { avg: b.n ? Math.round(b.a * 10) / 10 : null, n: b.n }, afterChase: avg(`is_baseline=0 AND EXISTS (SELECT 1 FROM reminders r WHERE r.invoice_id=i.id AND r.status='sent')`) };
}
/** Optional baseline: historical (due_date, paid_date) pairs only — no names, emails or amounts. Own table. */
export function importBaseline(db, userId, text) {
  const lines = String(text).split(/\r?\n/).filter((l) => l.trim());
  const errors = []; let imported = 0;
  const start = lines.length && /due/i.test(lines[0]) ? 1 : 0;
  const hdr = start ? splitCsvLine(lines[0]).map((h) => h.toLowerCase()) : ['due_date', 'paid_date'];
  if (hdr.some((h) => !['due_date', 'paid_date'].includes(h))) return { imported: 0, errors: ['Baseline accepts only two columns: due_date,paid_date (no names, emails or amounts).'] };
  const di = hdr.indexOf('due_date'), pi = hdr.indexOf('paid_date');
  const ins = db.prepare('INSERT INTO baseline(client_id,due_date,paid_date) VALUES(?,?,?)');
  for (let i = start; i < lines.length; i++) {
    const c = splitCsvLine(lines[i]);
    if (c.length !== 2 || isNaN(Date.parse(c[di])) || isNaN(Date.parse(c[pi]))) { errors.push(`Line ${i + 1}: needs a valid due_date and paid_date`); continue; }
    ins.run(userId, iso(c[di]), iso(c[pi])); imported++;
  }
  return { imported, errors };
}
export function clearBaseline(db, userId) { db.prepare('DELETE FROM baseline WHERE client_id=?').run(userId); }

export function adminOverview(db) {
  const users = db.prepare(`SELECT u.id,u.email,u.brand,u.plan,u.paused,u.pause_reason,u.created_at,
    (SELECT COUNT(*) FROM invoices i WHERE i.user_id=u.id) invoices,
    (SELECT COUNT(*) FROM outbox o WHERE o.user_id=u.id) sent,
    (SELECT COUNT(*) FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=u.id AND r.status='draft') drafts
    FROM users u ORDER BY u.id`).all();
  const waitlist = db.prepare('SELECT * FROM waitlist ORDER BY id DESC').all();
  const health = db.prepare('SELECT * FROM health_log ORDER BY id DESC LIMIT 10').all();
  const optouts = db.prepare('SELECT COUNT(*) c FROM optouts').get().c;
  for (const u of users) Object.assign(u, deliveryRates(db, u.id));
  const funnel = db.prepare('SELECT type, COUNT(*) n FROM events GROUP BY type ORDER BY type').all();
  return { users, waitlist, health, optouts, funnel };
}

export const iso = (d) => new Date(d).toISOString().slice(0, 10);
export const addDays = (d, n) => iso(new Date(iso(d) + 'T00:00:00Z').getTime() + n * DAY);
export const daysBetween = (a, b) => Math.round((new Date(iso(b)).getTime() - new Date(iso(a)).getTime()) / DAY);

export function hashPw(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex');
}
export function checkPw(pw, stored) {
  const [salt, h] = stored.split(':');
  const x = crypto.scryptSync(pw, salt, 32).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(x), Buffer.from(h));
}
export function createUser(db, email, pw, brand) {
  const r = db.prepare('INSERT INTO users(email,pw_hash,brand) VALUES(?,?,?)').run(email.toLowerCase().trim(), hashPw(pw), brand || 'Your business');
  return Number(r.lastInsertRowid);
}
export function createSession(db, userId, opts = {}) {
  if (process.env.SESSION_SECRET) return signedSession(db, userId, Date.now(), !!opts.demo);
  const t = crypto.randomBytes(24).toString('hex');
  db.prepare('INSERT INTO sessions(token,user_id) VALUES(?,?)').run(t, userId);
  return t;
}

function splitCsvLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur); return out.map((s) => s.trim());
}
/** CSV columns: debtor_name,debtor_email,invoice_no,amount,currency,due_date */
const hdr0 = (l) => (l ? splitCsvLine(l).map((h) => h.toLowerCase()) : []);
export function importCsv(db, userId, text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const errors = []; let imported = 0;
  if (!lines.length) return { imported, errors: ['Empty file'] };
  const hasHeader = /name/i.test(lines[0]) && /email/i.test(lines[0]);
  const start = hasHeader ? 1 : 0;
  const DEF = ['debtor_name', 'debtor_email', 'invoice_no', 'amount', 'currency', 'due_date', 'debtor_tz', 'notes'];
  if (hdr0(lines[0]).includes('paid_date')) return { imported: 0, errors: ['This import is for unpaid invoices only. Remove the paid_date column; add past payments on the "Set your baseline" page instead.'] };
  const hdr = hasHeader ? splitCsvLine(lines[0]).map((h) => h.toLowerCase()) : DEF;
  const col = (cells, k) => { const i = hdr.indexOf(k); return i >= 0 ? cells[i] : undefined; };
  const ins = db.prepare('INSERT OR IGNORE INTO invoices(user_id,debtor_name,debtor_email,invoice_no,amount,currency,due_date,optout_token,debtor_tz,notes) VALUES(?,?,?,?,?,?,?,?,?,?)');
  const user = db.prepare('SELECT plan FROM users WHERE id=?').get(userId);
  const plan = user?.plan || 'starter'; const cap = PLAN_CAPS[plan] ?? PLAN_CAPS.starter;
  const newActive = lines.slice(start).filter((l) => { const c = splitCsvLine(l); return !db.prepare('SELECT 1 FROM invoices WHERE user_id=? AND invoice_no=?').get(userId, col(c, 'invoice_no') || ''); }).length;
  const current = activeInvoiceCount(db, userId);
  if (current + newActive > cap) return { imported: 0, errors: [`Plan limit: your ${plan} plan allows ${cap} active invoices. You have ${current} and this file adds ${newActive}. Nothing was imported — remove ${current + newActive - cap} row(s), mark invoices paid, or upgrade.`], capBlocked: true };
  for (let i = start; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    const [name, email, no, amount, cur, due, tz, notes] = DEF.map((k) => col(cells, k));
    const amt = Number(amount);
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || '') || !no || !isFinite(amt) || amt <= 0 || !/^[A-Za-z]{3}$/.test(cur || '') || isNaN(Date.parse(due))) {
      errors.push(`Line ${i + 1}: invalid row`); continue;
    }
    const r = ins.run(userId, name, email.toLowerCase(), no, amt, cur.toUpperCase(), iso(due), crypto.randomBytes(16).toString('hex'), tz || 'UTC', notes ? String(notes).slice(0, 500) : null);
    if (r.changes) imported++; else errors.push(`Line ${i + 1}: duplicate invoice ${no}`);
  }
  if (imported) {
    const o = db.prepare(`SELECT COALESCE(SUM(amount),0) s FROM invoices WHERE user_id=? AND status='open' AND is_baseline=0 AND due_date < ?`).get(userId, iso(Date.now())).s;
    logEvent(db, userId, 'invoices_imported', { count: imported, total_overdue: o });
  }
  return { imported, errors };
}

export const TONES = ['warm', 'neutral', 'direct'];
export function templateDraft(inv, brand, stage, baseUrl, tone = 'neutral') {
  const amt = `${inv.currency} ${Number(inv.amount).toFixed(2)}`;
  const optout = `${baseUrl || 'http://localhost:3000'}/optout/${inv.optout_token}`;
  const when = stage < 0 ? `is due on ${inv.due_date}` : `was due on ${inv.due_date} (${stage} days ago)`;
  const label = stage < 0 ? 'upcoming' : stage <= 3 ? 'friendly reminder' : stage <= 10 ? 'follow-up' : 'second follow-up';
  const subject = `Invoice ${inv.invoice_no} from ${brand} — ${label}`;
  const ask = stage < 0 ? 'Just a quick heads-up so it is on your radar.'
    : stage <= 10 ? 'If it has already been paid, please ignore this and thank you. If not, could you let us know when we can expect payment?'
    : 'We would appreciate it if you could settle this or reply with an expected payment date, so we can keep things on track.';
  const open = tone === 'warm' ? 'I hope all is well. ' : '';
  const ask2 = tone === 'direct' && stage >= 0 ? 'Please confirm when payment will be made.' : ask;
  const body = `Hi ${inv.debtor_name},\n\n${open}Invoice ${inv.invoice_no} for ${amt} ${when}. ${ask2}\n\n${tone === 'warm' ? 'Many thanks' : 'Thanks'},\n${brand}\n\n--\nDon't want these reminders? Opt out: ${optout}`;
  return { subject, body };
}
// Drafts are rule-based templates only. (The former OpenAI rewriting path was removed: Gemini is the only approved provider.)
async function draftFor(inv, brand, stage, baseUrl, tone) {
  return templateDraft(inv, brand, stage, baseUrl, tone);
}

/** Create a draft for the latest stage that is due for each open invoice. Never sends. */
export async function runScheduler(db, userId, today, baseUrl) {
  today = iso(today || Date.now());
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(userId);
  const invs = db.prepare(`SELECT * FROM invoices WHERE user_id=? AND status='open'`).all(userId);
  const opted = new Set(db.prepare('SELECT debtor_email FROM optouts WHERE user_id=?').all(userId).map((r) => r.debtor_email));
  let created = 0;
  for (const inv of invs) {
    if (opted.has(inv.debtor_email) || isSuppressed(db, inv.debtor_email)) continue;
    const due = STAGES.filter((s) => addDays(inv.due_date, s) <= today);
    if (!due.length) continue;
    const latest = due[due.length - 1];
    const existing = db.prepare('SELECT stage FROM reminders WHERE invoice_id=?').all(inv.id).map((r) => r.stage);
    if (existing.includes(latest)) continue;
    db.prepare(`UPDATE reminders SET status='skipped', note='superseded by later stage' WHERE invoice_id=? AND status IN ('draft','approved')`).run(inv.id);
    for (const s of due) if (s !== latest && !existing.includes(s))
      db.prepare(`INSERT INTO reminders(invoice_id,stage,scheduled_date,status,subject,body,note) VALUES(?,?,?,'skipped','','','missed window')`).run(inv.id, s, addDays(inv.due_date, s));
    const d = await draftFor(inv, user.brand, latest, baseUrl, user.tone || 'neutral');
    db.prepare(`INSERT INTO reminders(invoice_id,stage,scheduled_date,subject,body) VALUES(?,?,?,?,?)`).run(inv.id, latest, addDays(inv.due_date, latest), d.subject, d.body);
    logEvent(db, userId, 'reminder_drafted', { invoice_id: inv.id, stage: latest });
    created++;
  }
  return { created };
}

/** Global suppression list: SHA-256 of the lowercased debtor email. Not tied to a client, so it survives account deletion. */
export const emailHash = (e) => crypto.createHash('sha256').update(String(e).trim().toLowerCase()).digest('hex');
export function isSuppressed(db, email) { return !!db.prepare('SELECT 1 FROM suppression WHERE email_hash=?').get(emailHash(email)); }
export function suppress(db, email) { db.prepare('INSERT OR IGNORE INTO suppression(email_hash) VALUES(?)').run(emailHash(email)); }

export function lastSentToDebtor(db, userId, email) {
  return db.prepare('SELECT MAX(sent_at) m FROM outbox WHERE user_id=? AND to_email=?').get(userId, email)?.m || null;
}
function blockReason(db, userId, inv, today) {
  if (inv.status !== 'open') return `invoice is ${inv.status}`;
  if (db.prepare('SELECT 1 FROM optouts WHERE user_id=? AND debtor_email=?').get(userId, inv.debtor_email) || isSuppressed(db, inv.debtor_email)) return 'debtor opted out';
  const last = lastSentToDebtor(db, userId, inv.debtor_email);
  if (last && daysBetween(last, today) < MIN_GAP_DAYS) return `debtor last emailed ${last} (5-day gap)`;
  return null;
}
function fakeSend(db, userId, rem, inv, today) {
  const outFile = process.env.OUTBOX_FILE || path.join(process.cwd(), 'data', 'outbox.log');
  db.prepare('INSERT INTO outbox(reminder_id,user_id,to_email,subject,body,sent_at) VALUES(?,?,?,?,?,?)').run(rem.id, userId, inv.debtor_email, rem.subject, rem.body, today);
  db.prepare(`UPDATE reminders SET status='sent', sent_at=?, note=NULL WHERE id=?`).run(today, rem.id);
  logEvent(db, userId, 'reminder_sent', { reminder_id: rem.id, stage: rem.stage });
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.appendFileSync(outFile, `=== FAKE SEND (not delivered) ${today} to ${inv.debtor_email}\nSubject: ${rem.subject}\n${rem.body}\n\n`);
}
/** items: [{reminderId, stillUnpaid}] — only drafts with the tick are approved; then approved ones are dispatched. */
export function approveBatch(db, userId, items, today, opts = {}) {
  today = iso(today || Date.now());
  const rejected = [];
  for (const it of items) {
    const rem = db.prepare(`SELECT r.* FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE r.id=? AND i.user_id=?`).get(it.reminderId, userId);
    if (!rem || rem.status !== 'draft') { rejected.push({ id: it.reminderId, why: 'not a pending draft' }); continue; }
    if (!it.stillUnpaid) { rejected.push({ id: rem.id, why: '"still unpaid" not ticked' }); continue; }
    if (!db.prepare(`SELECT 1 FROM events WHERE client_id=? AND type='reminder_approved'`).get(userId)) logEvent(db, userId, 'first_batch_approved', {});
    db.prepare(`UPDATE reminders SET status='approved', approved_at=? WHERE id=?`).run(today, rem.id);
    logEvent(db, userId, 'reminder_approved', { reminder_id: rem.id });
  }
  return { rejected, ...dispatchApproved(db, userId, today, opts) };
}
/** Sends approved reminders that pass the rules; the only path into the outbox. */
export function dispatchApproved(db, userId, today, opts = {}) {
  today = iso(today || Date.now());
  const sent = []; const held = [];
  const h = (opts.healthFn || healthCheck)(db);
  if (!h.ok) { if (opts.healthFn) raiseAlert(db, 'db_health', h.detail); return { sent, held: [], healthy: false, healthDetail: h.detail }; }
  const cl = db.prepare('SELECT paused, pause_reason FROM users WHERE id=?').get(userId);
  if (cl?.paused) return { sent, held: [], healthy: true, paused: true, pauseReason: cl.pause_reason };
  const rows = db.prepare(`SELECT r.* FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status='approved' ORDER BY r.id`).all(userId);
  for (const rem of rows) {
    const inv = db.prepare('SELECT * FROM invoices WHERE id=?').get(rem.invoice_id);
    let why = blockReason(db, userId, inv, today);
    if (!why && opts.now && !isBusinessHours(inv.debtor_tz, opts.now)) why = `outside debtor business hours (${inv.debtor_tz})`;
    if (why) {
      const final = inv.status !== 'open' || why === 'debtor opted out';
      db.prepare(`UPDATE reminders SET status=?, note=? WHERE id=?`).run(final ? 'skipped' : 'approved', why, rem.id);
      held.push({ id: rem.id, why }); continue;
    }
    fakeSend(db, userId, rem, inv, today); sent.push(rem.id);
  }
  return { sent, held, healthy: true };
}

/** Stop rules are manual: the client marks paid/replied/promised in the dashboard. No inbound reply parsing.
 * promisedDate is stored only for clients on the Growth plan. */
/** Background sender: retries approved-but-held reminders for every client (fake outbox only).
 * Each client's batch still goes through the health check, pause, opt-out/suppression, stop rules, 5-day cap and debtor business hours. */
export function dispatchAllHeld(db, now = new Date().toISOString()) {
  if (process.env.SENDER_DISABLED === '1' || process.env.VERCEL === '1') return { clients: 0, sent: 0, held: 0, healthy: true, disabled: true };
  const ids = db.prepare(`SELECT DISTINCT i.user_id FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE r.status='approved'`).all().map((r) => r.user_id);
  const out = { clients: ids.length, sent: 0, held: 0, healthy: true };
  for (const uid of ids) {
    const r = dispatchApproved(db, uid, iso(now), { now });
    if (r.healthy === false) { out.healthy = false; break; }
    out.sent += r.sent.length; out.held += r.held.length;
  }
  return out;
}

// Undo of the last status change (e.g. "Mark paid"): restores the PREVIOUS status, promised_date and the reminder
// drafts that change skipped (with their own previous status), never a blanket 'open'.
export function revertInvoiceStatus(db, userId, invoiceId) {
  const inv = db.prepare('SELECT * FROM invoices WHERE id=? AND user_id=?').get(invoiceId, userId);
  if (!inv) return false;
  if (!inv.prev_status || inv.prev_status === inv.status) return { ok: false, why: 'Nothing to undo.' };
  const active = (st) => ['open', 'replied', 'promised'].includes(st);
  if (active(inv.prev_status) && !active(inv.status)) {
    const plan = db.prepare('SELECT plan FROM users WHERE id=?').get(userId)?.plan; const cap = PLAN_CAPS[plan] ?? PLAN_CAPS.starter;
    if (activeInvoiceCount(db, userId) >= cap) return { ok: false, why: `Plan limit: your ${plan} plan allows ${cap} active invoices.` };
  }
  db.transaction(() => {
    db.prepare('UPDATE invoices SET status=prev_status, promised_date=prev_promised_date, paid_date=CASE WHEN prev_status=\'paid\' THEN paid_date ELSE NULL END, prev_status=NULL, prev_promised_date=NULL WHERE id=? AND user_id=?').run(invoiceId, userId);
    const tag = `stopped: ${inv.status}; was `;
    for (const r of db.prepare(`SELECT id, note FROM reminders WHERE invoice_id=? AND status='skipped' AND note LIKE ?`).all(invoiceId, tag + '%'))
      db.prepare('UPDATE reminders SET status=?, note=NULL WHERE id=?').run(r.note.slice(tag.length) === 'approved' ? 'approved' : 'draft', r.id);
  })();
  logEvent(db, userId, 'invoice_paid_undone', { invoice_id: invoiceId, from: inv.status, restored: inv.prev_status });
  return { ok: true, status: inv.prev_status };
}
export const undoPaid = (db, userId, invoiceId) => {
  const inv = db.prepare('SELECT status FROM invoices WHERE id=? AND user_id=?').get(invoiceId, userId);
  return inv && inv.status !== 'paid' ? { ok: false, why: 'Nothing to undo.' } : revertInvoiceStatus(db, userId, invoiceId);
};
export function setInvoiceStatus(db, userId, invoiceId, status, opts = {}) {
  if (status === 'undo_paid') return undoPaid(db, userId, invoiceId);
  if (status === 'revert') return revertInvoiceStatus(db, userId, invoiceId);
  if (!['open', 'paid', 'replied', 'promised'].includes(status)) throw new Error('bad status');
  const inv = db.prepare('SELECT * FROM invoices WHERE id=? AND user_id=?').get(invoiceId, userId);
  if (!inv) return false;
  const plan = db.prepare('SELECT plan FROM users WHERE id=?').get(userId)?.plan;
  if (status === 'open' && inv.status === 'paid') {
    const cap = PLAN_CAPS[plan] ?? PLAN_CAPS.starter;
    if (activeInvoiceCount(db, userId) >= cap) return { ok: false, why: `Plan limit: your ${plan} plan allows ${cap} active invoices.` };
  }
  const pd = status === 'promised' && plan === 'growth' && opts.promisedDate && !isNaN(Date.parse(opts.promisedDate)) ? iso(opts.promisedDate) : null;
  const today = iso(opts.today || Date.now());
  db.prepare('UPDATE invoices SET status=?, promised_date=?, paid_date=?, prev_status=?, prev_promised_date=? WHERE id=? AND user_id=?').run(status, pd, status === 'paid' ? today : null, inv.status !== status ? inv.status : inv.prev_status, inv.status !== status ? inv.promised_date : inv.prev_promised_date, invoiceId, userId);
  if (status === 'paid') logEvent(db, userId, 'invoice_paid', { invoice_id: invoiceId, days_overdue_at_payment: Math.max(0, daysBetween(inv.due_date, today)), after_chase: !!db.prepare(`SELECT 1 FROM reminders WHERE invoice_id=? AND status='sent'`).get(invoiceId) });
  if (status === 'replied') logEvent(db, userId, 'debtor_replied', { invoice_id: invoiceId });
  if (status === 'promised') logEvent(db, userId, 'promise_to_pay', { invoice_id: invoiceId, promised_date: pd });
  if (status !== 'open') db.prepare(`UPDATE reminders SET note=? || status, status='skipped' WHERE invoice_id=? AND status IN ('draft','approved')`).run(`stopped: ${status}; was `, invoiceId);
}
export function optOut(db, token) {
  const inv = db.prepare('SELECT * FROM invoices WHERE optout_token=?').get(token);
  if (!inv) return false;
  const r0 = db.prepare('INSERT OR IGNORE INTO optouts(user_id,debtor_email) VALUES(?,?)').run(inv.user_id, inv.debtor_email);
  suppress(db, inv.debtor_email);
  if (r0.changes) logEvent(db, inv.user_id, 'opt_out', {});
  db.prepare(`UPDATE reminders SET status='skipped', note='opted out' WHERE status IN ('draft','approved') AND invoice_id IN (SELECT id FROM invoices WHERE user_id=? AND debtor_email=?)`).run(inv.user_id, inv.debtor_email);
  return true;
}

export function stageLabel(inv, today) {
  if (inv.status === 'replied') return 'marked replied';
  if (inv.status === 'promised') return 'marked promised';
  if (inv.status === 'paid') return 'marked paid';
  if (inv.status !== 'open') return inv.status;
  const d = daysBetween(inv.due_date, today);
  if (d < 0) return 'not yet due';
  if (d < 10) return '0-9 days overdue';
  if (d < 21) return '10-20 days overdue';
  if (d < 35) return '21-34 days overdue';
  return '35+ days overdue';
}
export function dashboard(db, userId, today) {
  today = iso(today || Date.now());
  const invoices = db.prepare('SELECT * FROM invoices WHERE user_id=? ORDER BY due_date').all(userId);
  const overdue = {}; const byStage = {}; let paid = 0;
  for (const i of invoices) {
    if (i.status === 'paid' && !i.is_baseline) paid++;
    if (i.status === 'open' && i.due_date < today) overdue[i.currency] = (overdue[i.currency] || 0) + i.amount;
    const s = stageLabel(i, today); byStage[s] = (byStage[s] || 0) + 1;
  }
  const drafts = db.prepare(`SELECT COUNT(*) c FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status='draft'`).get(userId).c;
  return { invoices, overdue, byStage, paid, drafts, daysToPay: daysToPay(db, userId) };
}
