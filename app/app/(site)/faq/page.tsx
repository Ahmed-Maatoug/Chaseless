import { withSeo } from '@/components/site/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Page, Section, QA } from '@/components/site/page-kit';
import { faqV2 } from '@/components/site/copy-v2';
export const metadata = withSeo('/faq', { title: 'FAQ — Chaseless', description: 'Answers about approvals, data, AI, the $49 pilot, cancelling and support.', alternates: { canonical: '/faq' } });
export default function FaqPage() {
  return (
    <Page eyebrow="FAQ" title="Questions, answered" sub={<>Can&apos;t find it here? Read the <Link className="text-link underline underline-offset-4" href="/docs">docs</Link> or <Link className="text-link underline underline-offset-4" href="/contact">contact us</Link>.</>}>
      <Section id="faq" title="Frequently asked questions">
        {faqV2.map(f => <QA key={f.q} q={f.q}><p>{f.a.includes('/subprocessors') ? <>Only you and the providers listed on our <Link href="/subprocessors">subprocessors page</Link>. The app runs on Vercel in Frankfurt.</> : f.a}</p></QA>)}
      </Section>
    </Page>
  );
}
