// Tiny safe markdown for chat replies: **bold**, *italic*, `code`, "# " headings (shown bold), "* "/"- " bullets and "1. " numbered lists.
// Builds React nodes only (auto-escaped); never uses raw HTML and never renders links.
import { Fragment } from 'react';
function inline(text: string, key: string) {
  const parts = text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`|(?<![*\w])\*[^*\s][^*\n]*?\*(?![*\w]))/g);
  return parts.map((p, i) => {
    const k = `${key}-${i}`;
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <strong key={k}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return <code key={k}>{p.slice(1, -1)}</code>;
    if (/^\*[^*\s][^*\n]*\*$/.test(p)) return <em key={k}>{p.slice(1, -1)}</em>;
    return <Fragment key={k}>{p.replace(/\*\*/g, '')}</Fragment>;
  });
}
type Block = { type: 'p' | 'ul' | 'ol' | 'h'; items: string[] };
export function SafeMarkdown({ text }: { text: string }) {
  const lines = String(text || '').split(/\r?\n/);
  const blocks: Block[] = [];
  const add = (type: 'ul' | 'ol', item: string) => { const last = blocks[blocks.length - 1]; if (last?.type === type) last.items.push(item); else blocks.push({ type, items: [item] }); };
  for (const raw of lines) {
    const l = raw.trimEnd();
    let m;
    if ((m = l.match(/^\s*[*-]\s+(.*)$/))) add('ul', m[1]);
    else if ((m = l.match(/^\s*\d{1,3}[.)]\s+(.*)$/))) add('ol', m[1]);
    else if ((m = l.match(/^\s{0,3}#{1,6}\s+(.*)$/))) blocks.push({ type: 'h', items: [m[1]] });
    else if (l.trim()) blocks.push({ type: 'p', items: [l] });
  }
  return <>{blocks.map((b, i) => b.type === 'ul'
    ? <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it, `${i}-${j}`)}</li>)}</ul>
    : b.type === 'ol' ? <ol key={i}>{b.items.map((it, j) => <li key={j}>{inline(it, `${i}-${j}`)}</li>)}</ol>
    : b.type === 'h' ? <p key={i}><strong>{inline(b.items[0], String(i))}</strong></p>
    : <p key={i}>{inline(b.items[0], String(i))}</p>)}</>;
}
