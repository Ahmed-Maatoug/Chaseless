import type { Metadata } from 'next';
// Per-page SEO: keeps the page's own title/description and adds canonical, OpenGraph and Twitter card.
// The OG/Twitter image comes from app/opengraph-image.png and app/twitter-image.png.
export function withSeo(path: string, m: Metadata): Metadata {
  const t = m.title as Metadata['title'];
  const title = typeof t === 'string' ? t : t && typeof t === 'object' && 'absolute' in t ? String(t.absolute) : undefined;
  const description = m.description ?? undefined;
  return {
    ...m,
    alternates: { canonical: path, ...(m.alternates || {}) },
    openGraph: { type: 'website', siteName: 'Chaseless', url: path, title, description, ...(m.openGraph || {}) },
    twitter: { card: 'summary_large_image', title, description, ...(m.twitter || {}) },
  };
}
