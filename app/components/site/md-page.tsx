import { marked } from 'marked';
import { Page } from '@/components/site/page-kit';
// Renders Ops-owned markdown (components/site/content/*.ts) in the page-kit shell.
// The first "# Heading" becomes the page title; the first paragraph becomes the lead. Raw HTML is stripped.
function split(md: string) {
  const lines = md.trim().split('\n');
  const title = lines[0].startsWith('# ') ? lines.shift()!.slice(2).trim() : '';
  const rest = lines.join('\n').trim();
  const m = rest.match(/^([^#|\-\d`][^\n]*(?:\n[^\n#|\-`][^\n]*)*)\n\n/);
  return { title, lead: m ? m[1] : '', body: m ? rest.slice(m[0].length) : rest };
}
function html(md: string) {
  let n = 0;
  return (marked.parse(md.replace(/<[^>]*>/g, ''), { async: false, gfm: true }) as string)
    .replace(/href="javascript:[^"]*"/gi, 'href="#"')
    .replace(/<a href="(https?:)/g, '<a rel="noopener noreferrer" href="$1')
    .replace(/<h2>(.*?)<\/h2>/g, (_, t: string) => `<h2 id="${t.replace(/<[^>]*>/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}">${t}</h2>`)
    .replace(/<pre>/g, '<pre tabindex="0" aria-label="Code example">')
    .replace(/<table>/g, () => `<div class="table-scroll" role="region" tabindex="0" aria-label="Table ${++n} (scrolls sideways)"><table>`)
    .replace(/<\/table>/g, '</table></div>');
}
export function MdPage({ eyebrow, md, aside }: { eyebrow: string; md: string; aside?: React.ReactNode }) {
  const { title, lead, body } = split(md);
  return (
    <Page eyebrow={eyebrow} title={title} sub={lead ? <span dangerouslySetInnerHTML={{ __html: (marked.parseInline(lead.replace(/<[^>]*>/g, '')) as string) }} /> : undefined}>
      {aside}
      <div className="md-kit" dangerouslySetInnerHTML={{ __html: html(body) }} />
    </Page>
  );
}
