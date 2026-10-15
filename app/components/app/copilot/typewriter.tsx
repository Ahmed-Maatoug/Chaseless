'use client';
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
/** Client-side reveal for non-streamed replies. Reduced motion: shows full text at once. Screen readers get the full text immediately. */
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
  return (<><span aria-hidden>{text.slice(0, n)}{n < text.length && <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-current/60" />}</span><span className="sr-only">{text}</span></>);
}
