// Plan gating. Approved split: Pilot 10 invoices; Starter 50 open invoices, 1 user; Growth unlimited + Growth features.
export const GROWTH_FEATURES = ['priorities', 'insights', 'health', 'forecast', 'digest', 'copilot', 'voice'];
export const PLAN_USERS = { pilot: 1, starter: 1, growth: Infinity };
/** True when the client's plan includes `feature`. Non-Growth features are always allowed. Accepts a user row or (db, userId). */
export function planAllows(dbOrUser, userIdOrFeature, maybeFeature) {
  const [u, feature] = maybeFeature === undefined ? [dbOrUser, userIdOrFeature] : [dbOrUser.prepare('SELECT plan FROM users WHERE id=?').get(userIdOrFeature), maybeFeature];
  if (!GROWTH_FEATURES.includes(feature)) return true;
  return u?.plan === 'growth';
}
