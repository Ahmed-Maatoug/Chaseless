import { withSeo } from '@/components/site/seo';
import type { Metadata } from 'next';
import { Page, Section } from '@/components/site/page-kit';
import { BookForm } from './book-form';
// Bullets drawn only from /workspace/startup/sales/demo-script.md.
export const metadata = withSeo('/book', {
  title: 'Book a demo — Chaseless',
  description: 'Book a 15-minute Chaseless demo: see how overdue invoices are drafted, approved and tracked, with you in control of every reminder.',
  alternates: { canonical: '/book' },
});
const SEE = [
  'Importing a CSV of your invoices (debtor, email, invoice no., amount, currency, due date).',
  'A dashboard that shows key numbers per currency (GBP, USD, EUR), with no mixing.',
  'Marking invoices paid, replied or promised, which stops their pending reminders.',
  'Client pages listing everyone who owes you, worst first, with an activity timeline.',
  'Approvals: you approve every reminder before anything is sent.',
  'The Chase panel (⌘J / Ctrl+J): today’s cards, plus chat that answers from your own invoices and never sends anything.',
  "AI assist will come with paid plans; it's off and unavailable today.",
];
export default function BookPage() {
  return (
    <Page eyebrow="Book a demo" title="See Chaseless in a 15-minute demo" sub="A short walkthrough on the live app, with time for your questions. Tell us a few times that suit you and we’ll confirm by email.">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <Section id="see" title="What you’ll see">
          <ul>{SEE.map((s) => <li key={s}>{s}</li>)}</ul>
          <p>Plans start with a $49 pilot covering up to 10 overdue invoices for 30 days.</p>
        </Section>
        <section aria-labelledby="request-title" className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <h2 id="request-title" className="text-2xl font-semibold tracking-tight text-foreground">Request a time</h2>
          <p className="mt-2 text-sm text-muted-foreground">Submitting opens your email app with a prefilled message. Nothing is sent until you press send.</p>
          <BookForm />
        </section>
      </div>
    </Page>
  );
}
