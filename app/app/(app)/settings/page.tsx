import { requireUser } from '@/lib/server';
import Link from 'next/link';
import { ArrowRight, Upload, History, UserX, Palette, Mail, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme';
import { AiAssistSwitch } from '@/components/app/ai-assist-switch';
import { db } from '@/lib/server';
import { isEnabled } from '@/lib/flags.mjs';
import { llmAccountAllowed } from '@/lib/llm.mjs';
export const metadata = { title: 'Settings — Chaseless' };
export default async function Page() {
  const u: any = await requireUser();
  const aiAvailable = process.env.COPILOT_LLM_ENABLED === '1' && isEnabled('copilot', db) && llmAccountAllowed(db, u.id);
  const items = [
    { href: '/import', icon: Upload, t: 'Import invoices', d: 'Upload a CSV of unpaid invoices.' },
    { href: '/baseline', icon: History, t: 'Days-to-pay baseline', d: 'Historical due/paid dates for before/after comparison.' },
    { href: '/account', icon: UserX, t: 'Account & data deletion', d: 'Permanently delete your account and all data.' },
  ];
  return (<div className="max-w-3xl">
    <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
    <p className="mt-1 text-sm text-muted-foreground">Workspace and account.</p>
    <Card className="mt-6 divide-y divide-border">
      <div className="flex items-center gap-4 p-5"><Mail aria-hidden className="size-4 text-muted-foreground" /><div><p className="text-sm font-medium">{u.brand}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
        <span className="ml-auto rounded-full border border-border px-2.5 py-0.5 text-xs capitalize text-muted-foreground">{u.plan} plan</span></div>
      <div className="flex items-center gap-4 p-5"><Palette aria-hidden className="size-4 text-muted-foreground" /><div><p className="text-sm font-medium">Theme</p><p className="text-xs text-muted-foreground">Dark or light.</p></div><ThemeToggle className="ml-auto border border-border" /></div>
    </Card>
    <Card className="mt-4 divide-y divide-border">
      {items.map(i => { const I = i.icon; return (
        <Link key={i.href} href={i.href} className="group flex items-center gap-4 p-5 no-underline transition-colors hover:bg-muted/40">
          <I aria-hidden className="size-4 text-muted-foreground" /><div><p className="text-sm font-medium text-foreground">{i.t}</p><p className="text-xs text-muted-foreground">{i.d}</p></div>
          <ArrowRight aria-hidden className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" /></Link>); })}
    </Card>
    <Card className="mt-4 p-5" aria-labelledby="ai-assist-h">
      <div className="flex flex-wrap items-center gap-2"><Sparkles aria-hidden className="size-4 text-muted-foreground" /><h2 id="ai-assist-h" className="text-sm font-medium">AI assist</h2>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-300">Draft, pending lawyer review</span></div>
      <AiAssistSwitch available={aiAvailable} initial={!!u.copilot_llm_opt_in} />
      <p id="ai-draft-desc" className="mt-2 text-xs text-muted-foreground">{aiAvailable ? <>When on, your questions and the invoice details they mention are sent to Google (Gemini) to answer them. On Gemini&apos;s free tier, Google may use these prompts to improve its products. </> : <>AI assist will come with paid plans; it&apos;s off and unavailable today. Chase answers from built-in rules, and nothing leaves Chaseless. </>}Reminder emails are written from templates, and AI never sends anything.</p>
      <p className="mt-2 text-xs"><Link href="/subprocessors" className="underline underline-offset-2">See our subprocessors</Link></p>
    </Card>
    <p className="mt-6 text-xs text-muted-foreground">Sending domain verification, sender name and billing aren’t available in the app yet.</p>
  </div>);
}
