import './globals.css';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { OG_IMAGE, TW_IMAGE } from '@/components/site/seo';
import { Providers } from '@/components/theme';
import { PreviewBanner } from '@/components/preview-banner';
export const dynamic = 'force-dynamic';
export const metadata = {
  metadataBase: new URL(process.env.BASE_URL || 'http://localhost:3000'),
  title: 'Chaseless: polite invoice reminders you approve',
  applicationName: 'Chaseless',
  openGraph: { images: [OG_IMAGE], siteName: 'Chaseless', type: 'website', title: 'Chaseless', description: 'Get paid on time without the awkward chasing.' },
  twitter: { images: [TW_IMAGE], card: 'summary_large_image', title: 'Chaseless', description: 'Get paid on time without the awkward chasing.' },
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
