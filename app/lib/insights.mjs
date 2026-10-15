// Later-batch contract functions. Simple rule-based implementations from the client's own data; TODOs marked.
import { iso, addDays, daysBetween, daysToPay } from './core.mjs';
import crypto from 'node:crypto';

export const FORECAST_LABEL = 'A range, not a promise: based on your clients\' past payment timing and their promises.';
export const LOW_WEIGHT = { debtor_history: 0.5, client_baseline: 0.4, default: 0.25 };
export const DEFAULT_LATE_DAYS = 21; // used when there is no debtor history and no baseline
/** Expected pay date for one open invoice: promise date, else due + debtor's avg days late, else client baseline, else default. */
export function expectedPayDate(db, clientId, inv, today) {
  const t = iso(today);
  if (inv.status === 'promised' && inv.promised_date) return { date: inv.promised_date < t ? t : inv.promised_date, source: 'promise', spread: 3 };
  const h = db.prepare(`SELECT AVG(julianday(paid_date)-julianday(due_date)) a, COUNT(*) n FROM invoices WHERE user_id=? AND debtor_email=? AND status='paid' AND paid_date IS NOT NULL`).get(clientId, inv.debtor_email);
  let late, source;
  if (h.n) { late = Math.max(0, h.a); source = 'debtor_history'; }
  else { const b = daysToPay(db, clientId); late = b.afterChase.avg ?? b.baseline.avg; source = late == null ? 'default' : 'client_baseline'; if (late == null) late = DEFAULT_LATE_DAYS; }
  let exp = addDays(inv.due_date, Math.round(late));
  if (exp < t) exp = addDays(t, 7); // already later than usual: assume a week out
  return { date: exp, source, spread: source === 'default' ? 14 : 7 };
}
/** Contract: getForecast(clientId) -> one range per currency for the rest of THIS month.
 * low = promises dated this month (if kept) + a probability-weighted floor for invoices expected this month
 *   (LOW_WEIGHT by source), so it is not 0 when money is realistically coming; expected = low + invoices whose expected date is this month;
 * high = expected + other open invoices that could land this month (early end of their window). */
export function getForecast(db, clientId, today = Date.now()) {
  const t = iso(today); const monthEnd = iso(new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7), 0)));
  const inv = db.prepare(`SELECT * FROM invoices WHERE user_id=? AND status IN ('open','promised','replied')`).all(clientId);
  const by = {};
  for (const i of inv) {
    const e = expectedPayDate(db, clientId, i, t); const c = (by[i.currency] ||= { low: 0, expected: 0, high: 0 });
    const early = addDays(e.date, -e.spread);
    if (e.source === 'promise' && e.date <= monthEnd) { c.low += i.amount; c.expected += i.amount; c.high += i.amount; }
    else if (e.date <= monthEnd) { c.low += i.amount * (LOW_WEIGHT[e.source] ?? 0.25); c.expected += i.amount; c.high += i.amount; }
    else if (early <= monthEnd) c.high += i.amount;
  }
  return Object.entries(by).filter(([, v]) => v.high > 0).map(([currency, v]) => ({ date: monthEnd, currency, low: Math.round(v.low), expected: Math.round(v.expected), high: Math.round(v.high) }));
}
export function getForecastMeta(db, clientId, today = Date.now()) {
  const t = iso(today);
  const inv = db.prepare(`SELECT * FROM invoices WHERE user_id=? AND status IN ('open','promised','replied')`).all(clientId);
  return { label: FORECAST_LABEL, basis: inv.map((i) => { const e = expectedPayDate(db, clientId, i, t); return { invoiceId: i.id, debtor: i.debtor_name, source: e.source, expectedDate: e.date, earlyDate: addDays(e.date, -e.spread), lateDate: addDays(e.date, e.spread) }; }) };
}

