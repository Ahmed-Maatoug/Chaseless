// Env-switched data layer. DB_DRIVER=sqlite (default) uses better-sqlite3 locally.
// DB_DRIVER=postgres is prepared but intentionally NOT connected: no `pg` dependency, no credentials.
import { openDb } from '../core.mjs';
import { demoMode, openDemoDb } from '../demo.mjs';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const driver = () => (process.env.DB_DRIVER || 'sqlite').toLowerCase();
export const pgSchemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'schema.pg.sql');
export function pgMigrationSql() { return fs.readFileSync(pgSchemaPath, 'utf8'); }
export function getDb() {
  if (driver() === 'sqlite') {
    // next build runs page-data workers in parallel: give each its own throwaway DB so they never lock each other.
    if (process.env.NEXT_PHASE === 'phase-production-build') return openDb(path.join(os.tmpdir(), `chaseless-build-${process.pid}.db`));
    if (demoMode()) { process.env.OUTBOX_FILE ||= '/tmp/chaseless-outbox.log'; return openDemoDb(); } // app dir is read-only on Vercel
    return openDb();
  }
  if (driver() === 'postgres') throw new Error('Postgres driver is prepared but not enabled: apply lib/db/schema.pg.sql, add the pg client and DATABASE_URL after user approval.');
  throw new Error(`Unknown DB_DRIVER ${driver()}`);
}
/** Postgres health check for the batch gate (pass as opts.healthFn once a client exists). */
export async function pgHealthCheck(client) {
  try { const r = await client.query('SELECT 1 AS x'); return { ok: r.rows?.[0]?.x === 1, detail: 'ok' }; }
  catch (e) { return { ok: false, detail: `postgres unreachable or paused: ${e.message}` }; }
}
