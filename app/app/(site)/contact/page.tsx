import { withSeo } from '@/components/site/seo';
import Link from 'next/link';
import { Page, Section } from '@/components/site/page-kit';
import { buttonVariants } from '@/components/ui/button';
// Copy: /workspace/startup/ops/help-faq-contact.md (Ops, 15 Oct 2026). No form: nothing on this page sends email.
export const metadata = withSeo('/contact', { title: 'Contact — Chaseless', description: 'Get in touch with Chaseless about the product, privacy or your account.' });
const EMAIL = 'thunderlock3@gmail.com';
export default function ContactPage() {
  return (
    <Page eyebrow="Contact" title="Contact us" sub="We're a small team and happy to help.">
      <Section id="ask" title="Questions or the pilot">
        <p><strong>Interested in the pilot or have a question? Reply to the email you received from us.</strong></p>
        <p>Or write to us directly:</p>
        <p><a className={buttonVariants({ className: '!no-underline !text-primary-foreground' })} href={`mailto:${EMAIL}?subject=Chaseless`}>Email {EMAIL}</a></p>
        <p>The $49 pilot covers up to 10 invoices over 30 days, and we set it up with you. Chaseless is software, you approve every reminder, and it&apos;s designed to protect client relationships.</p>
        <p>Before you write, the <Link href="/help">Help</Link> and <Link href="/help#faq">FAQ</Link> pages may already have your answer.</p>
      </Section>
      <Section id="legal" title="Legal">
        <ul>
          <li><Link href="/privacy">Privacy Policy</Link></li>
          <li><Link href="/dpa">Data Processing Agreement</Link></li>
          <li><Link href="/subprocessors">Subprocessors</Link></li>
          <li><Link href="/terms">Terms</Link></li>
        </ul>
      </Section>
    </Page>
  );
}
