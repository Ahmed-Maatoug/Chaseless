import { withSeo } from '@/components/site/seo';
import { LegalDoc } from '@/components/legal-doc';
export const metadata = withSeo('/subprocessors', { title: 'Subprocessors — Chaseless', description: 'Third-party services Chaseless uses to process data, and their status.' });
export default function Page() { return <LegalDoc title="Subprocessors" files={['subprocessors.md']} />; }
