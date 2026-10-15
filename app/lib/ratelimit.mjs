// In-memory fixed-window rate limiter (per process; resets on restart). Fine for a single-instance preview.
const buckets = new Map();
export const LIMITS = { login: [10, 15 * 60e3], reset: [5, 60 * 60e3], signup: [5, 60 * 60e3], waitlist: [5, 60 * 60e3], optout: [20, 60 * 60e3], write: [120, 60e3], copilot: [30, 60e3] };
export function rateLimit(action, key, now = Date.now()) {
  const [max, win] = LIMITS[action] || [10, 60e3];
  const k = `${action}:${String(key).toLowerCase()}`;
  let b = buckets.get(k);
  if (!b || now - b.start >= win) { b = { start: now, n: 0 }; buckets.set(k, b); }
  b.n++;
  return { ok: b.n <= max, retryInSec: Math.ceil((b.start + win - now) / 1000) };
}
export function _resetRateLimits() { buckets.clear(); }