export function getClientHealth(db, clientId, today = Date.now()) {
  const t = iso(today);
  const debtors = db.prepare(`SELECT debtor_name, debtor_email FROM invoices WHERE user_id=? GROUP BY debtor_email`).all(clientId);
  return debtors.map((d) => {
    const rows = db.prepare('SELECT * FROM invoices WHERE user_id=? AND debtor_email=?').all(clientId, d.debtor_email);
    const reasons = []; let score = 100;
    const open = rows.filter((r) => r.status !== 'paid');
    const maxLate = Math.max(0, ...open.map((r) => daysBetween(r.due_date, t)));
    if (maxLate > 0) { score -= Math.min(50, maxLate); reasons.push(`Oldest open invoice ${maxLate} days overdue`); }
    const broken = rows.filter((r) => r.status === 'promised' && r.promised_date && r.promised_date < t).length;
    if (broken) { score -= 20 * broken; reasons.push(`${broken} missed promise date${broken > 1 ? 's' : ''}`); }
    const paidLate = rows.filter((r) => r.status === 'paid' && r.paid_date).map((r) => daysBetween(r.due_date, r.paid_date));
    if (paidLate.length) { const avg = paidLate.reduce((a, b) => a + b, 0) / paidLate.length; if (avg > 7) { score -= Math.min(20, Math.round(avg / 2)); } reasons.push(`Paid ${paidLate.length} before, avg ${Math.round(avg)} days after due`); }
    score = Math.max(0, Math.min(100, score));
    return { debtor: d.debtor_name, score, band: score >= 75 ? 'good' : score >= 45 ? 'watch' : 'risk', reasons };
  }).sort((a, b) => a.score - b.score);
}

export function getDebtorTimeline(db, clientId, debtor) {
  const inv = db.prepare('SELECT * FROM invoices WHERE user_id=? AND (debtor_name=? OR debtor_email=?)').all(clientId, debtor, String(debtor).toLowerCase());
  const out = [];
  for (const i of inv) {
    out.push({ at: i.due_date, type: 'due', label: `${i.invoice_no} due (${i.currency} ${i.amount.toFixed(2)})` });
    for (const r of db.prepare('SELECT * FROM reminders WHERE invoice_id=?').all(i.id)) {
      if (r.sent_at) out.push({ at: r.sent_at, type: 'reminder_sent', label: `Reminder (stage ${r.stage > 0 ? '+' : ''}${r.stage}d) sent to fake outbox` });
      else if (r.status === 'draft') out.push({ at: r.scheduled_date, type: 'draft', label: `Draft waiting for approval (stage ${r.stage}d)` });
    }
    if (i.status === 'promised') out.push({ at: i.promised_date || i.due_date, type: 'promise', label: `Promised${i.promised_date ? ' for ' + i.promised_date : ''}` });
    if (i.status === 'replied') out.push({ at: i.due_date, type: 'replied', label: 'Marked replied' });
    if (i.status === 'paid' && i.paid_date) out.push({ at: i.paid_date, type: 'paid', label: `${i.invoice_no} marked paid` });
  }
  return out.sort((a, b) => a.at.localeCompare(b.at));
}

export function getWins(db, clientId) {
  return db.prepare(`SELECT invoice_no, debtor_name, amount, currency, status, paid_date, promised_date FROM invoices WHERE user_id=? AND (status='paid' OR (status='promised' AND promised_date IS NOT NULL))`).all(clientId)
    .map((r) => ({ at: r.status === 'paid' ? r.paid_date : r.promised_date, type: r.status === 'paid' ? 'paid' : 'promise', amount: r.amount, currency: r.currency, debtor: r.debtor_name }))
    .filter((w) => w.at).sort((a, b) => b.at.localeCompare(a.at));
}

/** Streak counts reviews (card actions except approve, why views) and mark-paid; never approvals (spec v1.1a). Weekends skipped. One freeze/month. */
export function getStreak(db, clientId, today = Date.now()) {
  const rows = db.prepare(`SELECT DISTINCT date(created_at) d FROM events WHERE client_id=? AND (type IN ('why_viewed','invoice_paid') OR (type='card_action' AND json_extract(props,'$.action')!='approve')) ORDER BY d DESC`).all(clientId).map((r) => r.d);
  const set = new Set(rows); let days = 0; let d = iso(today); let freeze = true;
  if (!set.has(d)) d = addDays(d, -1);
  for (let i = 0; i < 400; i++) {
    const wd = new Date(d + 'T00:00:00Z').getUTCDay();
    if (wd === 0 || wd === 6) { d = addDays(d, -1); continue; }
    if (set.has(d)) days++; else if (freeze && days > 0) freeze = false; else break;
    d = addDays(d, -1);
  }
  return { days, freezeAvailable: freeze, lastReviewAt: rows[0] || null };
}

