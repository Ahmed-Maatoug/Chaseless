// Seeds a demo account with fake invoices (example.com / .example addresses only; never real).
import { openDb, createUser, importCsv, addDays, iso, hashPw } from '../lib/core.mjs';
import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
// No default passwords. Use SEED_DEMO_PASSWORD / ADMIN_PASSWORD (12+/16+ chars) or a random one, written only to
// data/seed-credentials.txt (chmod 600, gitignored). Passwords are never printed.
const rnd = () => crypto.randomBytes(18).toString('base64url');
const credFile = path.join(path.dirname(process.env.DB_FILE || path.join(process.cwd(), 'data', 'app.db')), 'seed-credentials.txt');
const creds = [];
const db = openDb();
const t = process.env.TODAY || iso(Date.now());
let u = db.prepare('SELECT id FROM users WHERE email=?').get('demo@example.com');
const id = u ? u.id : createUser(db, 'demo@example.com', (() => { const p = process.env.SEED_DEMO_PASSWORD?.length >= 12 ? process.env.SEED_DEMO_PASSWORD : rnd(); creds.push(`demo@example.com ${p}`); return p; })(), 'Northwind Studio');
const rows = [
  ['Acme Ltd', 'ap@acme.example', 'INV-1001', 1200, 'GBP', 2],    // due in 2 days -> pre-due stage
  ['Blue Fox LLC', 'billing@bluefox.example', 'INV-1002', 850, 'USD', -4],
  ['Contoso GmbH', 'rechnung@contoso.example', 'INV-1003', 2300, 'EUR', -12],
  ['Delta Plumbing', 'office@delta.example', 'INV-1004', 420, 'GBP', -25],
  ['Echo Media', 'accounts@echo.example', 'INV-1005', 3100, 'USD', -40],
  ['Blue Fox LLC', 'billing@bluefox.example', 'INV-1006', 600, 'USD', -11],
  ['Fable Design', 'pay@fable.example', 'INV-1007', 990, 'EUR', 20],
];
const csv = 'debtor_name,debtor_email,invoice_no,amount,currency,due_date\n' + rows.map(r => [r[0], r[1], r[2], r[3], r[4], addDays(t, r[5])].join(',')).join('\n');
const r = importCsv(db, id, csv);
console.log(`Seeded demo@example.com (brand Northwind Studio; password in seed-credentials.txt or SEED_DEMO_PASSWORD): ${r.imported} invoices`, r.errors.length ? r.errors : '');
const adm = db.prepare('SELECT id FROM users WHERE email=?').get('admin@example.com');
const preview = ['1', 'true'].includes(String(process.env.PREVIEW_MODE || '').toLowerCase());
let adminPw = process.env.ADMIN_PASSWORD || '';
if (!preview && !adminPw) { adminPw = rnd(); creds.push(`admin@example.com ${adminPw}`); }
if (preview) {
  if (adminPw.length < 16) { console.error('PREVIEW_MODE needs ADMIN_PASSWORD (random, 16+ chars), e.g. ADMIN_PASSWORD=$(openssl rand -hex 16)'); process.exit(1); }
}
const aid = adm ? adm.id : createUser(db, 'admin@example.com', adminPw, 'Chaseless Admin');
db.prepare('UPDATE users SET pw_hash=? WHERE id=?').run(hashPw(adminPw), aid);
db.prepare('DELETE FROM sessions WHERE user_id=?').run(aid);
db.prepare('UPDATE users SET is_admin=1 WHERE id=?').run(aid);
db.prepare("UPDATE users SET plan='growth' WHERE email='demo@example.com'").run();
if (creds.length) { fs.writeFileSync(credFile, creds.join('\n') + '\n', { mode: 0o600 }); fs.chmodSync(credFile, 0o600); }
console.log(`Seeded admin@example.com (password from ADMIN_PASSWORD or seed-credentials.txt; admin view at /admin)`);
