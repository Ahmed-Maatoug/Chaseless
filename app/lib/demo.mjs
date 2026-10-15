// Resetting demo (Vercel): on cold start a fresh SQLite DB is created in /tmp and seeded from seed/demo-invoices.csv.
// Enabled by DEMO_RESET=1 (or automatically when VERCEL=1). The demo login comes ONLY from env (DEMO_EMAIL, DEMO_PASSWORD).
// No admin account is created. Every new server instance starts from the same seed; data written later is per-instance and temporary.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { openDb, createUser, importCsv, addDays, iso, setInvoiceStatus, templateDraft } from './core.mjs';

export const demoMode = () => process.env.DEMO_RESET === '1' || process.env.VERCEL === '1';
export function demoDbFile() { return process.env.DB_FILE || path.join(os.tmpdir(), `chaseless-demo-${process.pid}.db`); }
function seedCsvPath() {
  const cands = [path.join(process.cwd(), 'seed', 'demo-invoices.csv'), path.join(process.cwd(), 'app', 'seed', 'demo-invoices.csv')];
  return cands.find((p) => fs.existsSync(p));
}
export const FALLBACK_ROWS = 'debtor_name,debtor_email,invoice_no,amount,currency,days_from_today,state,state_days\nLarkspur Bakery,larkspur.ap@example.com,INV-2001,1200,GBP,-11,draft,\nCopperleaf Dental,copperleaf.finance@example.com,INV-2004,640,GBP,-30,paid,1';
// N business days before `t` (Mon-Fri), so seeded mark-paid events form a review streak.
const bizDaysAgo = (t, n) => { let d = t; let k = 0; while (k < n) { d = addDays(d, -1); const wd = new Date(d + 'T00:00:00Z').getUTCDay(); if (wd && wd !== 6) k++; } return d; };

/** Creates (or recreates) the demo DB. Returns the open db. Safe to call once per cold start. */
export function openDemoDb({ file = demoDbFile(), today = Date.now(), fresh = true } = {}) {
  if (fresh) for (const f of [file, `${file}-wal`, `${file}-shm`]) { try { fs.unlinkSync(f); } catch {} }
  const db = openDb(file);
  const email = String(process.env.DEMO_EMAIL || '').trim().toLowerCase();
  const pw = String(process.env.DEMO_PASSWORD || '');
  if (!email || pw.length < 12) { console.warn('[demo] DEMO_EMAIL / DEMO_PASSWORD (12+ chars) not set: no demo login was created.'); return db; }
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email)) return db;
  const id = createUser(db, email, pw, process.env.DEMO_BRAND || 'Northwind Studio');
  // Clean onboarding on every reset: wizard not dismissed, no tone, no sending domain, no sandbox rows.
  db.prepare('UPDATE users SET onboarding_dismissed=0, tone=NULL, sending_domain=NULL, domain_records_added=0 WHERE id=?').run(id);
  db.prepare("UPDATE users SET plan='growth', copilot_llm_opt_in=? WHERE id=?").run(process.env.DEMO_COPILOT_OPT_IN === '1' ? 1 : 0, id);
  const src = seedCsvPath(); const raw = src ? fs.readFileSync(src, 'utf8') : FALLBACK_ROWS;
  const [, ...rows] = raw.trim().split(/\r?\n/);
  const t = iso(today);
  const recs = rows.map((l) => { const c = l.split(','); return { cols: c.slice(0, 5), due: addDays(t, Number(c[5])), state: c[6] || 'open', n: c[7] === '' || c[7] == null ? null : Number(c[7]) }; });
  importCsv(db, id, 'debtor_name,debtor_email,invoice_no,amount,currency,due_date\n' + recs.map((r) => [...r.cols, r.due].join(',')).join('\n'));
  const brand = db.prepare('SELECT brand FROM users WHERE id=?').get(id).brand;
  for (const r of recs) {
    const inv = db.prepare('SELECT * FROM invoices WHERE user_id=? AND invoice_no=?').get(id, r.cols[2]);
    if (r.state === 'draft') { // one reminder waiting for approval
      const stage = [35, 21, 10, 3, -3].find((s) => addDays(r.due, s) <= t) ?? -3;
      const d = templateDraft(inv, brand, stage, process.env.BASE_URL);
      db.prepare(`INSERT INTO reminders(invoice_id,stage,scheduled_date,subject,body) VALUES(?,?,?,?,?)`).run(inv.id, stage, addDays(r.due, stage), d.subject, d.body);
    } else if (r.state === 'promised') {
      setInvoiceStatus(db, id, inv.id, 'promised', { promisedDate: addDays(t, r.n ?? 7), today: t });
    } else if (r.state === 'replied') {
      setInvoiceStatus(db, id, inv.id, 'replied', { today: t });
    } else if (r.state === 'paid') {
      const day = bizDaysAgo(t, r.n ?? 1);
      setInvoiceStatus(db, id, inv.id, 'paid', { today: day });
      db.prepare("UPDATE events SET created_at=? WHERE client_id=? AND type='invoice_paid' AND json_extract(props,'$.invoice_id')=?").run(`${day} 10:00:00`, id, inv.id);
    }
  }
  return db;
}
