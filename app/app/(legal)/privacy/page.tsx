import { withSeo } from '@/components/site/seo';
import { LegalDoc } from '@/components/legal-doc';
export const metadata = withSeo('/privacy', { title: 'Privacy policy — Chaseless', description: 'How Chaseless collects, uses and protects personal data.' });
export default function Page() { return <LegalDoc title="Privacy policy" files={['privacy-policy.md', 'privacy.md']} />; }
