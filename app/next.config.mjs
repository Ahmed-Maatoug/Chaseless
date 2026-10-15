// distDir from env so builds (.next-build) never clash with the dev server (.next).
// ALLOWED_ORIGINS: extra hosts allowed to post server actions (CSRF origin check), e.g. '*.trycloudflare.com' for the preview tunnel.
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
export default {
  serverExternalPackages: ['better-sqlite3'],
  distDir: process.env.NEXT_DIST_DIR || '.next',
  experimental: { serverActions: { allowedOrigins: allowed } },
};
