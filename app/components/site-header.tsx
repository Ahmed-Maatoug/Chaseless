import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (<span className={cn('inline-flex items-center gap-2 font-semibold tracking-tight', className)}>
    <svg aria-hidden viewBox="0 0 24 24" className="size-6"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#818cf8" /><stop offset="1" stopColor="#4f46e5" /></linearGradient></defs>
      <rect width="24" height="24" rx="6" fill="url(#lg)" /><path d="M16.5 8.2A5.2 5.2 0 1 0 16.5 15.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>
    Chaseless</span>);
}

/** Header for public pages. `tone="dark"` forces dark styling (used over the landing hero). */
export function SiteHeader({ signedIn, tone }: { signedIn?: boolean; tone?: 'dark' }) {
  const link = 'rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground no-underline';
  return (
    <header className={cn('sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl', tone === 'dark' && 'dark')}>
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-4 text-foreground sm:px-6">
        <Link href="/" className="mr-auto rounded-md no-underline"><Logo /></Link>
        <a className={`${link} hidden md:inline-flex`} href="/#product">Product</a>
        <a className={`${link} hidden md:inline-flex`} href="/#how">How it works</a>
        <a className={`${link} hidden md:inline-flex`} href="/#pricing">Pricing</a>
        <a className={`${link} hidden md:inline-flex`} href="/#faq">FAQ</a>
        {tone !== 'dark' && <ThemeToggle className="mx-1" />}
        {signedIn ? <Link className={buttonVariants({ size: 'sm' })} href="/dashboard">Open app</Link> : (<>
          <Link className={link} href="/login">Log in</Link>
          <Link className={buttonVariants({ size: 'sm', variant: tone === 'dark' ? 'white' : 'default' })} href="/signup">Sign up</Link></>)}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const l = 'text-muted-foreground hover:text-foreground underline-offset-4 hover:underline';
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm sm:flex-row sm:items-center sm:px-6">
        <Logo />
        <p className="text-muted-foreground sm:ml-4">Polite payment reminders for B2B invoices. Not a collection agency.</p>
        <nav aria-label="Legal" className="flex flex-wrap gap-5 sm:ml-auto">
          <Link className={l} href="/privacy">Privacy</Link><Link className={l} href="/terms">Terms</Link>
          <Link className={l} href="/dpa">DPA</Link><Link className={l} href="/subprocessors">Subprocessors</Link>
        </nav>
      </div>
    </footer>
  );
}
