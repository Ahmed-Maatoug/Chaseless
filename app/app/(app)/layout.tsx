import { planAllows } from '@/lib/plans.mjs';
import { currentUser, db, today } from '@/lib/server';
import { SiteHeader, SiteFooter } from '@/components/site-header';
import { AppShell } from '@/components/app/app-shell';
import { getOnboarding, getTodayCards, flagOn } from '@/components/app/data';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const u: any = await currentUser();
  if (!u) {
    // Public pages in this group: login, signup, forgot, reset, opt-out.
    return (<div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1 px-4 py-12 sm:py-20">
        <div className="legacy mx-auto max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/5 sm:p-8 [&_form]:!max-w-none [&_input]:w-full">{children}</div>
      </main>
      <SiteFooter />
    </div>);
  }
  const ob = (await getOnboarding(u.id)).data;
  const g = (f: any) => flagOn(f) && planAllows(u, f); // Growth-only features also need the plan
  const flags = { copilot: g('copilot'), voice: g('voice'), priorities: g('priorities'), digest: g('digest'), forecast: (flagOn('forecast') || flagOn('insights')) && planAllows(u, 'forecast'), onboarding: flagOn('onboarding') };
  const tc = await getTodayCards(u.id, today());
  return (
    <AppShell user={{ email: u.email, brand: u.brand, plan: u.plan, isAdmin: !!u.is_admin, paused: !!u.paused }} cards={tc.source === 'engine' ? tc.data : null} flags={flags} onboarding={{ done: ob.steps.filter(s => s.done).length, total: ob.steps.length }}>
      {children}
    </AppShell>
  );
}
