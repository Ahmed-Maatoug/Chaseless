import { currentUser } from '@/lib/server';
import { SiteHeader, SiteFooter } from '@/components/site-header';
export default async function LegalLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  return <div className="flex min-h-dvh flex-col"><SiteHeader signedIn={!!u} /><main id="main" className="flex-1">{children}</main><SiteFooter /></div>;
}
