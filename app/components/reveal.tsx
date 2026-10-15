import type { ReactNode, CSSProperties } from 'react';
// Scroll reveal in pure CSS (see .reveal in globals.css): content is visible without JS,
// uses scroll-driven animation where supported, and is disabled under prefers-reduced-motion.
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}s` } as CSSProperties}>{children}</div>;
}
