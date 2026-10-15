// Feature flags. Env FLAG_<NAME>=1|0 wins; otherwise the `flags` table (name, enabled); default OFF.
export const FLAGS = ['copilot', 'voice', 'priorities', 'insights', 'onboarding', 'digest', 'streak', 'webllm', 'forecast', 'health', 'wins'];
export function ensureFlags(db) { db.exec('CREATE TABLE IF NOT EXISTS flags(name TEXT PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 0)'); }
export function isEnabled(flag, db = null) {
  if (!FLAGS.includes(flag)) return false;
  const env = process.env[`FLAG_${flag.toUpperCase()}`];
  if (env !== undefined && env !== '') return ['1', 'true', 'on'].includes(env.toLowerCase());
  if (!db) return false;
  try { ensureFlags(db); return !!db.prepare('SELECT enabled FROM flags WHERE name=?').get(flag)?.enabled; } catch { return false; }
}
export function setFlag(db, flag, on) {
  if (!FLAGS.includes(flag)) throw new Error('unknown flag'); ensureFlags(db);
  db.prepare('INSERT INTO flags(name,enabled) VALUES(?,?) ON CONFLICT(name) DO UPDATE SET enabled=excluded.enabled').run(flag, on ? 1 : 0);
}
