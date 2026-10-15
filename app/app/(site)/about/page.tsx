import Link from 'next/link';
import { Page, Section } from '@/components/site/page-kit';
// Copy: /workspace/startup/growth/page-copy.md (Growth draft, pending the user's approval).
export const metadata = { title: 'About — Chaseless' };
export default function AboutPage() {
  return (
    <Page eyebrow="About" title="Built for small firms who'd rather not chase">
      <Section id="what" title="What Chaseless is">
        <p>Chaseless is invoice-reminder software for small agencies, consultancies and trades in the US, UK and EU. Late payments eat time and cash flow, and chasing can feel awkward. Chaseless drafts the reminders, keeps them on schedule and leaves every send up to you.</p>
      </Section>
      <Section id="founder" title="Founder">
        <p><strong>Ahmed Maatoug</strong>, founder of Chaseless.</p>
        <p className="mt-2">Ahmed Maatoug started Chaseless to help small agencies and consultancies get paid on time, with follow-ups designed to protect client relationships.</p>
      </Section>
      <Section id="contact" title="Get in touch">
        <p>See the <Link href="/contact">contact page</Link>.</p>
      </Section>
    </Page>
  );
}
