// Resetting demo (Vercel): on cold start a fresh SQLite DB is created in /tmp and seeded from seed/demo-invoices.csv.
// Enabled by DEMO_RESET=1 (or automatically when VERCEL=1). The demo login comes ONLY from env (DEMO_EMAIL, DEMO_PASSWORD).
// No admin account is created. Every new server instance starts from the same seed; data written later is per-instance and temporary.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { openDb, createUser, importCsv, addDays, iso } from './core.mjs';

export const demoMode = () => process.env.DEMO_RESET === '1' || process.env.VERCEL === '1';
export function demoDbFile() { return process.env.DB_FILE || path.join(os.tmpdir(), `chaseless-demo-${process.pid}.db`); }
function seedCsvPath() {
  const cands = [path.join(process.cwd(), 'seed', 'demo-invoices.csv'), path.join(process.cwd(), 'app', 'seed', 'demo-invoices.csv')];
  return cands.find((p) => fs.existsSync(p));
}
export const FALLBACK_ROWS = 'debtor_name,debtor_email,invoice_no,amount,currency,days_from_today\nAcme Ltd,ap@acme.example,INV-1001,1200,GBP,2\nEcho Media,accounts@echo.example,INV-1005,3100,USD,-40';

/** Creates (or recreates) the demo DB. Returns the open db. Safe to call once per cold start. */
export function openDemoDb({ file = demoDbFile(), today = Date.now(), fresh = true } = {}) {
  if (fresh) for (const f of [file, `${file}-wal`, `${file}-shm`]) { try { fs.unlinkSync(f); } catch {} }
  const db = openDb(file);
  const email = String(process.env.DEMO_EMAIL || '').trim().toLowerCase();
  const pw = String(process.env.DEMO_PASSWORD || '');
  if (!email || pw.length < 12) { console.warn('[demo] DEMO_EMAIL / DEMO_PASSWORD (12+ chars) not set: no demo login was created.'); return db; }
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email)) return db;
  const id = createUser(db, email, pw, process.env.DEMO_BRAND || 'Northwind Studio');
  db.prepare("UPDATE users SET plan='growth', copilot_llm_opt_in=? WHERE id=?").run(process.env.DEMO_COPILOT_OPT_IN === '1' ? 1 : 0, id);
  const src = seedCsvPath(); const raw = src ? fs.readFileSync(src, 'utf8') : FALLBACK_ROWS;
  const [hdr, ...rows] = raw.trim().split(/\r?\n/);
  const t = iso(today);
  const csv = 'debtor_name,debtor_email,invoice_no,amount,currency,due_date\n' + rows.map((l) => { const c = l.split(','); return [...c.slice(0, 5), addDays(t, Number(c[5]))].join(','); }).join('\n');
  void hdr; importCsv(db, id, csv);
  return db;
}
