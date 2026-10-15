import { requireUser, today } from '@/lib/server';
import { getDigestPreview } from '@/components/app/data';
import { fmtMoney } from '@/components/app/metrics';
import { Logo } from '@/components/site-header';
import { Badge } from '@/components/ui/badge';
import { Eye } from 'lucide-react';
export const metadata = { title: 'Weekly digest — Chaseless' };
export default async function Page() {
  const u: any = await requireUser(); const t = today();
  const { data: d, source } = await getDigestPreview(u.id, t);
  const money = (m: { currency: string; amount: number }[]) => m.length ? m.map(x => fmtMoney(x.currency, x.amount)).join(' · ') : '—';
  return (<div className="max-w-3xl">
    <div className="mb-6 flex flex-wrap items-center gap-3"><div><h1 className="text-2xl font-semibold tracking-tight">Weekly digest</h1>
      <p className="mt-1 text-sm text-muted-foreground">A preview of the Monday summary email. It isn’t sent anywhere.</p></div>
      <Badge variant="outline" className="ml-auto"><Eye aria-hidden className="size-3" />Preview only{source !== 'engine' && ' · digest emails not enabled'}</Badge></div>
    <div className="overflow-hidden rounded-2xl border border-border bg-muted/30 p-3 sm:p-6">
      <article aria-label="Digest email preview" className="mx-auto max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-xl shadow-black/10">
        <div className="border-b border-border px-6 py-4 text-xs text-muted-foreground"><p><span className="inline-block w-14">From</span>Chaseless</p><p><span className="inline-block w-14">To</span>{u.email}</p><p className="mt-1 text-sm font-medium text-foreground"><span className="inline-block w-14 text-xs font-normal text-muted-foreground">Subject</span>Your week in payments — week of {d.weekOf}</p></div>
        <div className="px-6 py-7">
          <Logo />
          <h2 className="mt-6 text-xl font-semibold tracking-tight">Hi {u.brand}, here’s your week.</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border p-4"><p className="text-xs text-muted-foreground">Recovered this week</p><p className="tabular mt-1 text-lg font-semibold text-success">{money(d.recovered)}</p></div>
            <div className="rounded-lg border border-border p-4"><p className="text-xs text-muted-foreground">Still overdue</p><p className="tabular mt-1 text-lg font-semibold">{money(d.overdue)}</p></div>
          </div>
          <h3 className="mt-6 text-sm font-semibold">Highlights</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{d.highlights.map(h => <li key={h}>{h}</li>)}</ul>
          <p className="mt-7"><span className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Open Chaseless</span></p>
          <p className="mt-8 border-t border-border pt-4 text-xs text-muted-foreground">You’re getting this because weekly digests are on for your account. Manage in Settings.</p>
        </div>
      </article>
    </div>
  </div>);
}
