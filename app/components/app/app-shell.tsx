'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { LayoutDashboard, FileText, CheckCheck, Send, Settings, Shield, Search, Sparkles, Menu, LogOut, Upload, Moon, X, ArrowRight, CircleAlert, TriangleAlert, Info, CircleCheck, History, Users, Trophy, Newspaper, TrendingUp, Rocket, HelpCircle } from 'lucide-react';
import { CopilotChat } from './copilot/chat';
import { TodayCards } from './today-cards';
import type { PriorityCard } from '@/lib/contracts';
import { Logo } from '@/components/site-header';
import { ThemeToggle } from '@/components/theme';
import { Dialog, DialogContent, DialogTitle, DialogDescription, SheetContent, DialogClose } from '@/components/ui/dialog';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut } from '@/components/ui/command';
import { urgentCount } from './priorities';
import { cn } from '@/lib/utils';

const MODERN = ['/dashboard', '/invoices', '/settings', '/approvals', '/clients', '/wins', '/digest', '/onboarding', '/forecast'];
type U = { email: string; brand: string; plan: string; isAdmin: boolean; paused: boolean };
const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, key: 'd' },
  { href: '/invoices', label: 'Invoices', icon: FileText, key: 'i' },
  { href: '/clients', label: 'Clients', icon: Users, key: 'c' },
  { href: '/approvals', label: 'Approvals', icon: CheckCheck, key: 'a' },
  { href: '/outbox', label: 'Outbox', icon: Send, key: 'o' },
  { href: '/wins', label: 'Wins', icon: Trophy, key: 'w' },
  { href: '/forecast', label: 'Forecast', icon: TrendingUp, key: 'f' },
  { href: '/digest', label: 'Weekly digest', icon: Newspaper, key: 'r' },
  { href: '/settings', label: 'Settings', icon: Settings, key: 's' },
];

