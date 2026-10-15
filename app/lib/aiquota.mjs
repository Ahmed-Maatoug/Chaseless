// Gemini budget for the public demo. Real (non-demo) accounts are not capped here.
// - 3 LLM calls per demo session per day: signed counter cookie `cq` (HMAC with SESSION_SECRET) so it works across Vercel functions.
// - 3 per IP per day and a global daily budget per instance (default 12): in memory, best effort. Each Vercel instance
//   has its own counters and they reset on cold start, so the real ceiling is (instances x budget).
// - Owner bypass: cookie `owner` = sha256(OWNER_COPILOT_TOKEN), set via /owner?token=..., checked server-side.
import crypto from 'node:crypto';
export const RESTING_LINE = "Live AI is resting for today, so here's a quick answer instead.";
export const LIMITS = { perSession: 3, perIp: 3, globalDaily: Number(process.env.DEMO_AI_DAILY_BUDGET || 12) };
const mem = { day: '', ip: new Map(), global: 0 };
const dayOf = (now) => new Date(now).toISOString().slice(0, 10);
const roll = (d) => { if (mem.day !== d) { mem.day = d; mem.ip.clear(); mem.global = 0; } };
const secret = () => process.env.SESSION_SECRET || process.env.OWNER_COPILOT_TOKEN || 'dev-only-quota-secret';
const sig = (s) => crypto.createHmac('sha256', secret()).update(`cq|${s}`).digest('base64url').slice(0, 22);
export const sha = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
export function readCounter(cookie, now = Date.now()) {
  const d = dayOf(now); const [cd, n, s] = String(cookie || '').split('.');
  if (cd !== d || !/^\d+$/.test(n || '') || s !== sig(`${cd}.${n}`)) return 0;
  return Number(n);
}
export const writeCounter = (n, now = Date.now()) => { const v = `${dayOf(now)}.${n}`; return `${v}.${sig(v)}`; };
export function isOwner(ownerCookie) {
  const t = process.env.OWNER_COPILOT_TOKEN; if (!t || !ownerCookie) return false;
  const a = Buffer.from(sha(t)); const b = Buffer.from(String(ownerCookie));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function ownerTokenOk(token) {
  const t = process.env.OWNER_COPILOT_TOKEN; if (!t || !token) return false;
  const a = Buffer.from(sha(t)); const b = Buffer.from(sha(token)); return crypto.timingSafeEqual(a, b);
}
/** Decide whether this demo request may call the LLM. Returns { allow, reason, cookie } (cookie = new counter value to set). */
export function takeQuota({ isDemo, owner, counterCookie, ip, now = Date.now() }) {
  if (owner) return { allow: true, reason: 'owner' };
  if (!isDemo) return { allow: true, reason: 'account' };
  const d = dayOf(now); roll(d);
  const n = readCounter(counterCookie, now); const ipn = mem.ip.get(ip || 'unknown') || 0;
  if (n >= LIMITS.perSession) return { allow: false, reason: 'session' };
  if (ipn >= LIMITS.perIp) return { allow: false, reason: 'ip' };
  if (mem.global >= LIMITS.globalDaily) return { allow: false, reason: 'global' };
  mem.ip.set(ip || 'unknown', ipn + 1); mem.global++;
  return { allow: true, reason: 'demo', cookie: writeCounter(n + 1, now) };
}
export const _resetForTests = () => { mem.day = ''; mem.ip.clear(); mem.global = 0; };
