'use client';
import { cn } from '@/lib/utils';
export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';
const LABEL: Record<OrbState, string> = { idle: 'Ready', listening: 'Listening…', thinking: 'Thinking…', speaking: 'Answering…' };
/** Animated voice orb. Pure CSS; all motion is disabled under prefers-reduced-motion (state still shown by colour + text). */
export function Orb({ state, size = 56, className }: { state: OrbState; size?: number; className?: string }) {
  return (
    <span className={cn('orb relative inline-grid shrink-0 place-items-center', className)} data-state={state} style={{ width: size, height: size }}>
      <span aria-hidden className="orb-halo absolute inset-[-30%] rounded-full" />
      <span aria-hidden className="orb-core absolute inset-0 rounded-full" />
      <span aria-hidden className="orb-shine absolute inset-[18%] rounded-full" />
      <span className="sr-only" role="status" aria-live="polite">Copilot: {LABEL[state]}</span>
    </span>
  );
}
export const orbLabel = (s: OrbState) => LABEL[s];
