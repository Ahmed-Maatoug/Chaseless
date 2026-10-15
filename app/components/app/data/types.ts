// Re-export of Engineer's contract types (lib/contracts.ts) plus adapter helpers.
import type { DebtorHealth } from '@/lib/contracts';
export type { Money, PriorityCard, ForecastPoint, TimelineItem, Win, Streak, DigestPreview, Onboarding } from '@/lib/contracts';
export type ClientHealth = DebtorHealth;
export type Sourced<T> = { data: T; source: 'engine' | 'fallback' | 'unavailable' };
