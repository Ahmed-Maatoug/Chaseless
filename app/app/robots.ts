import type { MetadataRoute } from 'next';
const base = process.env.BASE_URL || 'http://localhost:3000';
// Demo/preview: marketing pages may be indexed; the app, API and token pages never.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/dashboard', '/approvals', '/invoices', '/clients', '/copilot', '/digest', '/optout/', '/reset', '/admin', '/account', '/settings', '/outbox', '/import', '/baseline', '/wins', '/onboarding', '/forecast', '/owner', '/demo', '/logout', '/signup', '/forgot', '/error-test'] }], sitemap: `${base}/sitemap.xml` };
}
