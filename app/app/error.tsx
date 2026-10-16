'use client';
import Link from 'next/link';
import { Logo } from '@/components/site-header';
import { buttonVariants } from '@/components/ui/button';
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border/60"><div className="mx-auto flex h-14 max-w-6xl items-center px-4 sm:px-6"><Link href="/" className="rounded-md no-underline text-foreground"><Logo /></Link></div></header>
      <main id="main" className="grid flex-1 place-items-center px-6 py-24 text-center">
        <div className="max-w-md">
          <p className="font-mono text-sm font-medium tracking-[0.2em] text-link">ERROR</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Something went wrong</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Nothing was sent. Please try again, or head back home.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className={buttonVariants()}>Try again</button>
            <Link href="/" className={buttonVariants({ variant: 'outline', className: '!no-underline' })}>Back to home</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
