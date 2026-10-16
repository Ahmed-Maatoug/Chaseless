import type { MetadataRoute } from 'next';
const base = process.env.BASE_URL || 'http://localhost:3000';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/pricing', '/about', '/help', '/contact', '/book', '/docs', '/faq', '/security', '/status', '/privacy', '/terms', '/dpa', '/subprocessors'].map((p) => ({ url: base + p }));
}
