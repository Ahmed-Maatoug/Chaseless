// Tiny safe markdown: **bold** and "* " / "- " bullet lists only. Builds React nodes (auto-escaped); never uses raw HTML.
import { Fragment } from 'react';
function inline(text: string, key: string) {
  const parts = text.split(/(\*\*[^*\n]+\*\*)/g);
  return parts.map((p, i) => (p.startsWith('**') && p.endsWith('**') && p.length > 4 ? <strong key={`${key}-${i}`}>{p.slice(2, -2)}</strong> : <Fragment key={`${key}-${i}`}>{p.replace(/\*\*/g, '')}</Fragment>));
}
export function SafeMarkdown({ text }: { text: string }) {
  const lines = String(text || '').split(/\r?\n/);
  const blocks: { type: 'p' | 'ul'; items: string[] }[] = [];
  for (const raw of lines) {
    const l = raw.trimEnd();
    const m = l.match(/^\s*[*-]\s+(.*)$/);
    if (m) { const last = blocks[blocks.length - 1]; if (last?.type === 'ul') last.items.push(m[1]); else blocks.push({ type: 'ul', items: [m[1]] }); }
    else if (l.trim()) blocks.push({ type: 'p', items: [l] });
  }
  return <>{blocks.map((b, i) => b.type === 'ul'
    ? <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it, `${i}-${j}`)}</li>)}</ul>
    : <p key={i}>{inline(b.items[0], String(i))}</p>)}</>;
}
