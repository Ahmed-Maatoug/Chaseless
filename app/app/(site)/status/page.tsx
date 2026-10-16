import { withSeo } from '@/components/site/seo';
import type { Metadata } from 'next';
import { MdPage } from '@/components/site/md-page';
import md from '@/components/site/content/status';
export const metadata = withSeo('/status', { title: 'Status — Chaseless', description: 'Service status for Chaseless. Live monitoring is not set up yet; how to report a problem.', alternates: { canonical: '/status' } });
// Honest note, no uptime figures: there is no monitoring yet (ops/site-content/status.md).
export default function StatusPage() {
  return <MdPage eyebrow="Status" md={md} aside={
    <div role="note" className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
      <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground/60" />
      <p><strong className="text-foreground">No live monitoring yet.</strong> This page doesn&apos;t show real-time status or uptime figures.</p>
    </div>} />;
}
