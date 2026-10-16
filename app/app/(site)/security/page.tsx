import { withSeo } from '@/components/site/seo';
import type { Metadata } from 'next';
import { MdPage } from '@/components/site/md-page';
import md from '@/components/site/content/security';
export const metadata = withSeo('/security', { title: 'Security — Chaseless', description: 'The security measures Chaseless has in place today: password hashing, session cookies, CSP, EU hosting, and no AI provider in use today.', alternates: { canonical: '/security' } });
export default function SecurityPage() { return <MdPage eyebrow="Security" md={md} />; }
