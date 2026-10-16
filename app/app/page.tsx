import { withSeo } from '@/components/site/seo';
import { db, currentUser } from '@/lib/server';
import Link from 'next/link';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { logEvent } from '@/lib/core.mjs';
import { hero, problem, steps, why, plans, pricingNote, faq, footerCta, checkoutEnabled } from '@/lib/copy';
import { Button, buttonVariants } from '@/components/ui/button';
import { Reveal } from '@/components/reveal';
import { SiteHeader, SiteFooter } from '@/components/site-header';
import { waitlistDisabled, publicDemoLogin } from '@/lib/preview';
import { tryDemo } from '@/lib/demo-login';
import { heroV2, proofV2, faqV2, finalCtaV2, metaV2 } from '@/components/site/copy-v2';
import { ProductMockup } from '@/components/marketing/product-mockup';
// Meta description: /workspace/startup/growth/page-copy.md (N4).
export const metadata = withSeo('/', { title: { absolute: 'Chaseless: polite invoice reminders you approve' }, openGraph: { title: 'Chaseless', description: 'Get paid on time without the awkward chasing.' }, description: 'Chaseless is invoice-reminder software for small agencies and consultancies. It drafts polite follow-ups, and you approve every one before it goes out.' });
import { ArrowRight, Check, ShieldCheck, PenLine, BadgeCheck, LayoutDashboard, ChevronDown, Briefcase, Lightbulb, Wrench, Clock, Ban, MailCheck } from 'lucide-react';

async function joinWaitlist(fd: FormData) {
  'use server';
  if (waitlistDisabled()) return; // demo: no waitlist collection
  const email = String(fd.get('email') || '').trim().toLowerCase();
  const utm = String(fd.get('utm_source') || '') || null;
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    const r = db.prepare('INSERT OR IGNORE INTO waitlist(email) VALUES(?)').run(email);
    if (r.changes) logEvent(db, null, 'waitlist_signup', { plan_interest: String(fd.get('plan_interest') || 'unknown') }, utm);
  }
  revalidatePath('/');
}

// Reminder sequence mirrors STAGES in lib/core.mjs (-3, +3, +10, +21, +35 days from due date).
const SEQUENCE = [
  { d: '−3 days', t: 'Heads-up', s: 'A friendly note before the due date so it’s on their radar.' },
  { d: '+3 days', t: 'Friendly reminder', s: 'Light touch. “If it’s already paid, thank you.”' },
  { d: '+10 days', t: 'Follow-up', s: 'Asks politely when payment can be expected.' },
  { d: '+21 days', t: 'Second follow-up', s: 'Clear and direct, never threatening.' },
  { d: '+35 days', t: 'Final follow-up', s: 'Plus a nudge to pick up the phone yourself.' },
];
const WHY_ICONS = [PenLine, BadgeCheck, ShieldCheck, LayoutDashboard];

const Eyebrow = ({ children }: { children: React.ReactNode }) => <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-indigo-300">{children}</p>;
const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="text-3xl font-semibold tracking-tight text-balance text-white sm:text-[44px] sm:leading-[1.1]">{children}</h2>;

