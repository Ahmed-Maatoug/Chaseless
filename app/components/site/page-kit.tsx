import Link from 'next/link';
// Shared shell for public content pages (/pricing, /about, /help, /contact). v3 tokens only.
export function Page({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <Link href="/" className="text-sm text-muted-foreground no-underline hover:text-foreground">← Back to Chaseless</Link>
      <p className="mt-8 text-xs font-medium uppercase tracking-[0.16em] text-link">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">{title}</h1>
      {sub && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{sub}</p>}
      <div className="mt-12 space-y-14">{children}</div>
    </div>
  );
}
export function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  const hid = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={hid} className="scroll-mt-20">
      <h2 id={hid} className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="prose-kit mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_strong]:text-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_h3]:mt-8 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground">{children}</div>
    </section>
  );
}
export function QA({ q, children }: { q: string; children: React.ReactNode }) {
  return (<div className="rounded-xl border border-border bg-card p-5"><h3 className="!mt-0 text-base font-semibold text-foreground">{q}</h3><div className="mt-2 space-y-2">{children}</div></div>);
}
export function Soon() { return <span className="ml-2 rounded-full border border-border bg-muted px-2 py-0.5 align-middle text-[11px] font-medium text-muted-foreground">Coming soon</span>; }
