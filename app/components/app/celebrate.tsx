'use client';
import { useReducedMotion, motion } from 'framer-motion';
import { PartyPopper } from 'lucide-react';
import { toast } from 'sonner';
/** Confetti burst from the button. Reduced motion: no particles, just a polite toast. canvas-confetti is loaded on demand. */
export function CelebrateButton({ label = 'Celebrate', message }: { label?: string; message: string }) {
  const reduce = useReducedMotion();
  async function fire(e: React.MouseEvent<HTMLButtonElement>) {
    if (reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { toast.success(message); return; }
    const r = e.currentTarget.getBoundingClientRect();
    const { create } = (await import('canvas-confetti')).default as any;
    // Our own decorative canvas: aria-hidden, inside #overlay-root, removed after the burst (no axe 'region' note while firing).
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100';
    (document.getElementById('overlay-root') ?? document.body).appendChild(canvas);
    const confetti = create(canvas, { resize: true, useWorker: false });
    confetti({ particleCount: 90, spread: 70, startVelocity: 38, ticks: 160, scalar: 0.9, disableForReducedMotion: true,
      origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }, colors: ['#818cf8', '#a855f7', '#22d3ee', '#34d399', '#fbbf24'] })?.then?.(() => canvas.remove()) ?? setTimeout(() => canvas.remove(), 4000);
    toast.success(message);
  }
  return (
    <motion.button type="button" onClick={fire} whileTap={reduce ? undefined : { scale: 0.92 }} whileHover={reduce ? undefined : { rotate: -4 }}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
      <PartyPopper aria-hidden className="size-3.5 text-warning" />{label}
    </motion.button>
  );
}
