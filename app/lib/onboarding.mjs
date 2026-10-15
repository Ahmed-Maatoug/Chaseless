// Onboarding wizard logic: 4 steps + optional baseline, and a demo-data sandbox the client can load and clear.
import { importCsv, addDays, iso, logEvent, TONES } from './core.mjs';

export const STEP_IDS = ['domain', 'import', 'tone', 'first_batch', 'baseline'];
const SANDBOX_ROWS = [
  ['Demo: Acme Studio', 'ap@acme-demo.example', 'DEMO-101', 1800, 'EUR', -28],
  ['Demo: Blue Harbor', 'pay@blueharbor-demo.example', 'DEMO-102', 640, 'GBP', -12],
  ['Demo: Cedar & Co', 'billing@cedar-demo.example', 'DEMO-103', 2950, 'USD', -41],
  ['Demo: Delta Print', 'finance@delta-demo.example', 'DEMO-104', 420, 'EUR', -4],
  ['Demo: Evergreen Ltd', 'accounts@evergreen-demo.example', 'DEMO-105', 1200, 'GBP', 2],
];
/** Loads demo invoices (fake .example addresses, marked is_sandbox=1). Idempotent. Counts toward nothing real. */
export function loadSandbox(db, clientId, today = Date.now()) {
  const t = iso(today);
  const csv = 'debtor_name,debtor_email,invoice_no,amount,currency,due_date\n' + SANDBOX_ROWS.map((r) => [r[0], r[1], r[2], r[3], r[4], addDays(t, r[5])].join(',')).join('\n');
  const r = importCsv(db, clientId, csv);
  db.prepare(`UPDATE invoices SET is_sandbox=1 WHERE user_id=? AND invoice_no LIKE 'DEMO-%' AND debtor_email LIKE '%-demo.example'`).run(clientId);
  if (r.imported) logEvent(db, clientId, 'sandbox_loaded', { count: r.imported });
  return r;
}
/** Removes all sandbox invoices and their drafts/outbox rows. Real data is untouched. */
export function clearSandbox(db, clientId) {
  const ids = db.prepare('SELECT id FROM invoices WHERE user_id=? AND is_sandbox=1').all(clientId).map((r) => r.id);
  db.transaction(() => {
    for (const id of ids) {
      db.prepare('DELETE FROM outbox WHERE reminder_id IN (SELECT id FROM reminders WHERE invoice_id=?)').run(id);
      db.prepare('DELETE FROM reminders WHERE invoice_id=?').run(id);
      db.prepare('DELETE FROM invoices WHERE id=?').run(id);
    }
  })();
  if (ids.length) logEvent(db, clientId, 'sandbox_cleared', { count: ids.length });
  return ids.length;
}
export function setTone(db, clientId, tone) {
  if (!TONES.includes(tone)) throw new Error('bad tone');
  db.prepare('UPDATE users SET tone=? WHERE id=?').run(tone, clientId); logEvent(db, clientId, 'onboarding_step', { step: 'tone', tone });
}
const DOMAIN_RE = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
export function setDomain(db, clientId, domain, recordsAdded = false) {
  const d = String(domain || '').trim().toLowerCase();
  if (!DOMAIN_RE.test(d)) return false;
  db.prepare('UPDATE users SET sending_domain=?, domain_records_added=? WHERE id=?').run(d, recordsAdded ? 1 : 0, clientId);
  logEvent(db, clientId, 'onboarding_step', { step: 'domain', records_added: !!recordsAdded });
  return true;
}
/** DNS records the client would add. Placeholder values: no email provider is connected (preview, fake outbox). */
export function dnsRecords(domain) {
  const d = domain || 'yourdomain.com';
  return [
    { type: 'TXT', host: `mail.${d}`, value: 'v=spf1 include:<email-provider> ~all', note: 'SPF (provider not chosen yet)' },
    { type: 'CNAME', host: `chaseless._domainkey.${d}`, value: '<provided by email provider>', note: 'DKIM' },
    { type: 'TXT', host: `_dmarc.${d}`, value: `v=DMARC1; p=none; rua=mailto:dmarc@${d}`, note: 'DMARC' },
  ];
}
export function dismissOnboarding(db, clientId, dismissed = true) { db.prepare('UPDATE users SET onboarding_dismissed=? WHERE id=?').run(dismissed ? 1 : 0, clientId); }

/** Contract: getOnboarding(clientId) -> {steps:{id,done}[], sandbox}. sandbox = demo data currently loaded. */
export function getOnboarding(db, clientId) {
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(clientId);
  const c = (sql) => db.prepare(sql).get(clientId).c;
  return {
    steps: [
      { id: 'domain', done: !!(u.sending_domain && u.domain_records_added) }, // self-declared; DNS is not verified (no provider yet)
      { id: 'import', done: c('SELECT COUNT(*) c FROM invoices WHERE user_id=? AND is_sandbox=0') > 0 },
      { id: 'tone', done: !!u.tone },
      { id: 'first_batch', done: c(`SELECT COUNT(*) c FROM events WHERE client_id=? AND type='first_batch_approved'`) > 0 },
      { id: 'baseline', done: c('SELECT COUNT(*) c FROM baseline WHERE client_id=?') > 0 },
    ],
    sandbox: c('SELECT COUNT(*) c FROM invoices WHERE user_id=? AND is_sandbox=1') > 0,
  };
}
