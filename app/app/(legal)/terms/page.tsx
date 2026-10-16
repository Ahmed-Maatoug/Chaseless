import { withSeo } from '@/components/site/seo';
import { LegalDoc } from '@/components/legal-doc';
export const metadata = withSeo('/terms', { title: 'Terms of service — Chaseless', description: 'The terms that apply when you use Chaseless.' });
export default function Page() { return <LegalDoc title="Terms of service" files={['terms.md', 'terms-of-service.md']} />; }
