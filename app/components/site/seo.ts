import type { Metadata } from 'next';
import { withSeo as base } from '@/lib/seo';
// N11: a page that sets its own openGraph/twitter replaces the parent's, dropping the file-based image.
// This wrapper adds the shared Ledger OG/Twitter image explicitly to every page that uses it.
export const OG_IMAGE = { url: '/opengraph-image.png', width: 1200, height: 630, alt: 'Chaseless: get paid without the awkward follow-ups.' };
export const TW_IMAGE = { url: '/twitter-image.png', width: 1200, height: 630, alt: 'Chaseless: get paid without the awkward follow-ups.' };
export function withSeo(path: string, m: Metadata): Metadata {
  const r = base(path, m);
  return { ...r, openGraph: { images: [OG_IMAGE], ...(r.openGraph || {}) }, twitter: { images: [TW_IMAGE], ...(r.twitter || {}) } };
}
