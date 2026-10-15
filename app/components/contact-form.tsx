import { submitContact } from '@/lib/contact';
import { buttonVariants } from '@/components/ui/button';
// Engineer: logic only. Saves to the DB; nothing is emailed. Designer may restyle.
export function ContactForm({ plan, sent, error }: { plan?: string; sent?: boolean; error?: string }) {
  if (sent) return <p role="status" id="form" className="rounded-md border border-border bg-muted p-3 text-sm">Thanks, we got your message and will reply by email. (Nothing is sent automatically from this form.)</p>;
  const field = 'mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm';
  return (
    <form id="form" action={submitContact} className="grid max-w-lg gap-3" aria-describedby="contact-note">
      {error && <p role="alert" className="text-sm text-destructive">{error === 'rate' ? 'Too many messages. Please try again later.' : 'Please add your name, a valid email and a short message.'}</p>}
      <input type="hidden" name="plan" value={plan || ''} />
      <label className="text-sm font-medium">Name<input name="name" required autoComplete="name" className={field} /></label>
      <label className="text-sm font-medium">Work email<input name="email" type="email" required autoComplete="email" className={field} /></label>
      <label className="text-sm font-medium">Message<textarea name="message" required minLength={5} rows={5} className={field} defaultValue={plan ? `I'm interested in the ${plan} plan.` : ''} /></label>
      <p id="contact-note" className="text-xs text-muted-foreground">We store your message so we can reply. It isn&apos;t shared, and no email is sent automatically. See the <a href="/privacy">privacy policy</a>.</p>
      <button className={buttonVariants({ className: 'justify-self-start' })}>Send message</button>
    </form>
  );
}
