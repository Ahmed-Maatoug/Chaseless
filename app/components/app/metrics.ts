// Pure read-side calculations for the dashboard, derived from real invoice rows. No invented numbers.
import { stageLabel } from '@/lib/core.mjs';

const DAY = 86400000;
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const unpaidAt = (i: any, d: string) => i.due_date < d && !(i.status === 'paid' && i.paid_date && i.paid_date <= d);

export type Row = { id: number; invoice_no: string; debtor_name: string; debtor_email: string; amount: number; currency: string; due_date: string; status: string; promised_date: string | null; paid_date: string | null; stage: string; daysOverdue: number };

export function buildMetrics(invoicesAll: any[], today: string) {
  const invoices = invoicesAll.filter(i => !i.is_baseline);
  const currencies = [...new Set(invoices.map(i => i.currency))].sort();
  const weeks = Array.from({ length: 8 }, (_, k) => addDays(today, -7 * (7 - k))); // 8 weekly points ending today

  const overdue = currencies.map(c => {
    const inv = invoices.filter(i => i.currency === c);
    const series = weeks.map(w => inv.filter(i => unpaidAt(i, w)).reduce((s, i) => s + i.amount, 0));
    const now = inv.filter(i => i.status === 'open' && i.due_date < today).reduce((s, i) => s + i.amount, 0);
    const prev = series[series.length - 2];
    return { currency: c, now, series, delta: prev ? (series[series.length - 1] - prev) / prev : null };
  }).sort((a, b) => b.now - a.now);

  const paidSeries = weeks.map((w, k) => { const from = k ? weeks[k - 1] : addDays(w, -7); return invoices.filter(i => i.status === 'paid' && i.paid_date && i.paid_date > from && i.paid_date <= w).length; });
  const paid = invoices.filter(i => i.status === 'paid').length;

  // Cash-in schedule: unpaid invoices bucketed by promised date (if any) else due date; anything already late lands in week 1.
  const fWeeks = Array.from({ length: 8 }, (_, k) => addDays(today, 7 * k));
  const forecast = fWeeks.map((w, k) => {
    const end = addDays(w, 7); const row: Record<string, any> = { week: k === 0 ? 'This wk' : `+${k}w`, start: w };
    for (const c of currencies) row[c] = invoices.filter(i => i.currency === c && i.status !== 'paid').filter(i => {
      const d = i.promised_date || i.due_date; return k === 0 ? d < end : d >= w && d < end; }).reduce((s, i) => s + i.amount, 0);
    return row;
  });
  const hasForecast = forecast.some(r => currencies.some(c => r[c] > 0));

  const order = ['not yet due', '0-9 days overdue', '10-20 days overdue', '21-34 days overdue', '35+ days overdue', 'marked promised', 'marked replied', 'marked paid'];
  const counts: Record<string, number> = {};
  const rows: Row[] = invoices.map(i => { const stage = stageLabel(i, today) as string; counts[stage] = (counts[stage] || 0) + 1;
    return { id: i.id, invoice_no: i.invoice_no, debtor_name: i.debtor_name, debtor_email: i.debtor_email, amount: i.amount, currency: i.currency, due_date: i.due_date, status: i.status, promised_date: i.promised_date, paid_date: i.paid_date, stage, daysOverdue: daysBetween(i.due_date, today) }; });
  const aging = order.filter(k => counts[k]).map(k => ({ stage: k, n: counts[k] }));
  return { currencies, overdue, paid, paidSeries, forecast, hasForecast, aging, rows, weeks };
}

export function fmtMoney(c: string, n: number, digits = 0) {
  try { return new Intl.NumberFormat('en', { style: 'currency', currency: c, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n); } catch { return `${c} ${n.toFixed(digits)}`; }
}