export default async function Home(props: any) {
  const sp = (await props.searchParams) || {};
  const utm = typeof sp.utm_source === 'string' ? sp.utm_source.slice(0, 100) : null;
  // Server-side, cookieless page-view log (no visitor IDs stored).
  logEvent(db, null, 'landing_view', { utm_campaign: typeof sp.utm_campaign === 'string' ? sp.utm_campaign.slice(0, 100) : null, referrer: (await headers()).get('referer') || null }, utm);
  const checkout = checkoutEnabled();
  const u = await currentUser();

  return (<div className="dark min-h-dvh bg-[#07070a] text-zinc-100 [color-scheme:dark]">
    <SiteHeader signedIn={!!u} tone="dark" />
    <main id="main">
      {/* Hero */}
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden px-4 pt-20 pb-16 sm:px-6 sm:pt-28">
        <div aria-hidden className="anim-grid pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center">
          <div className="anim-aurora h-[520px] w-[900px] rounded-full bg-[conic-gradient(from_180deg,#4f46e5,#7c3aed,#0ea5e9,#4f46e5)] opacity-30 blur-[110px]" />
        </div>
        <div className="mx-auto max-w-4xl text-center">
          <a href="#how" className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pr-3 pl-1 text-xs text-zinc-300 no-underline backdrop-blur transition-colors hover:border-white/20">
            <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-medium text-indigo-200">B2B only</span>For agencies, consultancies &amp; trades<ArrowRight aria-hidden className="size-3" /></a>
          <h1 id="hero-title" className="bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-5xl font-semibold tracking-[-0.04em] text-balance text-transparent sm:text-7xl sm:leading-[1.02]">{heroV2.h1}</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-zinc-300">{heroV2.sub}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {publicDemoLogin() ? <form action={tryDemo}><button className={buttonVariants({ size: 'lg', variant: 'white' })}>Try the live demo<ArrowRight aria-hidden /></button></form>
              : <a className={buttonVariants({ size: 'lg', variant: 'white' })} href="/demo">Try the live demo<ArrowRight aria-hidden /></a>}
            <a className={buttonVariants({ size: 'lg', variant: 'outline', className: 'border-white/15 bg-transparent text-zinc-100 hover:bg-white/10 hover:text-white' })} href="/book">Book a demo</a>
            <a className={buttonVariants({ size: 'lg', variant: 'ghost', className: 'text-zinc-200 hover:bg-white/10 hover:text-white' })} href="/pricing">See pricing</a>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-zinc-300">
            {['You approve every email', 'Max 1 email per client / 5 days', 'Business hours only'].map(t => (
              <li key={t} className="inline-flex items-center gap-1.5"><Check aria-hidden className="size-4 text-emerald-400" />{t}</li>))}
          </ul>
        </div>
        <div id="product" className="mt-16 scroll-mt-20 sm:mt-20"><ProductMockup /></div>
      </section>

      {/* Proof strip: verifiable product facts only (growth/page-copy.md, Polish sprint v2) */}
      <section aria-labelledby="proof-title" className="border-y border-white/10 bg-white/[0.02] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 id="proof-title" className="text-center text-sm font-medium text-zinc-400">What you can count on</h2>
          <ul className="mt-6 grid gap-x-8 gap-y-3 text-sm text-zinc-200 sm:grid-cols-2 lg:grid-cols-3">
            {proofV2.map(t => <li key={t} className="flex items-start gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-400" />{t}</li>)}
          </ul>
        </div>
      </section>

      {/* Problem */}
      <section aria-label="The problem" className="px-4 py-24 sm:px-6 sm:py-32">
        <Reveal className="mx-auto max-w-3xl text-center"><p className="text-2xl font-medium leading-snug tracking-tight text-pretty text-zinc-200 sm:text-[32px]">{problem}</p></Reveal>
      </section>

      {/* Bento */}
      <section aria-labelledby="why-title" className="px-4 pb-24 sm:px-6 sm:pb-32">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-12 max-w-2xl"><Eyebrow>Why Chaseless</Eyebrow><H2 id="why-title">Built to get you paid and keep the client.</H2></Reveal>
          <div className="grid gap-4 md:grid-cols-6">
            {/* Large tile: approval */}
            <Reveal className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-7 md:col-span-4">
              <BentoText i={1} />
              <div aria-hidden className="mt-8 space-y-2.5">
                {[['INV-2038 · Meridian Labs', '11d overdue', true], ['INV-2041 · Harbour & Pine', '24d overdue', true], ['INV-2047 · Oakline Build', 'Paid — skipped', false]].map(([a, b, on]: any) => (
                  <div key={a} className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${on ? 'border-white/10 bg-zinc-900/80' : 'border-white/5 bg-transparent opacity-60'}`}>
                    <span className={`grid size-4 place-items-center rounded border text-[10px] ${on ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-white/20'}`}>{on ? '✓' : ''}</span>
                    <span className="text-zinc-200">{a}</span><span className="ml-auto text-xs text-zinc-400">{b}</span></div>))}
                <div className="flex justify-end pt-1"><span className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-zinc-950">Approve 2 reminders</span></div>
              </div>
            </Reveal>
            {/* Cadence tile */}
            <Reveal delay={0.05} className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 md:col-span-2">
              <BentoText i={2} />
              <div aria-hidden className="mt-8 grid grid-cols-7 gap-1.5">
                {Array.from({ length: 21 }, (_, k) => <span key={k} className={`aspect-square rounded ${k % 5 === 0 ? 'bg-indigo-400' : (k % 7 > 4 ? 'bg-white/[0.03]' : 'bg-white/[0.08]')}`} />)}
              </div>
              <p aria-hidden className="mt-3 flex items-center gap-1.5 text-xs text-zinc-400"><Clock className="size-3.5" />Weekdays, during the client’s business hours</p>
            </Reveal>
            <Reveal delay={0.05} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 md:col-span-2"><BentoText i={0} />
              <div aria-hidden className="mt-6 rounded-lg border border-white/10 bg-zinc-900/80 p-3 font-mono text-[11px] text-zinc-400">From: <span className="text-zinc-200">accounts@yourstudio.example</span><br />Reply-to: <span className="text-zinc-200">you</span></div></Reveal>
            <Reveal delay={0.1} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 md:col-span-2"><BentoText i={3} />
              <div aria-hidden className="mt-6 flex h-16 items-end gap-1">{[30, 45, 38, 60, 52, 72, 66, 84].map((h, k) => <span key={k} className="anim-bar flex-1 rounded-t bg-gradient-to-t from-emerald-500/30 to-emerald-400" style={{ height: `${h}%`, animationDelay: `${k * 0.06}s` }} />)}</div></Reveal>
            <Reveal delay={0.15} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 md:col-span-2">
              <span aria-hidden className="grid size-9 place-items-center rounded-lg border border-white/10 bg-white/5"><Ban className="size-4 text-indigo-300" /></span>
              <h3 className="mt-5 font-semibold text-white">Stops the moment it should</h3>
              <p className="mt-1.5 text-sm text-zinc-400">Mark an invoice paid, replied or promised and pending reminders are cancelled. Opt-outs are honoured automatically.</p></Reveal>
          </div>
        </div>
      </section>

      {/* How it works + timeline */}
      <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-white/10 bg-[radial-gradient(60%_40%_at_50%_0%,rgb(79_70_229/0.12),transparent)] px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-14 max-w-2xl"><Eyebrow>How it works</Eyebrow><H2 id="how-title">Three steps. You stay in charge of every one.</H2></Reveal>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.t}><Reveal delay={i * 0.06} className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <span className="font-mono text-xs text-indigo-300">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold text-white">{s.t}</h3><p className="mt-2 text-sm text-zinc-400">{s.d}</p>
              </Reveal></li>))}
          </ol>
          <Reveal className="mt-20">
            <h3 className="text-xl font-semibold text-white">The reminder sequence</h3>
            <p className="mt-2 max-w-xl text-sm text-zinc-400">Each step is a draft you approve. Tone escalates gently; there are never threats or legal language.</p>
            <ol className="relative mt-10 grid gap-8 md:grid-cols-5 md:gap-4">
              <span aria-hidden className="absolute top-[7px] left-[7px] h-[calc(100%-14px)] w-px bg-gradient-to-b from-indigo-400 via-violet-400 to-rose-400 md:top-[7px] md:left-0 md:h-px md:w-full md:bg-gradient-to-r" />
              {SEQUENCE.map((s, i) => (
                <li key={s.d} className="reveal relative pl-8 md:pl-0 md:pt-8" style={{ '--reveal-delay': `${i * 0.12}s` } as React.CSSProperties}>
                  <span aria-hidden className="absolute top-0 left-0 grid size-[15px] place-items-center rounded-full border border-indigo-300/60 bg-[#07070a]"><span className="size-[7px] rounded-full bg-indigo-300" /></span>
                  <p className="font-mono text-xs text-indigo-300">{s.d}</p>
                  <p className="mt-1 font-medium text-white">{s.t}</p>
                  <p className="mt-1 text-sm text-zinc-400">{s.s}</p>
                </li>))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto mb-14 max-w-2xl text-center"><Eyebrow>Pricing</Eyebrow><H2 id="pricing-title">Start small. Upgrade when it pays for itself.</H2></Reveal>
          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((p, i) => { const featured = p.id === 'pilot'; const [amt, ...rest] = p.price.split(/(?=[\s/])/); return (
              <Reveal key={p.id} delay={i * 0.06} className={`relative flex flex-col rounded-2xl p-7 ${featured ? 'border border-indigo-400/50 bg-gradient-to-b from-indigo-500/15 to-white/[0.02] shadow-[0_0_80px_-20px_rgb(99_102_241/0.6)]' : 'border border-white/10 bg-white/[0.03]'}`}>
                <div className="flex items-center justify-between"><h3 className="font-semibold text-white">{p.name}</h3>{featured && <span className="rounded-full bg-indigo-400/15 px-2.5 py-0.5 text-xs font-medium text-indigo-200">Start here</span>}</div>
                <p className="mt-6"><span className="text-5xl font-semibold tracking-tight text-white">{amt}</span><span className="text-zinc-400">{rest.join('')}</span></p>
                <p className="mt-5 flex-1 text-sm leading-relaxed text-zinc-400">{p.desc}</p>
                <div className="mt-8">
                  {checkout ? <a className={buttonVariants({ className: 'w-full', variant: featured ? 'white' : 'outline' })} href={`/checkout?plan=${p.id}`}>Buy</a>
                    : <Button disabled className={`w-full ${featured ? '' : 'border-white/15 bg-transparent text-zinc-200'}`} variant={featured ? 'white' : 'outline'} title="Checkout is turned off (feature flag)">Checkout coming soon</Button>}
                </div>
              </Reveal>); })}
          </div>
          <p className="mt-8 text-center text-sm text-zinc-400">{pricingNote}{!checkout && <> Want to start now? <a href="/contact" className="text-indigo-300 underline underline-offset-4 hover:text-white">Contact us</a> or see <a href="/pricing" className="text-indigo-300 underline underline-offset-4 hover:text-white">full pricing</a>.</>}</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 border-t border-white/10 px-4 py-24 sm:px-6 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.6fr]">
          <Reveal><Eyebrow>FAQ</Eyebrow><H2 id="faq-title">Questions, answered.</H2>
            <p className="mt-4 text-sm text-zinc-400">Read the draft <a href="/privacy" className="text-indigo-300 underline underline-offset-4">privacy policy</a>, <a href="/terms" className="text-indigo-300 underline underline-offset-4">terms</a> and <a href="/dpa" className="text-indigo-300 underline underline-offset-4">DPA</a>.</p></Reveal>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {faqV2.map(f => (
              <details key={f.q} className="group [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-white">
                  {f.q}<ChevronDown aria-hidden className="size-5 shrink-0 text-zinc-400 transition-transform duration-200 group-open:rotate-180" /></summary>
                <p className="pb-5 text-zinc-400">{f.a}</p>
              </details>))}
          </div>
        </div>
      </section>

      {/* Waitlist */}
      <section id="waitlist" aria-labelledby="waitlist-title" className="px-4 pb-24 sm:px-6">
        <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 px-6 py-16 text-center sm:px-12 sm:py-20">
          <div aria-hidden className="anim-grid pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-[90px]" />
          <div className="relative">
            <h2 id="waitlist-title" className="text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">{finalCtaV2}</h2>
            <p className="mx-auto mt-4 max-w-lg text-zinc-300">{waitlistDisabled() ? <>Online checkout isn’t open yet. <a href="/contact" className="text-white underline underline-offset-4">Contact us</a> to start a pilot.</> : 'Join the waitlist and we’ll let you know when checkout opens.'}</p>
            {waitlistDisabled() ? <p role="note" className="mx-auto mt-8 max-w-xl rounded-md border border-white/15 bg-white/5 p-3 text-sm text-zinc-200">The waitlist is closed on this demo. Log in with the demo account to try Chaseless.</p> : <>
            <form action={joinWaitlist} className="mx-auto mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row">
              <input type="hidden" name="utm_source" value={utm || ''} />
              <label htmlFor="wl-email" className="sr-only">Work email</label>
              <input id="wl-email" name="email" type="email" aria-describedby="wl-notice" required autoComplete="email" placeholder="you@business.com" className="h-11 flex-1 rounded-md border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-indigo-400" />
              <label htmlFor="wl-plan" className="sr-only">Plan you’re interested in</label>
              <select id="wl-plan" name="plan_interest" defaultValue="pilot" className="h-11 rounded-md border border-white/15 bg-zinc-900 px-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-indigo-400">
                {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <Button size="lg" variant="white">Join the waitlist</Button>
            </form>
            <p id="wl-notice" className="mx-auto mt-3 max-w-xl text-xs text-zinc-300">We&apos;ll only use your email to tell you about Chaseless. Unsubscribe anytime. See our <Link href="/privacy" className="text-white underline underline-offset-2">privacy policy (draft)</Link>.</p>
            </>}
            <p className="mt-6 text-sm"><a href="/book" className="text-zinc-300 underline underline-offset-4 hover:text-white">Or talk to us about trying it with your own CSV →</a></p>
          </div>
        </Reveal>
      </section>
    </main>
    <SiteFooter />
  </div>);
}

function BentoText({ i }: { i: number }) {
  const w = why[i]; const I = WHY_ICONS[i] || Check;
  return (<>
    <span aria-hidden className="grid size-9 place-items-center rounded-lg border border-white/10 bg-white/5"><I className="size-4 text-indigo-300" /></span>
    <h3 className="mt-5 font-semibold text-white">{w.t}</h3>
    <p className="mt-1.5 text-sm text-zinc-400">{w.d}</p>
  </>);
}
