import './globals.css';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { Providers } from '@/components/theme';
import { PreviewBanner } from '@/components/preview-banner';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Chaseless — Get paid without chasing.',
  description: 'Chaseless drafts polite, escalating payment reminders under your brand. You approve every one before it goes out.',
};
export const viewport = { themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#09090b' }, { media: '(prefers-color-scheme: light)', color: '#fafafa' }] };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>
        <Providers>
          <PreviewBanner />
          {children}
        </Providers>
      </body>
    </html>
  );
}
