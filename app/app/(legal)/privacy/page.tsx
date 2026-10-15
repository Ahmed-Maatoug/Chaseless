import { LegalDoc } from '@/components/legal-doc';
export const metadata = { title: 'Privacy policy — Chaseless' };
export default function Page() { return <LegalDoc title="Privacy policy" files={['privacy-policy.md', 'privacy.md']} />; }
