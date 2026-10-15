// Static, server-rendered product mockup. All names and numbers are fictional sample data.
const rows = [
  { n: 'Harbour & Pine', i: 'HP', inv: 'INV-2041', a: '£4,800', s: '24d overdue', c: 'text-rose-300 bg-rose-500/10 border-rose-500/30', g: 'from-rose-400 to-pink-600' },
  { n: 'Meridian Labs', i: 'ML', inv: 'INV-2038', a: '$2,150', s: '11d overdue', c: 'text-amber-200 bg-amber-500/10 border-amber-500/30', g: 'from-amber-400 to-orange-600' },
  { n: 'Fieldwork Co.', i: 'FC', inv: 'INV-2044', a: '€1,320', s: 'Promised', c: 'text-violet-200 bg-violet-500/10 border-violet-500/30', g: 'from-violet-400 to-purple-600' },
  { n: 'Oakline Build', i: 'OB', inv: 'INV-2047', a: '£960', s: 'Paid', c: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30', g: 'from-emerald-400 to-teal-600' },
];
const bars = [38, 52, 44, 70, 58, 82, 64, 90];
export function ProductMockup() {
  return (
    <div className="relative mx-auto w-full max-w-5xl" aria-label="Illustration of the Chaseless dashboard with fictional sample data" role="img">
      <div aria-hidden className="absolute -inset-x-10 -top-10 bottom-0 -z-10 rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_30%,rgb(99_102_241/0.35),transparent_70%)] blur-2xl" />
      <div aria-hidden className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/5 backdrop-blur">
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" />
          <span className="mx-auto rounded-md bg-white/5 px-10 py-1 font-mono text-[11px] text-zinc-400">app.chaseless.example/dashboard</span>
        </div>
        <div className="flex">
          <div className="hidden w-44 shrink-0 flex-col gap-1 border-r border-white/10 p-3 sm:flex">
            {['Dashboard', 'Invoices', 'Approvals', 'Outbox', 'Settings'].map((x, i) => <span key={x} className={`rounded-md px-2.5 py-1.5 text-xs ${i === 0 ? 'bg-white/10 text-white' : 'text-zinc-400'}`}>{x}</span>)}
            <span className="mt-auto rounded-lg border border-indigo-400/30 bg-indigo-500/10 p-2.5 text-[11px] text-indigo-200"><span className="anim-pulse mr-1.5 inline-block size-1.5 rounded-full bg-indigo-300" />2 drafts to review</span>
          </div>
          <div className="min-w-0 flex-1 p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
              {[['Overdue', '£7,080', '↓ 12%', 'text-emerald-300'], ['Awaiting approval', '2', 'drafts', 'text-zinc-400'], ['Paid this month', '9', '↑ 3', 'text-emerald-300'], ['Avg days to pay', '41 → 23', 'sample', 'text-zinc-400']].map(([k, v, d, c]) => (
                <div key={k} className="rounded-lg border border-white/10 bg-white/[0.03] p-3"><p className="text-[10px] text-zinc-400">{k}</p><p className="mt-1 text-lg font-semibold tracking-tight text-white">{v}</p><p className={`text-[10px] ${c}`}>{d}</p></div>))}
            </div>
            <div className="mt-2.5 grid gap-2.5 md:grid-cols-5">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 md:col-span-3">
                <p className="text-[10px] text-zinc-400">Scheduled cash-in</p>
                <div className="mt-3 flex h-24 items-end gap-1.5">{bars.map((h, i) => <span key={i} className="anim-bar flex-1 rounded-t bg-gradient-to-t from-indigo-500/40 to-indigo-400" style={{ height: `${h}%`, animationDelay: `${0.3 + i * 0.07}s` }} />)}</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 md:col-span-2">
                <p className="text-[10px] text-zinc-400">Aging</p>
                <div className="mt-3 flex h-2 overflow-hidden rounded-full"><span className="w-[30%] bg-zinc-500" /><span className="w-[25%] bg-amber-300" /><span className="w-[20%] bg-orange-400" /><span className="w-[15%] bg-rose-500" /><span className="w-[10%] bg-red-700" /></div>
                <div className="mt-3 space-y-1.5 text-[10px] text-zinc-400"><p>Not yet due · 6</p><p>0–20 days · 5</p><p>21+ days · 3</p></div>
              </div>
            </div>
            <div className="mt-2.5 overflow-hidden rounded-lg border border-white/10">
              {rows.map((r, i) => (
                <div key={r.inv} className={`flex items-center gap-3 px-3 py-2 text-xs ${i ? 'border-t border-white/5' : ''}`}>
                  <span className={`grid size-6 place-items-center rounded-full bg-gradient-to-br text-[9px] font-semibold text-white ${r.g}`}>{r.i}</span>
                  <span className="w-28 truncate text-zinc-200">{r.n}</span><span className="hidden font-mono text-zinc-400 sm:inline">{r.inv}</span>
                  <span className="ml-auto font-medium text-white">{r.a}</span><span className={`w-24 rounded-full border px-2 py-0.5 text-center text-[10px] ${r.c}`}>{r.s}</span>
                </div>))}
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden className="anim-float absolute -right-2 top-1/3 hidden w-60 rounded-xl border border-white/10 bg-zinc-900/95 p-3.5 text-left shadow-2xl lg:block xl:-right-10">
        <p className="text-[10px] font-medium uppercase tracking-wider text-indigo-300">Draft · awaiting you</p>
        <p className="mt-1.5 text-xs font-medium text-white">Following up: INV-2038</p>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">Hi Priya, just following up on invoice INV-2038, now 11 days past due…</p>
        <div className="mt-3 flex items-center gap-2"><span className="grid size-4 place-items-center rounded border border-indigo-400 bg-indigo-500 text-[9px] text-white">✓</span><span className="text-[11px] text-zinc-300">Still unpaid</span><span className="ml-auto rounded-md bg-white px-2 py-1 text-[10px] font-medium text-zinc-950">Approve</span></div>
      </div>
      <p className="mt-4 text-center text-xs text-zinc-400">Illustration with fictional sample data.</p>
    </div>
  );
}
