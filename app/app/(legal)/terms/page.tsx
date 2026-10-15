import { LegalDoc } from '@/components/legal-doc';
export const metadata = { title: 'Terms of service — Chaseless' };
export default function Page() { return <LegalDoc title="Terms of service" files={['terms.md', 'terms-of-service.md']} />; }
