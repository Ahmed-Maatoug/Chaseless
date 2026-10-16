import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  // Ledger brand mark (design/brand/ledger). Wordmark is vector paths; the sr-only text gives the accessible name.
  return (<span className={cn('inline-flex items-center', className)}>
    <svg aria-hidden focusable="false" viewBox="0 0 266 64" className="h-7 w-auto">
      <rect width="64" height="64" rx="15" fill="#09090b" /><rect x=".75" y=".75" width="62.5" height="62.5" rx="14.25" fill="none" stroke="#34343b" strokeWidth="1.5" />
      <rect x="14" y="16" width="36" height="6" rx="3" fill="#ededef" /><rect x="14" y="29" width="24" height="6" rx="3" fill="#ededef" opacity=".55" />
      <path d="M15.5 45.5l6 6 13-13" fill="none" stroke="#34d399" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path transform="translate(80 46)" fill="currentColor" d="M11.76 0.48Q8.72 0.48 6.44 -0.90Q4.16 -2.28 2.92 -4.78Q1.68 -7.28 1.68 -10.64Q1.68 -14.0 2.92 -16.5Q4.16 -19.0 6.44 -20.38Q8.72 -21.76 11.76 -21.76Q15.64 -21.76 18.20 -19.74Q20.76 -17.72 21.28 -14.04L16.84 -13.8Q16.52 -15.88 15.16 -16.98Q13.8 -18.08 11.76 -18.08Q9.08 -18.08 7.58 -16.1Q6.08 -14.12 6.08 -10.64Q6.08 -7.12 7.58 -5.16Q9.08 -3.2 11.76 -3.2Q13.8 -3.2 15.16 -4.34Q16.52 -5.48 16.84 -7.8L21.28 -7.56Q20.76 -3.88 18.22 -1.7Q15.68 0.48 11.76 0.48ZM24.72 0.0V-28.40H28.96V-18.2Q29.79 -20.04 31.45 -20.9Q33.12 -21.76 35.2 -21.76Q38.68 -21.76 40.51 -19.5Q42.36 -17.24 42.36 -13.68V0.0H38.12V-12.56Q38.12 -18.2 34.08 -18.2Q31.72 -18.2 30.34 -16.74Q28.96 -15.28 28.96 -12.48V0.0ZM53.52 0.48Q50.2 0.48 48.22 -1.04Q46.24 -2.56 46.24 -5.32Q46.24 -8.04 47.90 -9.60Q49.56 -11.16 53.04 -11.84L60.36 -13.24Q60.36 -18.16 55.76 -18.16Q53.72 -18.16 52.56 -17.24Q51.40 -16.32 50.96 -14.6L46.6 -14.88Q47.2 -18.08 49.58 -19.92Q51.96 -21.76 55.76 -21.76Q60.08 -21.76 62.33 -19.46Q64.6 -17.16 64.6 -13.0V-4.72Q64.6 -3.96 64.86 -3.66Q65.12 -3.36 65.72 -3.36H66.48V0.0Q65.92 0.12 64.92 0.12Q63.12 0.12 62.06 -0.62Q61.0 -1.36 60.72 -3.16V-3.28Q59.92 -1.6 57.96 -0.56Q56.0 0.48 53.52 0.48ZM54.2 -2.88Q57.08 -2.88 58.72 -4.52Q60.36 -6.16 60.36 -8.68V-10.04L54.12 -8.84Q52.2 -8.48 51.42 -7.7Q50.64 -6.92 50.64 -5.72Q50.64 -4.36 51.58 -3.62Q52.52 -2.88 54.2 -2.88ZM77.56 0.48Q72.92 0.48 70.6 -1.54Q68.28 -3.56 68.04 -6.72L72.4 -6.92Q72.68 -5.16 73.84 -4.12Q75.0 -3.08 77.56 -3.08Q79.56 -3.08 80.62 -3.72Q81.68 -4.36 81.68 -5.76Q81.68 -6.56 81.32 -7.08Q80.96 -7.60 79.91 -7.98Q78.88 -8.36 76.84 -8.72Q73.72 -9.32 71.97 -10.14Q70.24 -10.96 69.52 -12.18Q68.8 -13.4 68.8 -15.16Q68.8 -18.04 71.0 -19.9Q73.2 -21.76 77.36 -21.76Q80.28 -21.76 82.16 -20.78Q84.03 -19.8 85.0 -18.20Q85.96 -16.6 86.16 -14.76L81.8 -14.52Q81.68 -16.04 80.66 -17.11Q79.64 -18.2 77.28 -18.2Q75.2 -18.2 74.2 -17.4Q73.2 -16.6 73.2 -15.32Q73.2 -13.92 74.14 -13.21Q75.08 -12.52 77.68 -12.12Q80.92 -11.6 82.74 -10.78Q84.56 -9.96 85.32 -8.74Q86.08 -7.52 86.08 -5.8Q86.08 -2.80 83.72 -1.16Q81.36 0.48 77.56 0.48ZM98.8 0.48Q95.67 0.48 93.41 -0.90Q91.16 -2.28 89.94 -4.78Q88.72 -7.28 88.72 -10.64Q88.72 -14.0 89.94 -16.5Q91.16 -19.0 93.39 -20.38Q95.63 -21.76 98.67 -21.76Q101.55 -21.76 103.75 -20.42Q105.96 -19.08 107.17 -16.56Q108.39 -14.04 108.39 -10.48V-9.4H93.11Q93.27 -6.28 94.77 -4.72Q96.27 -3.16 98.83 -3.16Q100.72 -3.16 101.94 -4.02Q103.16 -4.88 103.67 -6.4L108.07 -6.12Q107.24 -3.12 104.78 -1.32Q102.32 0.48 98.8 0.48ZM93.11 -12.6H103.91Q103.72 -15.44 102.28 -16.8Q100.83 -18.16 98.67 -18.16Q96.39 -18.16 94.94 -16.74Q93.47 -15.32 93.11 -12.6ZM116.91 0.0Q114.79 0.0 113.53 -1.08Q112.27 -2.16 112.27 -4.52V-28.40H116.51V-4.92Q116.51 -3.48 117.99 -3.48H119.67V0.0ZM131.51 0.48Q128.39 0.48 126.13 -0.90Q123.88 -2.28 122.66 -4.78Q121.44 -7.28 121.44 -10.64Q121.44 -14.0 122.66 -16.5Q123.88 -19.0 126.11 -20.38Q128.35 -21.76 131.39 -21.76Q134.28 -21.76 136.48 -20.42Q138.68 -19.08 139.9 -16.56Q141.12 -14.04 141.12 -10.48V-9.4H125.83Q125.99 -6.28 127.5 -4.72Q129.0 -3.16 131.56 -3.16Q133.44 -3.16 134.66 -4.02Q135.88 -4.88 136.39 -6.4L140.79 -6.12Q139.95 -3.12 137.5 -1.32Q135.04 0.48 131.51 0.48ZM125.83 -12.6H136.64Q136.44 -15.44 135.0 -16.8Q133.56 -18.16 131.39 -18.16Q129.12 -18.16 127.66 -16.74Q126.19 -15.32 125.83 -12.6ZM153.2 0.48Q148.56 0.48 146.24 -1.54Q143.92 -3.56 143.68 -6.72L148.04 -6.92Q148.32 -5.16 149.48 -4.12Q150.64 -3.08 153.2 -3.08Q155.2 -3.08 156.26 -3.72Q157.32 -4.36 157.32 -5.76Q157.32 -6.56 156.95 -7.08Q156.6 -7.60 155.56 -7.98Q154.52 -8.36 152.48 -8.72Q149.36 -9.32 147.62 -10.14Q145.88 -10.96 145.16 -12.18Q144.44 -13.4 144.44 -15.16Q144.44 -18.04 146.64 -19.9Q148.84 -21.76 153.0 -21.76Q155.92 -21.76 157.8 -20.78Q159.68 -19.8 160.64 -18.20Q161.6 -16.6 161.8 -14.76L157.44 -14.52Q157.32 -16.04 156.3 -17.11Q155.28 -18.2 152.92 -18.2Q150.84 -18.2 149.84 -17.4Q148.84 -16.6 148.84 -15.32Q148.84 -13.92 149.78 -13.21Q150.72 -12.52 153.32 -12.12Q156.56 -11.6 158.38 -10.78Q160.2 -9.96 160.95 -8.74Q161.72 -7.52 161.72 -5.8Q161.72 -2.80 159.36 -1.16Q157.0 0.48 153.2 0.48ZM173.88 0.48Q169.24 0.48 166.92 -1.54Q164.6 -3.56 164.36 -6.72L168.72 -6.92Q169.0 -5.16 170.16 -4.12Q171.32 -3.08 173.88 -3.08Q175.88 -3.08 176.94 -3.72Q178.0 -4.36 178.0 -5.76Q178.0 -6.56 177.64 -7.08Q177.28 -7.60 176.24 -7.98Q175.20 -8.36 173.16 -8.72Q170.04 -9.32 168.3 -10.14Q166.56 -10.96 165.84 -12.18Q165.12 -13.4 165.12 -15.16Q165.12 -18.04 167.32 -19.9Q169.52 -21.76 173.68 -21.76Q176.6 -21.76 178.48 -20.78Q180.36 -19.8 181.32 -18.20Q182.28 -16.6 182.48 -14.76L178.12 -14.52Q178.0 -16.04 176.98 -17.11Q175.96 -18.2 173.6 -18.2Q171.52 -18.2 170.52 -17.4Q169.52 -16.6 169.52 -15.32Q169.52 -13.92 170.46 -13.21Q171.4 -12.52 174.0 -12.12Q177.24 -11.6 179.06 -10.78Q180.88 -9.96 181.64 -8.74Q182.4 -7.52 182.4 -5.8Q182.4 -2.80 180.04 -1.16Q177.68 0.48 173.88 0.48Z" />
    </svg>
    <span className="sr-only">Chaseless</span></span>);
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
        <a className={`${link} hidden md:inline-flex`} href="/pricing">Pricing</a>
        <a className={`${link} hidden md:inline-flex`} href="/docs">Docs</a>
        <a className={`${link} hidden md:inline-flex`} href="/help">Help</a>
        {tone !== 'dark' && <ThemeToggle className="mx-1" />}
        {signedIn ? <Link className={buttonVariants({ size: 'sm' })} href="/dashboard">Open app</Link> : (<>
          <Link className={link} href="/login">Log in</Link>
          <Link className={buttonVariants({ size: 'sm', variant: tone === 'dark' ? 'white' : 'default' })} href="/signup">Sign up</Link></>)}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const l = 'text-muted-foreground no-underline hover:text-foreground underline-offset-4 hover:underline';
  const cols: [string, [string, string][]][] = [
    ['Product', [['/#how', 'How it works'], ['/pricing', 'Pricing'], ['/book', 'Book a demo'], ['/signup', 'Sign up'], ['/login', 'Log in']]],
    ['Resources', [['/docs', 'Docs'], ['/help', 'Help center'], ['/faq', 'FAQ'], ['/status', 'Status']]],
    ['Company', [['/about', 'About'], ['/contact', 'Contact'], ['/security', 'Security']]],
    ['Legal', [['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/dpa', 'DPA'], ['/subprocessors', 'Subprocessors']]],
  ];
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 text-sm sm:px-6 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="max-w-xs"><Logo /><p className="mt-4 leading-relaxed text-muted-foreground">Polite payment reminders for B2B invoices. Not a collection agency.</p></div>
        {cols.map(([h, links]) => (
          <nav key={h} aria-label={h}>
            <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-foreground">{h}</h2>
            <ul className="mt-4 space-y-2.5">{links.map(([href, t]) => <li key={href}><Link className={l} href={href}>{t}</Link></li>)}</ul>
          </nav>))}
      </div>
      <div className="border-t border-border"><p className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground sm:px-6">© 2026 Chaseless, operated by Ahmed Maatoug, Sousse, Tunisia.</p></div>
    </footer>
  );
}
