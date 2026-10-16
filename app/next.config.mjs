// distDir from env so builds (.next-build) never clash with the dev server (.next).
// ALLOWED_ORIGINS: extra hosts allowed to post server actions (CSRF origin check), e.g. '*.trycloudflare.com' for the preview tunnel.
import { PHASE_PRODUCTION_BUILD, PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
// CSP (production): the browser may only talk to our own origin. The Gemini call is server-side, so it is not in connect-src.
export const CSP = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self'", "worker-src 'self' blob:",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
export default (phase) => {
  // A non-production NODE_ENV during `next build` breaks the /404 and /500 prerender
  // ("<Html> should not be imported…" / "Cannot read properties of null (reading 'useContext')"). Fail fast instead of flaking.
  if (phase === PHASE_PRODUCTION_BUILD && process.env.NODE_ENV && process.env.NODE_ENV !== 'production') {
    throw new Error(`next build needs NODE_ENV=production (got "${process.env.NODE_ENV}"). Use npm run build / build:safe.`);
  }
  return {
    serverExternalPackages: ['better-sqlite3'],
    poweredByHeader: false,
    // Always put metadata (title, description, canonical, OG) in <head>, not streamed, so crawlers and Lighthouse see it.
    htmlLimitedBots: /.*/,
    outputFileTracingIncludes: { '/**': ['./content/legal/*.md', './seed/*.csv'] },
    distDir: process.env.NEXT_DIST_DIR || '.next',
    experimental: { serverActions: { allowedOrigins: allowed } },
    async headers() {
      if (phase === PHASE_DEVELOPMENT_SERVER) return []; // dev needs eval for HMR
      return [{ source: '/:path*', headers: [{ key: 'Content-Security-Policy', value: CSP }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self)' }] }];
    },
  };
};
