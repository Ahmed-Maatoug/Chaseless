import { withSeo } from '@/components/site/seo';
import { LegalDoc } from '@/components/legal-doc';
export const metadata = withSeo('/dpa', { title: 'Data processing agreement — Chaseless', description: 'The GDPR / UK GDPR Article 28 data processing agreement for Chaseless customers.' });
export default function Page() { return <LegalDoc title="Data processing agreement" files={['dpa.md', 'data-processing-agreement.md']} />; }
