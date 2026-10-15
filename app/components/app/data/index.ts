// Typed, server-only data adapter for v3 screens.
// Each function prefers Engineer's engine (lib/) and otherwise falls back to READ-ONLY queries over existing tables.
// Fallbacks never invent numbers: anything that needs a model (score, low/high range, streak) returns 'unavailable'.
import { db } from '@/lib/server';
import { daysToPay } from '@/lib/core.mjs';
import { callEngine } from './engine';
import type { ClientHealth, DigestPreview, ForecastPoint, Money, Onboarding, PriorityCard, Sourced, Streak, TimelineItem, Win } from './types';
export * from './types';

const DAY = 86400000;
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const invoicesOf = (uid: number): any[] => db.prepare('SELECT * FROM invoices WHERE user_id=? AND is_baseline=0 ORDER BY due_date').all(uid);
const sumBy = (rows: { currency: string; amount: number }[]): Money[] => {
  const m: Record<string, number> = {}; for (const r of rows) m[r.currency] = (m[r.currency] || 0) + r.amount;
  return Object.entries(m).map(([currency, amount]) => ({ currency, amount })).sort((a, b) => b.amount - a.amount);
};

/* ---------- Today / priorities ---------- */
export async function getTodayCards(uid: number, today: string): Promise<Sourced<PriorityCard[]>> {
  const r = await callEngine<PriorityCard[]>('priorities', 'getTodayCards', uid, today);
  return r ? { data: r, source: 'engine' } : { data: [], source: 'unavailable' };
}

/* ---------- Forecast ---------- */
export async function getForecast(uid: number, today: string): Promise<Sourced<ForecastPoint[]>> {
  const r = await callEngine<ForecastPoint[]>('insights', 'getForecast', uid, today);
  if (r) return { data: r, source: 'engine' };
  // Fallback: the due/promised-date schedule only. low/high are set equal to expected and flagged as fallback (no band is drawn).
  const inv = invoicesOf(uid).filter(i => i.status !== 'paid');
  const out: ForecastPoint[] = [];
  for (const c of [...new Set(inv.map(i => i.currency))]) for (let k = 0; k < 8; k++) {
    const w = addDays(today, 7 * k), end = addDays(w, 7);
    const v = inv.filter(i => i.currency === c).filter(i => { const d = i.promised_date || i.due_date; return k === 0 ? d < end : d >= w && d < end; }).reduce((s, i) => s + i.amount, 0);
    out.push({ date: w, currency: c, low: v, expected: v, high: v });
  }
  return { data: out, source: 'fallback' };
}

/* ---------- Clients ---------- */
export type ClientRow = { debtor: string; email: string; open: number; paid: number; overdue: Money[]; maxDaysOverdue: number; lastActivity: string | null; health: ClientHealth | null };
export async function getClients(uid: number, today: string): Promise<Sourced<ClientRow[]>> {
  const health = await callEngine<ClientHealth[]>('insights', 'getClientHealth', uid, today);
  const byName = new Map<string, any[]>();
  for (const i of invoicesOf(uid)) byName.set(i.debtor_name, [...(byName.get(i.debtor_name) || []), i]);
  const rows: ClientRow[] = [...byName.entries()].map(([debtor, inv]) => {
    const open = inv.filter(i => i.status === 'open');
    const late = open.filter(i => i.due_date < today);
    const last = inv.map(i => i.paid_date || i.due_date).sort().pop() || null;
    return { debtor, email: inv[0].debtor_email, open: open.length, paid: inv.filter(i => i.status === 'paid').length, overdue: sumBy(late),
      maxDaysOverdue: late.reduce((m, i) => Math.max(m, daysBetween(i.due_date, today)), 0), lastActivity: last, health: health?.find(h => h.debtor === debtor) || null };
  }).sort((a, b) => b.maxDaysOverdue - a.maxDaysOverdue);
  return { data: rows, source: health ? 'engine' : 'fallback' };
}
export async function getClient(uid: number, debtor: string, today: string) {
  const all = (await getClients(uid, today)).data;
  const row = all.find(r => r.debtor === debtor) || null;
  const invoices = invoicesOf(uid).filter(i => i.debtor_name === debtor);
  return { row, invoices };
}
export async function getDebtorTimeline(uid: number, debtor: string): Promise<Sourced<TimelineItem[]>> {
  const r = await callEngine<TimelineItem[]>('insights', 'getDebtorTimeline', uid, debtor);
  if (r) return { data: r, source: 'engine' };
  // Fallback: real rows only (invoice due dates, reminders, outbox sends, paid dates).
  const items: TimelineItem[] = [];
  const inv = invoicesOf(uid).filter(i => i.debtor_name === debtor);
  for (const i of inv) {
    items.push({ at: i.due_date, type: 'due', label: `${i.invoice_no} due` });
    if (i.paid_date) items.push({ at: i.paid_date, type: 'paid', label: `${i.invoice_no} marked paid` });
    if (i.status === 'promised') items.push({ at: i.promised_date || i.due_date, type: 'promise', label: `${i.invoice_no} promised${i.promised_date ? ` for ${i.promised_date}` : ''}` });
    if (i.status === 'replied') items.push({ at: i.due_date, type: 'reply', label: `${i.invoice_no} marked replied` });
    const rem: any[] = db.prepare(`SELECT * FROM reminders WHERE invoice_id=? AND status NOT IN ('skipped')`).all(i.id);
    for (const r of rem) items.push({ at: r.sent_at?.slice(0, 10) || r.scheduled_date, type: r.status === 'sent' ? 'sent' : r.status, label: `${r.status === 'sent' ? 'Reminder sent' : r.status === 'approved' ? 'Reminder approved, queued' : 'Reminder drafted'} for ${i.invoice_no} (${r.stage > 0 ? '+' : ''}${r.stage}d)` });
  }
  return { data: items.sort((a, b) => b.at.localeCompare(a.at)), source: 'fallback' };
}

