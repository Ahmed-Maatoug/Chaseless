'use client';
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { SafeMarkdown } from '@/components/copilot/safe-markdown';
/** Client-side reveal for non-streamed replies, rendered as safe markdown (no raw HTML).
 *  Exactly one copy is in the DOM: the partial text is aria-hidden while typing, then the full text replaces it,
 *  so screen readers (aria-live on the list) hear the reply once. Reduced motion: full text at once. */
export function Typewriter({ text, onDone, cps = 60 }: { text: string; onDone?: () => void; cps?: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) { setN(text.length); onDone?.(); return; }
    setN(0); let i = 0; const step = Math.max(1, Math.round(text.length / 120));
    const t = setInterval(() => { i += step; setN(Math.min(i, text.length)); if (i >= text.length) { clearInterval(t); onDone?.(); } }, 1000 / cps);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reduce]);
  if (n >= text.length) return <div className="space-y-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-4 [&_strong]:font-semibold [&_code]:rounded [&_code]:bg-background/60 [&_code]:px-1"><SafeMarkdown text={text} /></div>;
  return (<div aria-hidden className="space-y-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-4 [&_strong]:font-semibold [&_code]:rounded [&_code]:bg-background/60 [&_code]:px-1"><SafeMarkdown text={text.slice(0, n)} /><span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-current/60" /></div>);
}
