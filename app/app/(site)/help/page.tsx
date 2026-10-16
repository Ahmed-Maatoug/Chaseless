import { withSeo } from '@/components/site/seo';
import Link from 'next/link';
import { Page, Section, QA } from '@/components/site/page-kit';
import { flagOn } from '@/components/app/data';
// Copy: /workspace/startup/ops/help-faq-contact.md (Ops, 15 Oct 2026). [FLAG: x] blocks render only when that flag is on.
export const metadata = withSeo('/help', { title: 'Help and FAQ — Chaseless', description: 'How Chaseless drafts reminders, the reminder schedule, approvals, opt-outs and answers to common questions.' });
export const dynamic = 'force-dynamic';
const STAGES = [['3 days before due', 'Friendly heads-up'], ['3 days after due', 'Friendly reminder'], ['10 days after due', 'Follow-up'], ['21 days after due', 'Second follow-up'], ['35 days after due', 'Second follow-up']];
export default function HelpPage() {
  const f = { onboarding: flagOn('onboarding'), health: flagOn('health'), wins: flagOn('wins'), streak: flagOn('streak'), digest: flagOn('digest'), copilot: flagOn('copilot') };
  return (
    <Page eyebrow="Help" title="Chaseless help" sub={<>Chaseless is software that drafts polite payment reminders for your business-to-business invoices. You approve every reminder before it goes out, and it&apos;s designed to protect client relationships.</>}>
      <p className="-mt-8 text-muted-foreground">Can&apos;t find what you need? See the <a className="text-link underline underline-offset-4" href="#faq">FAQ</a> or <Link className="text-link underline underline-offset-4" href="/contact">contact us</Link>.</p>
      <nav aria-label="On this page" className="rounded-xl border border-border bg-card p-5 text-sm">
        <ul className="grid gap-2 sm:grid-cols-3">
          {[['#start', 'Getting started'], ['#articles', 'Help articles'], ['#faq', 'FAQ']].map(([h, t]) => <li key={h}><a className="text-link underline underline-offset-4" href={h}>{t}</a></li>)}
        </ul>
      </nav>

      <Section id="start" title="Getting started (about 10 minutes)">
        <ol>
          <li><strong>Create your account</strong> at <Link href="/signup">/signup</Link>. Enter your business name (it signs every reminder, so use the name your clients know), your email and a password of 8+ characters.</li>
          <li><strong>Import your unpaid invoices</strong> at <code>/import</code> (CSV). See <a href="#import">Import invoices</a> below.</li>
          <li><strong>Optional: set your baseline</strong> at <code>/baseline</code> so you can compare days-to-pay before and after.</li>
          <li><strong>Generate drafts</strong> on the Dashboard with <strong>Generate due reminder drafts</strong>. Nothing is sent at this step.</li>
          <li><strong>Review and approve</strong> at <code>/approvals</code>. Tick <strong>Still unpaid</strong> for each invoice you want chased, then <strong>Approve ticked reminders</strong>.</li>
          <li><strong>Mark outcomes</strong> as clients pay, reply or promise a date. Reminders for that invoice stop.</li>
        </ol>
        {f.onboarding && <p>Prefer a guided tour? Open the <strong>Setup wizard</strong> (<code>/onboarding</code>) from the sidebar or the command menu.</p>}
      </Section>

      <Section id="articles" title="Help articles">
        <h3 id="import">Import invoices</h3>
        <p>Upload or paste a CSV at <code>/import</code> with these columns (header row optional):</p>
        <pre tabIndex={0} aria-label="CSV example" className="overflow-x-auto rounded-lg border border-border bg-muted p-4 text-xs text-foreground"><code>{'debtor_name,debtor_email,invoice_no,amount,currency,due_date\nExample Studio Ltd,ap@example.com,INV-100,1200,GBP,2026-09-30'}</code></pre>
        <ul>
          <li><code>currency</code> is a 3-letter code (USD, GBP, EUR…). <code>due_date</code> is YYYY-MM-DD.</li>
          <li>Optional <code>debtor_tz</code> column with your client&apos;s time zone (e.g. <code>Europe/London</code>). If you leave it out, UTC is used.</li>
          <li>Import <strong>unpaid</strong> invoices only. A file with a <code>paid_date</code> column is rejected; past payments belong in the baseline.</li>
          <li>Rows with errors and duplicate invoice numbers are skipped and listed so you can fix them.</li>
          <li>If a file would take you over your plan&apos;s open-invoice limit (Pilot 10, Starter 50; Growth unlimited), nothing in that file is imported. Remove rows, mark invoices paid, or upgrade.</li>
          <li>Only import invoices to <strong>business</strong> clients that are genuinely owed. Don&apos;t include sensitive personal data.</li>
        </ul>
        <h3>Set your days-to-pay baseline</h3>
        <p>At <code>/baseline</code>, add past paid invoices as two dates each (<code>due_date,paid_date</code>). No names, emails, amounts or invoice numbers; any other column is rejected. You can clear the baseline at any time. The Dashboard then compares your average days-to-pay before and after chasing.</p>
        <h3>How reminders are scheduled</h3>
        <p>When you click <strong>Generate due reminder drafts</strong> on the Dashboard, Chaseless drafts the latest stage that&apos;s due for each invoice:</p>
        <table className="w-full text-left text-sm"><thead><tr className="border-b border-border text-foreground"><th scope="col" className="py-2 font-medium">When</th><th scope="col" className="py-2 font-medium">Tone</th></tr></thead>
          <tbody>{STAGES.map(([w, t]) => <tr key={w} className="border-b border-border/60"><td className="py-2">{w}</td><td className="py-2">{t}</td></tr>)}</tbody></table>
        <p>Only the latest due stage is drafted, so a client never gets a pile of catch-up emails. Drafts are written from templates, signed with your business name.</p>
        <h3>Review and approve reminders</h3>
        <ol>
          <li>Read each draft at <code>/approvals</code>: recipient, subject and body.</li>
          <li>Edit the subject or body if you like. Edits are saved when you approve. The opt-out link is always kept.</li>
          <li>Tick <strong>Still unpaid</strong> for each invoice you want chased. Unticked drafts are not sent.</li>
          <li>Click <strong>Approve ticked reminders</strong>.</li>
        </ol>
        <p>Nothing goes out without your approval.</p>
        <h3>What happens after you approve</h3>
        <p>Approved reminders are sent only when every safety rule passes. If a rule isn&apos;t met yet, the reminder waits and the reason is shown:</p>
        <ul>
          <li><strong>One email per client every 5 days at most.</strong></li>
          <li><strong>Business hours only:</strong> Monday–Friday, 09:00–17:00 in your client&apos;s time zone.</li>
          <li><strong>Opted-out addresses are never emailed.</strong></li>
          <li><strong>Automatic pause</strong> of your account&apos;s sending if bounces go above 2% or spam complaints above 0.1% of sent reminders.</li>
        </ul>
        <p>The <strong>Outbox</strong> (<code>/outbox</code>) shows what has been sent.</p>
        <h3>Mark an invoice paid, replied or promised</h3>
        <p>On <code>/invoices</code> or the Dashboard, use the invoice&apos;s <strong>Actions</strong> menu. Marking an invoice <strong>paid</strong>, <strong>replied</strong> or <strong>promised</strong> cancels its pending reminders. For promised, add the date the client gave you. Reply detection isn&apos;t automatic yet, so mark replies by hand.</p>
        <h3>Undo a status change</h3>
        <p>Marked something by mistake? Use <strong>Undo</strong> on that invoice to restore its previous status. Undo isn&apos;t possible if restoring the invoice would take you over your plan&apos;s active-invoice limit.</p>
        <h3>Clients</h3>
        <p>See each client and their invoices in one place at <code>/clients</code>. Click a client to open their page.{f.health && ' Each client shows a payment health indicator.'}</p>
        <h3>Opt-outs</h3>
        <p>Every reminder ends with an opt-out link. If your client uses it, they get no more automated reminders from your account, and pending reminders to that address are cancelled. You can still email them yourself.</p>
        {f.wins && <><h3>Wins</h3><p>See invoices that were paid after chasing at <code>/wins</code>.{f.streak && ' Keep your streak going by getting invoices paid.'}</p></>}
        {f.digest && <><h3>Weekly digest</h3><p>A weekly summary of your invoices and reminders at <code>/digest</code>.</p></>}
        {f.copilot && <><h3>AI assist (optional, off by default)</h3>
          <p>AI assist is off until you turn it on in <strong>Settings → AI assist</strong>.</p>
          <ul>
            <li>When on, your questions and the invoice details they mention are sent to Google (Gemini) to answer them. On Gemini&apos;s free tier, Google may use these prompts to improve its products.</li>
            <li>Reminder emails are still written from templates. AI never sends anything.</li>
            <li>Turn it off at any time in Settings.</li>
          </ul>
          <p>Open the <strong>Chase copilot</strong> with ⌘J (Ctrl+J on Windows) or from the command menu.</p></>}
        <h3>Keyboard shortcuts and the command menu</h3>
        <p>Press <strong>⌘K</strong> (Ctrl+K on Windows) to open the command menu. From there you can:</p>
        <ul>
          <li>Go to any page: press <strong>G</strong> then a letter. D Dashboard, I Invoices, C Clients, A Approvals, O Outbox, S Settings (plus W Wins and R Weekly digest where available).</li>
          <li>Import invoices (CSV), review and approve drafts, set your days-to-pay baseline.</li>
          <li>Toggle dark/light theme, or log out.</li>
        </ul>
        <h3>Forgot your password</h3>
        <p>At <Link href="/forgot">/forgot</Link>, enter your email and we&apos;ll send a single-use reset link that expires after 1 hour.</p>
        <h3>Delete your account</h3>
        <p><strong>Account → Delete account</strong> permanently erases your account and data. See the <a href="#faq">FAQ</a> for exactly what&apos;s removed.</p>
      </Section>

      <Section id="faq" title="Frequently asked questions">
        <h3>About Chaseless</h3>
        <QA q="Is Chaseless a debt collection agency?"><p>No. Chaseless is software for business-to-business invoices. Reminders are written as your business; we never act as a collector or contact consumers.</p></QA>
        <QA q="Does anything send without me?"><p>No. It&apos;s software, you approve every reminder. Unticked or unapproved drafts are never sent.</p></QA>
        <QA q="What if a client already paid?"><p>You confirm each invoice is still unpaid before every batch, and reminders stop as soon as it&apos;s marked paid.</p></QA>
        <QA q="Can I edit drafts?"><p>Yes. Every draft&apos;s subject and body is editable before you approve it. The opt-out link always stays.</p></QA>
        <QA q="How do you protect my client relationships?"><p>Chaseless is designed to protect client relationships: polite tone, no threats ever, at most one email per client every 5 days, business hours only in your client&apos;s time zone, and an opt-out link in every email.</p></QA>
        <h3>Billing</h3>
        <QA q="What does it cost?">
          <ul>
            <li><strong>Pilot – $49 one-off:</strong> up to 10 invoices over 30 days. We set it up with you, and our team reviews drafts alongside you. Every reminder still needs your approval.</li>
            <li><strong>Starter – $39/month:</strong> 1 user, up to 50 open invoices, reminder drafts written from templates that you approve, dashboard and cash-in schedule.</li>
            <li><strong>Growth – $99/month:</strong> everything in Starter, plus unlimited invoices, client health pages, a daily chase list and optional AI chat and voice (off by default; when on, your questions go to Google Gemini). {flagOn('forecast') && f.digest ? 'Includes the forecast and weekly digest.' : 'Forecast and weekly digest are coming soon.'}</li>
          </ul>
          <p>Prices are in USD and exclude VAT/sales tax where applicable. No success fees or commission on amounts recovered. See <Link href="/pricing">pricing</Link>.</p>
        </QA>
        <QA q='What counts as an "open" invoice?'><p>An invoice that&apos;s open, replied or promised. Paid invoices don&apos;t count toward your limit.</p></QA>
        <QA q="On the Pilot, who sees my data?"><p>Our team reviews your drafts with you, so they see your invoice and client contact details. Our reviewers are based in Tunisia. See the <Link href="/privacy">Privacy Policy</Link> and <Link href="/dpa">DPA</Link> for how that data is protected.</p></QA>
        <QA q="How do I sign up for a plan?"><p>Online checkout isn&apos;t open yet. <Link href="/contact">Contact us</Link> to start a pilot or ask about a plan.</p></QA>
        <QA q="Can I cancel?"><p>Yes. You can cancel a monthly plan at any time, and it stays active until the end of the period you&apos;ve paid for. The Pilot is a one-off payment and doesn&apos;t renew.</p><p>Cancelling stops future charges. To erase your data as well, delete your account (see below).</p></QA>
        <h3>Data and privacy</h3>
        <QA q="Where is my data stored?"><p>The public demo runs on Vercel in Frankfurt (EU) and uses sample data only. Our subprocessors are listed on the <Link href="/subprocessors">Subprocessors</Link> page.</p></QA>
        <QA q="Is there a data processing agreement?"><p>Yes. Read the <Link href="/dpa">DPA</Link>.</p></QA>
        <QA q="How is my login protected?"><p>Passwords are stored only as a salted hash, never in plain text, and sessions use random tokens in secure cookies.</p></QA>
        <QA q="What's deleted when I delete my account?"><p>Account → Delete account permanently erases from our database: your account, invoices, drafts, sent reminders, outbox history, opt-out records, baseline, digest links, client preferences and analytics events linked to you.</p><p>We keep only a <strong>hashed suppression list</strong> of email addresses that opted out of reminders, so those people are never contacted through Chaseless again. The addresses aren&apos;t stored in readable form and the list isn&apos;t used for anything else.</p></QA>
        <h3>AI</h3>
        <QA q="Does Chaseless use AI to write my reminders?"><p>No. Reminder emails are written from templates. AI never sends anything.</p></QA>
        {f.copilot && <QA q="What's AI assist?"><p>An optional assistant that answers questions about your invoices. It&apos;s off by default; you turn it on in Settings. When on, your questions and the invoice details they mention are sent to Google (Gemini). On Gemini&apos;s free tier, Google may use these prompts to improve its products. You can turn it off at any time.</p></QA>}
        <h3>Deliverability</h3>
        <QA q="Will emails land in spam?"><p>Your reminders are capped at one per client every 5 days and only go out in business hours. Sending pauses automatically if bounces exceed 2% or spam complaints exceed 0.1%.</p></QA>
        <QA q="What happens when someone opts out?"><p>They&apos;re never emailed by your account again, and any pending reminders to them are cancelled.</p></QA>
      </Section>
    </Page>
  );
}
