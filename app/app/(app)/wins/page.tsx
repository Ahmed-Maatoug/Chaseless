import { requireUser, today } from '@/lib/server';
import { getWins, getStreak } from '@/components/app/data';
import { fmtMoney } from '@/components/app/metrics';
import { CelebrateButton } from '@/components/app/celebrate';
import { Card } from '@/components/ui/card';
import { Flame, Trophy, CircleCheck, Handshake, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';
export const metadata = { title: 'Wins — Chaseless' };
const ago = (d: string, t: string) => { const n = Math.round((Date.parse(t) - Date.parse(d)) / 86400000); return n <= 0 ? (n === 0 ? 'Today' : `In ${-n}d`) : n === 1 ? 'Yesterday' : `${n} days ago`; };

export default async function Page() {
  const u: any = await requireUser(); const t = today();
  const [wins, streak] = await Promise.all([getWins(u.id), getStreak(u.id, t)]);
  const paid = wins.data.filter(w => w.type === 'paid');
  const totals: Record<string, number> = {}; for (const w of paid) totals[w.currency] = (totals[w.currency] || 0) + w.amount;
  const s = streak.data;
  return (<div className="max-w-4xl">
    <div className="mb-6"><h1 className="text-2xl font-semibold tracking-tight">Wins</h1><p className="mt-1 text-sm text-muted-foreground">Money you got back and promises you secured.</p></div>
    <div className="grid gap-3 sm:grid-cols-2">
      <Card className="relative overflow-hidden p-5">
        <div aria-hidden className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-orange-500/15 blur-2xl" />
        <div className="flex items-start gap-3">
          <span aria-hidden className={cn('grid size-10 place-items-center rounded-xl', s?.days ? 'bg-orange-500/15 text-orange-400' : 'bg-muted text-muted-foreground')}><Flame className="size-5" /></span>
          <div><p className="text-xs text-muted-foreground">Review streak</p>
            {s ? <p className="tabular text-3xl font-semibold tracking-tight">{s.days}<span className="ml-1 text-base font-normal text-muted-foreground">day{s.days === 1 ? '' : 's'}</span></p> : <p className="text-3xl font-semibold text-muted-foreground">—</p>}</div>
          {s && s.days > 0 && <div className="ml-auto"><CelebrateButton label="Nice" message={`${s.days}-day streak. Keep it going!`} /></div>}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{s ? <>Last review {s.lastReviewAt ? s.lastReviewAt.slice(0, 10) : '—'}{s.freezeAvailable && <span className="ml-2 inline-flex items-center gap-1 text-link"><Snowflake aria-hidden className="size-3" />Streak freeze available</span>}</> : 'Streaks aren’t enabled yet. Reviewing your approvals each day will build one.'}</p>
      </Card>
      <Card className="p-5">
        <div className="flex items-start gap-3">
          <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-success/15 text-success"><Trophy className="size-5" /></span>
          <div><p className="text-xs text-muted-foreground">Recovered (all time)</p>
            <p className="tabular text-3xl font-semibold tracking-tight">{Object.keys(totals).length ? Object.entries(totals).map(([c, v]) => fmtMoney(c, v)).join(' · ') : '—'}</p></div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{paid.length} invoice{paid.length === 1 ? '' : 's'} marked paid</p>
      </Card>
    </div>
    <h2 className="mt-8 mb-3 text-base font-semibold">Feed</h2>
    {!wins.data.length ? <Card className="border-dashed p-10 text-center text-sm text-muted-foreground">No wins yet. When an invoice is marked paid or promised, it shows up here.</Card> : (
      <ol className="space-y-2">
        {wins.data.map((w, i) => { const P = w.type === 'paid'; const I = P ? CircleCheck : Handshake; return (
          <li key={i} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
            <span aria-hidden className={cn('grid size-9 place-items-center rounded-full', P ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning')}><I className="size-4" /></span>
            <div className="min-w-0"><p className="text-sm"><span className="font-medium">{w.debtor}</span> {P ? 'paid' : 'promised to pay'} <span className="tabular font-medium">{fmtMoney(w.currency, w.amount, 2)}</span></p>
              <p className="text-xs text-muted-foreground"><time dateTime={w.at}>{ago(w.at, t)}</time>{!P && ` · by ${w.at}`}</p></div>
            {i === 0 && <div className="ml-auto"><CelebrateButton message={`${w.debtor} ${P ? 'paid' : 'promised'} ${fmtMoney(w.currency, w.amount)}`} /></div>}
          </li>); })}
      </ol>)}
  </div>);
}
