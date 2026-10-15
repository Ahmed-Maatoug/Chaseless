// Runs schema.pg.sql against a throwaway LOCAL Postgres (embedded-postgres, 127.0.0.1 only) and tests RLS isolation.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import EmbeddedPostgres from 'embedded-postgres'; import pg from 'pg';
import { pgMigrationSql, pgHealthCheck } from '../lib/db/index.mjs';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chase-pg-'));
const port = 54300 + Math.floor(Math.random() * 90);
const server = new EmbeddedPostgres({ databaseDir: dir, user: 'postgres', password: 'local-test-only', port, persistent: false, onLog: () => {} });
let su, app;
before(async () => {
  await server.initialise(); await server.start();
  su = new pg.Client({ host: '127.0.0.1', port, user: 'postgres', password: 'local-test-only', database: 'postgres' }); await su.connect();
  await su.query(pgMigrationSql());
  await su.query(pgMigrationSql()); // idempotent
  await su.query(`CREATE ROLE chaseless_app LOGIN PASSWORD 'app-local' NOSUPERUSER NOBYPASSRLS;
    GRANT USAGE ON SCHEMA public TO chaseless_app; GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO chaseless_app; GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO chaseless_app;`);
  await su.query(`INSERT INTO users(id,email,pw_hash) VALUES (1,'a@example.com','x'),(2,'b@example.com','x');
    INSERT INTO invoices(user_id,debtor_name,debtor_email,invoice_no,amount,currency,due_date,optout_token) VALUES
     (1,'A','a@a.example','A1',10,'EUR','2026-10-01','t1'),(2,'B','b@b.example','B1',20,'EUR','2026-10-01','t2');
    INSERT INTO reminders(invoice_id,stage,scheduled_date,subject,body) SELECT id,3,'2026-10-04','s','b' FROM invoices;
    INSERT INTO events(client_id,type) VALUES (1,'landing_view'),(2,'landing_view');`);
  app = new pg.Client({ host: '127.0.0.1', port, user: 'chaseless_app', password: 'app-local', database: 'postgres' }); await app.connect();
});
after(async () => { await app?.end(); await su?.end(); await server.stop(); fs.rmSync(dir, { recursive: true, force: true }); });
const as = async (id, sql, params) => { await app.query('BEGIN'); await app.query(`SELECT set_config('app.client_id', $1, true)`, [String(id)]); try { return await app.query(sql, params); } finally { await app.query('COMMIT'); } };
test('schema applies and health check works', async () => {
  assert.deepEqual(await pgHealthCheck(app), { ok: true, detail: 'ok' });
  const t = (await su.query(`SELECT count(*)::int c FROM pg_tables WHERE schemaname='public'`)).rows[0].c; assert.ok(t >= 11);
});
test('RLS: client sees only own invoices, reminders, events, users', async () => {
  for (const [id, other] of [[1, 'B1'], [2, 'A1']]) {
    const inv = (await as(id, 'SELECT invoice_no FROM invoices')).rows.map(r => r.invoice_no);
    assert.equal(inv.length, 1); assert.ok(!inv.includes(other));
    assert.equal((await as(id, 'SELECT * FROM reminders')).rowCount, 1);
    assert.equal((await as(id, 'SELECT * FROM events')).rowCount, 1);
    assert.equal((await as(id, 'SELECT * FROM users')).rowCount, 1);
  }
});
test('RLS: no client context = no rows', async () => {
  assert.equal((await app.query('SELECT * FROM invoices')).rowCount, 0);
});
test('RLS: cannot insert or update into another client', async () => {
  await assert.rejects(as(1, `INSERT INTO invoices(user_id,debtor_name,debtor_email,invoice_no,amount,currency,due_date,optout_token) VALUES (2,'X','x@x.example','X1',1,'EUR','2026-10-01','t3')`), /row-level security/);
  await app.query('ROLLBACK').catch(() => {});
  const r = await as(1, `UPDATE invoices SET status='paid' WHERE invoice_no='B1'`); assert.equal(r.rowCount, 0);
  assert.equal((await su.query(`SELECT status FROM invoices WHERE invoice_no='B1'`)).rows[0].status, 'open');
});
test('RLS: admin-only tables hidden from app role', async () => {
  await su.query(`INSERT INTO alerts(kind,detail) VALUES('db_health','x')`);
  assert.equal((await as(1, 'SELECT * FROM alerts')).rowCount, 0);
  assert.equal((await as(1, 'SELECT * FROM waitlist')).rowCount, 0);
  await as(1, `INSERT INTO waitlist(email) VALUES('w@example.com')`); // anonymous signup allowed
});
test('constraints: bad status and non-positive amount rejected', async () => {
  await assert.rejects(su.query(`UPDATE invoices SET status='bogus'`), /check constraint/);
  await assert.rejects(su.query(`UPDATE invoices SET amount=0`), /check constraint/);
});
