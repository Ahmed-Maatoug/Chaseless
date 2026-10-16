import type { MetadataRoute } from 'next';
const base = process.env.BASE_URL || 'http://localhost:3000';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/pricing', '/about', '/help', '/contact', '/book', '/privacy', '/terms', '/dpa', '/subprocessors', '/login'].map((p) => ({ url: base + p }));
}