export function getDigestPreview(db, clientId, today = Date.now()) {
  const t = iso(today); const from = addDays(t, -7);
  const sum = (sql, ...a) => db.prepare(sql).all(...a).map((r) => ({ currency: r.currency, amount: Math.round(r.s * 100) / 100 }));
  const recovered = sum(`SELECT currency, SUM(amount) s FROM invoices i WHERE user_id=? AND status='paid' AND paid_date>=? AND EXISTS(SELECT 1 FROM reminders r WHERE r.invoice_id=i.id AND r.status='sent') GROUP BY currency`, clientId, from);
  const overdue = sum(`SELECT currency, SUM(amount) s FROM invoices WHERE user_id=? AND status='open' AND due_date<? GROUP BY currency`, clientId, t);
  const s = getStreak(db, clientId, today);
  const highlights = [`Review streak: ${s.days} business day${s.days === 1 ? '' : 's'}`];
  const prom = db.prepare(`SELECT COUNT(*) c FROM invoices WHERE user_id=? AND status='promised'`).get(clientId).c;
  if (prom) highlights.push(`${prom} promise${prom > 1 ? 's' : ''} to pay open`);
  return { weekOf: from, recovered, overdue, highlights }; // TODO(batch-2): weekly recap email via fake outbox, behind 'digest' flag
}

// ---- Digest "review" links: single-use, 72h, only for a logged-in session of the same client. Only ever opens /approvals.
export const DIGEST_LINK_TTL_H = 72;
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
function ensureLinks(db) { db.exec('CREATE TABLE IF NOT EXISTS digest_links(token_hash TEXT PRIMARY KEY, client_id INTEGER NOT NULL, expires_at TEXT NOT NULL, used_at TEXT)'); }
export function createDigestLink(db, clientId, now = Date.now()) {
  ensureLinks(db); const token = crypto.randomBytes(24).toString('base64url');
  db.prepare('INSERT INTO digest_links(token_hash,client_id,expires_at) VALUES(?,?,?)').run(sha(token), clientId, new Date(now + DIGEST_LINK_TTL_H * 3600e3).toISOString());
  return token;
}
/** -> {ok:true} (and marks used) | {ok:false, reason:'invalid'|'login'|'wrong_account'|'expired'|'used'}. Never consumes on failure. */
export function redeemDigestLink(db, token, sessionUserId, now = Date.now()) {
  ensureLinks(db);
  const r = db.prepare('SELECT * FROM digest_links WHERE token_hash=?').get(sha(String(token || '')));
  if (!r) return { ok: false, reason: 'invalid' };
  if (r.used_at) return { ok: false, reason: 'used' };
  if (new Date(r.expires_at).getTime() <= now) return { ok: false, reason: 'expired' };
  if (!sessionUserId) return { ok: false, reason: 'login' };
  if (sessionUserId !== r.client_id) return { ok: false, reason: 'wrong_account' };
  const u = db.prepare('UPDATE digest_links SET used_at=? WHERE token_hash=? AND used_at IS NULL').run(new Date(now).toISOString(), r.token_hash);
  if (!u.changes) return { ok: false, reason: 'used' };
  return { ok: true, href: '/approvals?from=digest' };
}
export function deleteDigestLinks(db, clientId) { ensureLinks(db); db.prepare('DELETE FROM digest_links WHERE client_id=?').run(clientId); }

/** In-app preview of the weekly digest email (never sent; no scheduler). The only link opens the batch review screen. */
export function renderDigestEmail(db, clientId, baseUrl = 'http://localhost:3000', today = Date.now()) {
  const d = getDigestPreview(db, clientId, today);
  const brand = db.prepare('SELECT brand FROM users WHERE id=?').get(clientId).brand;
  const fmt = (m) => m.length ? m.map((x) => `${x.currency} ${x.amount.toFixed(2)}`).join(', ') : 'none';
  const drafts = db.prepare(`SELECT COUNT(*) c FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status='draft'`).get(clientId).c;
  const reviewUrl = `${baseUrl}/digest/review/${createDigestLink(db, clientId)}`;
  const text = [`Your week with Chaseless (week of ${d.weekOf})`, '', `Marked paid after a reminder: ${fmt(d.recovered)}`, `Still overdue: ${fmt(d.overdue)}`, ...d.highlights.map((h) => `- ${h}`), '',
    drafts ? `${drafts} draft${drafts > 1 ? 's are' : ' is'} waiting. Review them (nothing is sent from this email): ${reviewUrl}` : 'No drafts waiting.',
    '', 'These are your own numbers. Chaseless never sends a reminder without your approval.'].join('\n');
  return { subject: `${brand}: your weekly Chaseless digest`, text, reviewUrl, drafts };
}

export { getOnboarding } from './onboarding.mjs';
