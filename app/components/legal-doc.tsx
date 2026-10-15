import fs from 'node:fs/promises';
import path from 'node:path';
import Link from 'next/link';
import { marked } from 'marked';

// content/legal ships with the app (scripts/sync-legal.mjs); ../legal is the source in the monorepo.
const LEGAL_DIRS = [process.env.LEGAL_DIR, path.resolve(process.cwd(), 'content', 'legal'), path.resolve(process.cwd(), '..', 'legal')].filter(Boolean) as string[];

async function load(files: string[]) {
  for (const dir of LEGAL_DIRS) for (const f of files) {
    try { return await fs.readFile(path.join(dir, f), 'utf8'); } catch {}
  }
  return null;
}

// Markdown comes from our own repo (Ops drafts), but strip raw HTML anyway so no script/iframe can render.
function render(md: string) {
  const html = marked.parse(md.replace(/<[^>]*>/g, ''), { async: false, gfm: true }) as string;
  let n = 0;
  return html.replace(/href="javascript:[^"]*"/gi, 'href="#"')
    // Wide tables scroll sideways inside a focusable, labelled region so keyboard users can reach them (axe scrollable-region-focusable).
    .replace(/<table>/g, () => `<div class="table-scroll" role="region" tabindex="0" aria-label="Table ${++n} (scrolls sideways)"><table>`)
    .replace(/<\/table>/g, '</table></div>');
}

export async function LegalDoc({ title, files }: { title: string; files: string[] }) {
  const md = await load(files);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <Link href="/" className="text-sm text-muted-foreground no-underline hover:text-foreground">← Back to Chaseless</Link>
      <div role="note" className="mt-6 mb-10 rounded-xl border-2 border-[#f59e0b] bg-[#fffbeb] px-5 py-4 text-[#78350f]">
        <p className="font-bold tracking-wide">DRAFT — NOT LEGAL ADVICE</p>
        <p className="mt-1 text-sm">This document is a working draft pending lawyer review. It is not yet in effect and may change.</p>
      </div>
      {md ? (
        <article className="prose-legal" dangerouslySetInnerHTML={{ __html: render(md) }} />
      ) : (
        <article className="prose-legal">
          <h1>{title}</h1>
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-lg font-medium">Draft coming soon</p>
            <p className="text-muted-foreground">This document is being drafted and will be published after legal review.</p>
          </div>
        </article>
      )}
    </div>
  );
}
