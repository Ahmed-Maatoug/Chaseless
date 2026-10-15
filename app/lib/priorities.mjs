// Smart priorities: up to 5 "chase today" cards. Read-only scoring; pin/exclude prefs per debtor.
import { iso, daysBetween, MIN_GAP_DAYS, lastSentToDebtor, isSuppressed } from './core.mjs';
import { getClientHealth } from './insights.mjs';

export function ensurePrefs(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS debtor_prefs(client_id INTEGER NOT NULL, debtor_email TEXT NOT NULL, pref TEXT NOT NULL CHECK (pref IN ('pin','exclude')), created_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(client_id, debtor_email))`);
}
export function setDebtorPref(db, clientId, debtorEmail, pref) {
  ensurePrefs(db); const e = String(debtorEmail).trim().toLowerCase();
  if (!db.prepare('SELECT 1 FROM invoices WHERE user_id=? AND debtor_email=?').get(clientId, e)) return false;
  if (pref === 'clear') db.prepare('DELETE FROM debtor_prefs WHERE client_id=? AND debtor_email=?').run(clientId, e);
  else if (pref === 'pin' || pref === 'exclude') db.prepare('INSERT INTO debtor_prefs(client_id,debtor_email,pref) VALUES(?,?,?) ON CONFLICT(client_id,debtor_email) DO UPDATE SET pref=excluded.pref').run(clientId, e, pref);
  else throw new Error('bad pref');
  return true;
}
export function getDebtorPrefs(db, clientId) {
  ensurePrefs(db); return Object.fromEntries(db.prepare('SELECT debtor_email, pref FROM debtor_prefs WHERE client_id=?').all(clientId).map((r) => [r.debtor_email, r.pref]));
}

/** Debtor payment history: average days late on invoices this debtor paid this client. */
function history(db, clientId, email) {
  const r = db.prepare(`SELECT AVG(julianday(paid_date)-julianday(due_date)) a, COUNT(*) n FROM invoices WHERE user_id=? AND debtor_email=? AND status='paid' AND paid_date IS NOT NULL`).get(clientId, email);
  return { avgLate: r.n ? r.a : null, n: r.n };
}

export const WEIGHTS = { amount: 35, overdue: 30, history: 20, promise: 15 };
/** Scores 0–100 with plain-language reasons. Returns null when the invoice must be skipped (with skip reason). */
export function scoreInvoice(db, clientId, inv, today, ctx) {
  const t = iso(today);
  const d = daysBetween(inv.due_date, t);
  if (inv.status === 'paid') return { skip: 'paid' };
  if (inv.status === 'replied') return { skip: 'marked replied' };
  const promisePastDue = inv.status === 'promised' && inv.promised_date && inv.promised_date < t;
  if (inv.status === 'promised' && !promisePastDue) return { skip: 'marked promised (date not passed)' };
  if (d <= 0 && !promisePastDue) return { skip: 'not overdue' };
  if (ctx.prefs[inv.debtor_email] === 'exclude') return { skip: 'debtor excluded from cards' };
  if (ctx.opted.has(inv.debtor_email) || isSuppressed(db, inv.debtor_email)) return { skip: 'debtor opted out' };
  const last = lastSentToDebtor(db, clientId, inv.debtor_email);
  if (last && daysBetween(last, t) < MIN_GAP_DAYS) return { skip: `cooldown (last email ${last})` };
  const reasons = [];
  const aPts = Math.round(WEIGHTS.amount * Math.min(1, inv.amount / (ctx.maxAmount[inv.currency] || inv.amount)));
  reasons.push(`Amount ${inv.currency} ${inv.amount.toFixed(2)}: ${aPts}/${WEIGHTS.amount} (relative to your largest open ${inv.currency} invoice)`);
  const oPts = Math.round(WEIGHTS.overdue * Math.min(1, Math.max(0, d) / 35));
  reasons.push(`${Math.max(0, d)} days overdue: ${oPts}/${WEIGHTS.overdue}`);
  const h = history(db, clientId, inv.debtor_email);
  let hPts;
  if (h.avgLate === null) { hPts = Math.round(WEIGHTS.history / 4); reasons.push(`No payment history with this client: ${hPts}/${WEIGHTS.history}`); }
  else { hPts = Math.round(WEIGHTS.history * Math.min(1, Math.max(0, h.avgLate) / 30)); reasons.push(`Usually pays ${Math.round(h.avgLate)} days late (${h.n} past invoice${h.n > 1 ? 's' : ''}): ${hPts}/${WEIGHTS.history}`); }
  const pPts = promisePastDue ? WEIGHTS.promise : 0;
  if (promisePastDue) reasons.push(`Promised to pay by ${inv.promised_date}, date has passed: ${pPts}/${WEIGHTS.promise}`);
  const pinned = ctx.prefs[inv.debtor_email] === 'pin';
  if (pinned) reasons.push('Pinned by you: shown first');
  return { score: aPts + oPts + hPts + pPts, reasons, daysOverdue: Math.max(0, d), pinned };
}

/** PriorityCard[] (max 5): pinned first, then by score. */
export function getTodayCards(db, clientId, today = Date.now(), limit = 5) {
  ensurePrefs(db);
  const t = iso(today);
  const invs = db.prepare(`SELECT * FROM invoices WHERE user_id=? AND status!='paid'`).all(clientId);
  const maxAmount = {};
  for (const i of invs) maxAmount[i.currency] = Math.max(maxAmount[i.currency] || 0, i.amount);
  const ctx = { prefs: getDebtorPrefs(db, clientId), maxAmount, opted: new Set(db.prepare('SELECT debtor_email FROM optouts WHERE user_id=?').all(clientId).map((r) => r.debtor_email)) };
  const cards = [];
  const health = Object.fromEntries(getClientHealth(db, clientId, t).map((h) => [h.debtor, h]));
  for (const inv of invs) {
    const s = scoreInvoice(db, clientId, inv, t, ctx);
    if (s.skip) continue;
    const h = health[inv.debtor_name];
    // Client health is folded in as an explanation only (it does not change the score).
    if (h) s.reasons.push(`Client health: ${h.band} (${h.score}/100)${h.reasons.length ? ' — ' + h.reasons.join('; ') : ''}`);
    cards.push({ invoiceId: inv.id, invoiceNo: inv.invoice_no, debtor: inv.debtor_name, amount: inv.amount, currency: inv.currency, daysOverdue: s.daysOverdue, score: s.score, reasons: s.reasons, pinned: s.pinned });
  }
  cards.sort((a, b) => (b.pinned - a.pinned) || (b.score - a.score) || (b.amount - a.amount));
  return cards.slice(0, limit);
}
/** Why-not list for transparency (invoice → skip reason). */
export function skippedToday(db, clientId, today = Date.now()) {
  ensurePrefs(db); const t = iso(today);
  const invs = db.prepare(`SELECT * FROM invoices WHERE user_id=? AND status!='paid'`).all(clientId);
  const ctx = { prefs: getDebtorPrefs(db, clientId), maxAmount: {}, opted: new Set(db.prepare('SELECT debtor_email FROM optouts WHERE user_id=?').all(clientId).map((r) => r.debtor_email)) };
  return invs.map((i) => ({ invoiceId: i.id, invoice_no: i.invoice_no, skip: scoreInvoice(db, clientId, i, t, ctx).skip })).filter((x) => x.skip);
}
