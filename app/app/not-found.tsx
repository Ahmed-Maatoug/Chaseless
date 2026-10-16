import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/site-header';
import { buttonVariants } from '@/components/ui/button';
export const metadata: Metadata = { title: 'Page not found — Chaseless', robots: { index: false } };
export default function NotFound() {
  const l = 'text-muted-foreground underline-offset-4 hover:text-foreground hover:underline';
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border/60"><div className="mx-auto flex h-14 max-w-6xl items-center px-4 sm:px-6"><Link href="/" className="rounded-md no-underline text-foreground"><Logo /></Link></div></header>
      <main id="main" className="grid flex-1 place-items-center px-6 py-24 text-center">
        <div className="max-w-md">
          <p className="font-mono text-sm font-medium tracking-[0.2em] text-link">404</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">This page isn&apos;t on the ledger</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">The link may be old or mistyped. Here are some places to go instead.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className={buttonVariants({ className: '!no-underline' })}>Back to home</Link>
            <Link href="/help" className={buttonVariants({ variant: 'outline', className: '!no-underline' })}>Help center</Link>
          </div>
          <nav aria-label="Popular pages" className="mt-10 flex flex-wrap justify-center gap-5 text-sm">
            <Link className={l} href="/pricing">Pricing</Link><Link className={l} href="/docs">Docs</Link><Link className={l} href="/book">Book a demo</Link><Link className={l} href="/contact">Contact</Link>
          </nav>
        </div>
      </main>
    </div>
  );
}
