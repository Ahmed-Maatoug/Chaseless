'use client';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { buttonVariants } from '@/components/ui/button';
import { bookingEmail, BOOKING_URL } from '@/lib/booking';

const VOLUMES = ['1–10', '11–50', '51–200', '200+'];
const label = 'block text-sm font-medium text-foreground';
const field = 'mt-1.5';
const err = 'mt-1 text-xs text-red-600 dark:text-red-400';
type Errors = Partial<Record<'name' | 'email' | 'company' | 'volume' | 'tz' | 'times', string>>;

export function BookForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [href, setHref] = useState('');
  const guessTz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? '').trim();
    const d = { name: v('name'), email: v('email'), company: v('company'), volume: v('volume'), tz: v('tz'), times: [v('t1'), v('t2'), v('t3')].filter(Boolean), note: v('note') };
    const next: Errors = {};
    if (!d.name) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) next.email = 'Please enter a valid work email.';
    if (!d.company) next.company = 'Please enter your company.';
    if (!d.volume) next.volume = 'Please pick a rough range.';
    if (!d.tz) next.tz = 'Please enter your time zone.';
    if (d.times.length < 2) next.times = 'Please suggest at least 2 times.';
    setErrors(next);
    if (Object.keys(next).length) {
      const first = e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus();
      return;
    }
    const subject = `Chaseless demo request — ${d.company}`;
    const body = [
      'Hi Ahmed,', '', 'I’d like to book a 15-minute Chaseless demo.', '',
      `Name: ${d.name}`, `Work email: ${d.email}`, `Company: ${d.company}`,
      `Open invoices per month (rough): ${d.volume}`, `Time zone: ${d.tz}`, '',
      'Preferred times:', ...d.times.map((t, i) => `${i + 1}. ${t}`),
      ...(d.note ? ['', `Note: ${d.note}`] : []), '', 'Thanks,', d.name,
    ].join('\n');
    const url = BOOKING_URL || `mailto:${bookingEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setHref(url);
    window.location.href = url;
  }

  const inv = (k: keyof Errors) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `${k}-error` : undefined });
  const E = ({ k }: { k: keyof Errors }) => errors[k] ? <p id={`${k}-error`} className={err}>{errors[k]}</p> : null;

  return (
    <form noValidate onSubmit={onSubmit} className="mt-6 space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="name" className={label}>Name</label><Input id="name" name="name" autoComplete="name" required className={field} {...inv('name')} /><E k="name" /></div>
        <div><label htmlFor="email" className={label}>Work email</label><Input id="email" name="email" type="email" autoComplete="email" required className={field} {...inv('email')} /><E k="email" /></div>
        <div><label htmlFor="company" className={label}>Company</label><Input id="company" name="company" autoComplete="organization" required className={field} {...inv('company')} /><E k="company" /></div>
        <div><label htmlFor="volume" className={label}>Open invoices per month (rough)</label>
          <select id="volume" name="volume" required defaultValue="" className={`${field} flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring`} {...inv('volume')}>
            <option value="" disabled>Choose…</option>{VOLUMES.map((o) => <option key={o} value={o}>{o}</option>)}
          </select><E k="volume" /></div>
      </div>
      <div><label htmlFor="tz" className={label}>Time zone</label><Input id="tz" name="tz" defaultValue={guessTz} placeholder="e.g. Europe/London" required className={field} {...inv('tz')} suppressHydrationWarning /><E k="tz" /></div>
      <fieldset aria-describedby={errors.times ? 'times-error' : 'times-hint'}>
        <legend className={label}>Preferred times (2–3)</legend>
        <p id="times-hint" className="mt-1 text-xs text-muted-foreground">For example “Tue 21 Oct, 15:00”.</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((n) => <div key={n}><label htmlFor={`t${n}`} className="sr-only">Preferred time {n}{n === 3 ? ' (optional)' : ''}</label><Input id={`t${n}`} name={`t${n}`} placeholder={n === 3 ? 'Option 3 (optional)' : `Option ${n}`} aria-invalid={errors.times && n < 3 ? true : undefined} /></div>)}
        </div><E k="times" />
      </fieldset>
      <div><label htmlFor="note" className={label}>Note <span className="font-normal text-muted-foreground">(optional)</span></label>
        <textarea id="note" name="note" rows={3} className={`${field} w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring`} /></div>
      <button type="submit" className={buttonVariants({ size: 'lg', className: 'w-full sm:w-auto' })}>Request demo by email</button>
      <p className="text-xs text-muted-foreground" aria-live="polite">{href ? <>Your email app should open now. If it didn’t, <a className="text-link underline underline-offset-4" href={href}>open it here</a> or write to {bookingEmail}.</> : <>Prefer to write directly? Email <a className="text-link underline underline-offset-4" href={`mailto:${bookingEmail}?subject=${encodeURIComponent('Chaseless demo request')}`}>{bookingEmail}</a>.</>}</p>
    </form>
  );
}
