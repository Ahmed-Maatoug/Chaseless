import { withSeo } from '@/components/site/seo';
import Link from 'next/link';
import { Page, Section } from '@/components/site/page-kit';
// Copy: /workspace/startup/growth/page-copy.md (Growth draft, pending the user's approval).
export const metadata = withSeo('/about', { title: 'About — Chaseless', description: 'Chaseless is invoice-reminder software for small agencies, consultancies and trades, run by Ahmed Maatoug from Sousse, Tunisia.' });
export default function AboutPage() {
  return (
    <Page eyebrow="About" title="Built for small firms who'd rather not chase">
      <Section id="what" title="What Chaseless is">
        <p>Chaseless is invoice-reminder software for small agencies, consultancies and trades in the US, UK and EU. Late payments eat time and cash flow, and chasing can feel awkward. Chaseless drafts the reminders, keeps them on schedule and leaves every send up to you.</p>
      </Section>
      <Section id="founder" title="Founder">
        <p><strong>Ahmed Maatoug</strong>, founder of Chaseless.</p>
        <p className="mt-2">Ahmed Maatoug started Chaseless to help small agencies and consultancies get paid on time, with follow-ups designed to protect client relationships.</p>
        <p>Chaseless is run by Ahmed Maatoug from Sousse, Tunisia. Questions go straight to him at <a href="mailto:thunderlock3@gmail.com">thunderlock3@gmail.com</a>.</p>
      </Section>
      <Section id="how" title="How we work">
        <ul><li>You approve every send.</li><li>No tracking cookies.</li><li>The app runs on Vercel in Frankfurt; see <a href="/subprocessors">/subprocessors</a> for where data is stored.</li><li>AI assist will come with paid plans; it&apos;s off and unavailable today.</li></ul>
      </Section>
      <Section id="contact" title="Get in touch">
        <p>See the <Link href="/contact">contact page</Link>.</p>
      </Section>
    </Page>
  );
}