export type ShellFlags = { copilot: boolean; voice: boolean; priorities: boolean; digest?: boolean; onboarding?: boolean; forecast?: boolean };
export function AppShell({ cards, user, flags, onboarding, children }: { user: U; cards: PriorityCard[] | null; flags: ShellFlags; onboarding?: { done: number; total: number }; children: React.ReactNode }) {
  const [cmd, setCmd] = useState(false);
  const [copilot, setCopilot] = useState(false);
  const [mobile, setMobile] = useState(false);
  const chaseBtn = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const path = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const base = NAV.filter(n => n.href !== '/forecast' || flags.forecast); // hide features that are off
  const nav = user.isAdmin ? [...base, { href: '/admin', label: 'Admin', icon: Shield, key: 'x' }] : base;
  const gPressed = useRef(0);

  useEffect(() => { setMobile(false); }, [path]);
  useEffect(() => {
    const typing = (e: KeyboardEvent) => { const t = e.target as HTMLElement; return t?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t?.tagName); };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmd(v => !v); return; }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); setCopilot(v => !v); return; }
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'g') { gPressed.current = Date.now(); return; }
      if (Date.now() - gPressed.current < 900) { const n = nav.find(x => x.key === e.key); if (n) { gPressed.current = 0; router.push(n.href); } }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [router, nav]);

  const run = useCallback((fn: () => void) => { setCmd(false); fn(); }, []);
  const urgent = urgentCount(cards);

  const Sidebar = (
    <div className="flex h-full flex-col gap-1 p-3">
      <div className="flex h-10 items-center px-2"><Link href="/dashboard" className="rounded-md no-underline"><Logo /></Link></div>
      <button type="button" onClick={() => setCmd(true)} className="mt-2 mb-3 flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <Search aria-hidden className="size-4" />Search<kbd className="ml-auto rounded border border-border bg-muted px-1.5 font-mono text-[10px]">⌘K</kbd>
      </button>
      <nav aria-label="App" className="flex flex-col gap-0.5">
        {nav.map(n => { const active = path === n.href || path.startsWith(n.href + '/'); const I = n.icon; return (
          <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined}
            className={cn('relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm no-underline transition-colors', active ? 'text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')}>
            {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-md bg-muted" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <I aria-hidden className="relative size-4" /><span className="relative">{n.label}</span>{n.href === '/digest' && !flags.digest && <span className="relative ml-auto shrink-0 whitespace-nowrap rounded-full border border-border px-1.5 text-[10px] font-medium text-muted-foreground">Soon</span>}
          </Link>); })}
      </nav>
      <div className="mt-auto flex flex-col gap-2">
        {onboarding && onboarding.done < onboarding.total && (
          <Link href="/onboarding" className="rounded-lg border border-border p-3 text-xs no-underline transition-colors hover:bg-muted/50">
            <span className="flex items-center gap-2 font-medium text-foreground"><Rocket aria-hidden className="size-3.5 text-link" />Get set up<span className="ml-auto text-muted-foreground tabular">{onboarding.done}/{onboarding.total}</span></span>
            <span aria-hidden className="mt-2 block h-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(onboarding.done / onboarding.total) * 100}%` }} /></span>
          </Link>)}
        <button type="button" onClick={() => setCopilot(true)} className="group flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-gradient-to-br from-accent/70 to-card p-3 text-left transition-colors hover:border-ring/50">
          <Sparkles aria-hidden className="mt-0.5 size-4 text-link" />
          <span className="text-sm"><span className="block font-medium text-foreground">Chase copilot</span><span className="block text-xs text-muted-foreground">{urgent ? `${urgent} item${urgent > 1 ? 's' : ''} to look at` : 'All clear today'}</span></span>
        </button>
        <div className="flex items-center gap-2 rounded-md px-2 py-2">
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-600 text-xs font-semibold text-white">{initials(user.brand || user.email)}</span>
          <span className="min-w-0 flex-1 text-xs"><span className="block truncate font-medium text-foreground">{user.brand}</span><span className="block truncate capitalize text-muted-foreground">{user.plan} plan</span></span>
          <ThemeToggle />
          <a href="/logout" aria-label="Log out" className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><LogOut aria-hidden className="size-4" /></a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed top-[var(--preview-h,0px)] bottom-0 left-0 z-30 hidden w-60 border-r border-border bg-background lg:block">{Sidebar}</aside>
      {/* Portal target for menus/popovers/confetti: a named landmark so open overlays aren't flagged by axe 'region'. */}
      <div id="overlay-root" role="region" aria-label="Menus and popovers" />
      <Dialog open={mobile} onOpenChange={setMobile}>
        <SheetContent className="left-0 right-auto max-w-[260px] border-r border-l-0" aria-describedby={undefined}><DialogTitle className="sr-only">Navigation</DialogTitle>{Sidebar}</SheetContent>
      </Dialog>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6">
          <button type="button" onClick={() => setMobile(true)} aria-label="Open navigation" className="grid size-9 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted lg:hidden"><Menu aria-hidden className="size-5" /></button>
          <Crumb path={path} nav={nav} />
          {user.paused && <span className="ml-2 rounded-full border border-danger/40 bg-danger/10 px-2 py-0.5 text-xs font-medium text-danger">Sending paused</span>}
          <div className="ml-auto flex items-center gap-1.5">
            <button type="button" onClick={() => setCmd(true)} aria-label="Open command menu" className="hidden h-8 cursor-pointer items-center gap-2 rounded-md border border-border px-2.5 text-xs text-muted-foreground hover:text-foreground sm:flex lg:hidden"><Search aria-hidden className="size-3.5" />⌘K</button>
            <button type="button" ref={chaseBtn} onClick={() => setCopilot(true)} className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted">
              <Sparkles aria-hidden className="size-4 text-link" />Chase
              {urgent > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">{urgent}</span>}
            </button>
          </div>
        </header>
        <main id="main" className={cn('mx-auto min-w-0 max-w-[1200px] [&_.grid>*]:min-w-0 px-4 py-6 sm:px-6 sm:py-8', !MODERN.some(m => path === m || path.startsWith(m + '/')) && path !== '/copilot' && 'legacy')}>{path === '/copilot' ? <CopilotHome cards={cards} chat={flags.copilot} onOpen={() => setCopilot(true)} onNavigate={(h) => router.push(h)} /> : children}</main>
      </div>

      {/* ⌘K command palette */}
      <Dialog open={cmd} onOpenChange={setCmd}>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle className="sr-only">Command menu</DialogTitle>
          <Command loop>
            <CommandInput placeholder="Type a command or search…" aria-label="Search commands" />
            <CommandList>
              <CommandEmpty>No results.</CommandEmpty>
              <CommandGroup heading="Navigate">
                {nav.filter(n => n.href !== '/digest' || flags.digest).map(n => { const I = n.icon; return <CommandItem key={n.href} value={`Go to ${n.label}`} onSelect={() => run(() => router.push(n.href))}><I aria-hidden />Go to {n.label}<CommandShortcut>G {n.key.toUpperCase()}</CommandShortcut></CommandItem>; })}
              </CommandGroup>
              <CommandGroup heading="Actions">
                <CommandItem value="Import invoices CSV" onSelect={() => run(() => router.push('/import'))}><Upload aria-hidden />Import invoices (CSV)</CommandItem>
                <CommandItem value="Review drafts approve reminders" onSelect={() => run(() => router.push('/approvals'))}><CheckCheck aria-hidden />Review &amp; approve drafts</CommandItem>
                {flags.onboarding && <CommandItem value="Onboarding setup wizard get started" onSelect={() => run(() => router.push('/onboarding'))}><Rocket aria-hidden />Setup wizard</CommandItem>}
                <CommandItem value="Set baseline days to pay" onSelect={() => run(() => router.push('/baseline'))}><History aria-hidden />Set days-to-pay baseline</CommandItem>
                {flags.copilot && <CommandItem value="Open Chase copilot" onSelect={() => run(() => setCopilot(true))}><Sparkles aria-hidden />Open Chase copilot<CommandShortcut>⌘J</CommandShortcut></CommandItem>}
                <CommandItem value="Help and FAQ" onSelect={() => run(() => router.push('/help'))}><HelpCircle aria-hidden />Help &amp; FAQ</CommandItem>
                <CommandItem value="Toggle theme dark light" onSelect={() => run(() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'))}><Moon aria-hidden />Toggle dark / light theme</CommandItem>
                <CommandItem value="Log out sign out" onSelect={() => run(() => { window.location.href = '/logout'; })}><LogOut aria-hidden />Log out</CommandItem>
              </CommandGroup>
            </CommandList>
            <div className="flex items-center gap-3 border-t border-border px-4 py-2 text-[11px] text-muted-foreground"><span>↑↓ navigate</span><span>↵ select</span><span>esc close</span></div>
          </Command>
        </DialogContent>
      </Dialog>

      {/* Chase copilot */}
      <Dialog open={copilot} onOpenChange={setCopilot}>
        <SheetContent className="max-w-lg" onCloseAutoFocus={(e) => { if (chaseBtn.current) { e.preventDefault(); chaseBtn.current.focus(); } }}>
          <div className="flex items-start gap-3 border-b border-border p-5">
            <span aria-hidden className="grid size-9 place-items-center rounded-lg bg-accent text-link"><Sparkles className="size-4" /></span>
            <div className="flex-1"><DialogTitle className="font-semibold">Chase copilot</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">Today’s priorities, scored from your invoices. It suggests; it never sends.</DialogDescription></div>
            <DialogClose aria-label="Close copilot" className="grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><X aria-hidden className="size-4" /></DialogClose>
          </div>
          <details open className="group border-b border-border [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">Today’s priorities<span className="ml-2 rounded-full bg-muted px-1.5 tabular normal-case tracking-normal">{cards ? cards.length : '–'}</span><span aria-hidden className="ml-auto transition-transform group-open:rotate-180">▾</span></summary>
            <div className="max-h-[38vh] overflow-y-auto"><div className="px-4 pb-4">{cards ? <TodayCards initial={cards} onNavigate={(h) => { setCopilot(false); router.push(h); }} /> : <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">Priority cards are switched off for this account.</p>}</div></div>
          </details>
          <CopilotChat enabled={flags.copilot} voiceEnabled={flags.voice} onNavigate={(h) => { setCopilot(false); router.push(h); }} />
          <div className="border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">Suggestions only. Chase can’t send anything; every email still needs your approval.</div>
        </SheetContent>
      </Dialog>
    </div>
  );
}

function Crumb({ path, nav }: { path: string; nav: { href: string; label: string }[] }) {
  const n = nav.find(x => path === x.href || path.startsWith(x.href + '/'));
  const extra: Record<string, string> = { '/import': 'Import', '/baseline': 'Baseline', '/account': 'Account', '/onboarding': 'Setup' };
  return <p className="text-sm font-medium text-foreground">{n?.label || extra[path] || 'Chaseless'}</p>;
}

export function initials(s: string) {
  const w = String(s || '?').replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean);
  return ((w[0]?.[0] || '?') + (w[1]?.[0] || '')).toUpperCase();
}

// /copilot used to render an old unstyled duplicate of the ⌘J panel. In the app shell it is now a v3 home for Chase:
// today's priority cards plus a button that opens the same panel. Server logic in page.tsx is unchanged.
function CopilotHome({ cards, chat, onOpen, onNavigate }: { cards: PriorityCard[] | null; chat: boolean; onOpen: () => void; onNavigate: (h: string) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <div className="mr-auto"><h1 className="text-2xl font-semibold tracking-tight text-foreground">Chase copilot</h1>
          <p className="mt-1 text-sm text-muted-foreground">Who to nudge today. Chase never sends anything; you approve every reminder.</p></div>
        {chat && <button type="button" onClick={onOpen} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"><Sparkles aria-hidden className="size-4" />Ask Chase<kbd className="ml-1 rounded border border-white/25 px-1 text-[11px] font-normal">⌘J</kbd></button>}
      </div>
      <section aria-labelledby="today-h"><h2 id="today-h" className="mb-3 text-sm font-medium text-muted-foreground">Here&apos;s who to nudge today</h2>
        {cards ? <TodayCards initial={cards} onNavigate={onNavigate} /> : <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">Priority cards are switched off for this account.</p>}
      </section>
    </div>
  );
}
