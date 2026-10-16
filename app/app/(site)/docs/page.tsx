import { withSeo } from '@/components/site/seo';
import type { Metadata } from 'next';
import { MdPage } from '@/components/site/md-page';
import md from '@/components/site/content/docs';
export const metadata = withSeo('/docs', { title: 'Docs — Chaseless', description: 'How to set up Chaseless: import invoices, approve reminders, safety rules, AI assist, plans and your data.', alternates: { canonical: '/docs' } });
const TOC = [['getting-started', 'Getting started'], ['import-invoices-csv', 'Import invoices'], ['approval-gating', 'Approval gating'], ['safety-rules', 'Safety rules'], ['ai-assist-coming-with-paid-plans', 'AI assist (coming with paid plans)'], ['plans', 'Plans'], ['delete-your-account', 'Delete your account']];
export default function DocsPage() {
  return <MdPage eyebrow="Docs" md={md} aside={<nav aria-label="On this page" className="flex flex-wrap gap-2 text-sm">{TOC.map(([id, t]) => <a key={id} href={`#${id}`} className="rounded-full border border-border bg-card px-3 py-1 text-muted-foreground no-underline hover:text-foreground">{t}</a>)}</nav>} />;
}