/* ---------- Wins & streak ---------- */
export async function getWins(uid: number): Promise<Sourced<Win[]>> {
  const r = await callEngine<Win[]>('insights', 'getWins', uid);
  if (r) return { data: r, source: 'engine' };
  const inv = invoicesOf(uid);
  const wins: Win[] = [
    ...inv.filter(i => i.status === 'paid' && i.paid_date).map(i => ({ at: i.paid_date, type: 'paid' as const, amount: i.amount, currency: i.currency, debtor: i.debtor_name })),
    ...inv.filter(i => i.status === 'promised').map(i => ({ at: i.promised_date || i.due_date, type: 'promise' as const, amount: i.amount, currency: i.currency, debtor: i.debtor_name })),
  ];
  return { data: wins.sort((a, b) => b.at.localeCompare(a.at)), source: 'fallback' };
}
export async function getStreak(uid: number, today: string): Promise<Sourced<Streak | null>> {
  const r = await callEngine<Streak>('streak', 'getStreak', uid, today);
  return r ? { data: r, source: 'engine' } : { data: null, source: 'unavailable' };
}

/* ---------- Digest ---------- */
export async function getDigestPreview(uid: number, today: string): Promise<Sourced<DigestPreview>> {
  const r = await callEngine<DigestPreview>('digest', 'getDigestPreview', uid, today);
  if (r) return { data: r, source: 'engine' };
  const from = addDays(today, -7); const inv = invoicesOf(uid);
  const recovered = sumBy(inv.filter(i => i.status === 'paid' && i.paid_date && i.paid_date > from && i.paid_date <= today));
  const overdue = sumBy(inv.filter(i => i.status === 'open' && i.due_date < today));
  const sent: number = db.prepare(`SELECT COUNT(*) c FROM outbox WHERE user_id=? AND sent_at >= ?`).get(uid, from).c;
  const drafts: number = db.prepare(`SELECT COUNT(*) c FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status='draft'`).get(uid).c;
  const d = daysToPay(db, uid);
  const highlights = [
    `${sent} reminder${sent === 1 ? '' : 's'} sent this week`,
    `${drafts} draft${drafts === 1 ? '' : 's'} waiting for your approval`,
    ...(d.afterChase.avg != null ? [`Average days to pay after chasing: ${d.afterChase.avg}`] : []),
  ];
  return { data: { weekOf: from, recovered, overdue, highlights }, source: 'fallback' };
}

/* ---------- Onboarding ---------- */
export async function getOnboarding(uid: number): Promise<Sourced<Onboarding>> {
  const r = await callEngine<Onboarding>('onboarding', 'getOnboarding', uid);
  if (r) return { data: r, source: 'engine' };
  const n = (sql: string) => (db.prepare(sql).get(uid) as any).c as number;
  const steps: Onboarding['steps'] = [
    { id: 'domain', done: false },
    { id: 'import', done: n('SELECT COUNT(*) c FROM invoices WHERE user_id=? AND is_baseline=0') > 0 },
    { id: 'tone', done: false },
    { id: 'first_batch', done: n(`SELECT COUNT(*) c FROM reminders r JOIN invoices i ON i.id=r.invoice_id WHERE i.user_id=? AND r.status IN ('approved','sent')`) > 0 },
    { id: 'baseline', done: n('SELECT COUNT(*) c FROM baseline WHERE client_id=?') > 0 },
  ];
  return { data: { steps, sandbox: false }, source: 'fallback' };
}

/** Flags the UI needs on the client (voice mic, copilot chat). */
export { flagOn } from './engine';
