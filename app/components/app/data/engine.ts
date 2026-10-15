// Bridge to Engineer's server functions (lib/insights.mjs, lib/priorities.mjs, lib/flags.mjs; contract in lib/contracts.ts).
// Functions are looked up by name, so a missing export degrades to the adapter's fallback instead of breaking the build.
import { db } from '@/lib/server';
import * as core from '@/lib/core.mjs';
import * as flags from '@/lib/flags.mjs';
import * as insights from '@/lib/insights.mjs';
import * as priorities from '@/lib/priorities.mjs';
import * as onboarding from '@/lib/onboarding.mjs';
import type { FlagName } from '@/lib/contracts';
import { planAllows } from '@/lib/plans.mjs';

// onboarding first: lib/onboarding.mjs is the wizard's source of truth for getOnboarding.
const MODULES: Record<string, any>[] = [onboarding as any, insights as any, priorities as any, flags as any, core as any];

export function engineFn<T extends (...a: any[]) => any>(name: string): T | null {
  for (const m of MODULES) if (typeof m?.[name] === 'function') return m[name] as T;
  return null;
}
export function flagOn(flag: FlagName): boolean {
  const isEnabled = engineFn<(f: string, d?: any) => boolean>('isEnabled');
  if (!isEnabled) return false;
  try { return !!isEnabled(flag, db); } catch { return false; }
}
/** Calls Engineer's fn(db, ...args) when the flag is on and the export exists; otherwise null (caller falls back). */
export async function callEngine<T>(flag: FlagName, name: string, ...args: any[]): Promise<T | null> {
  const fn = engineFn(name);
  if (!fn || !flagOn(flag)) return null;
  if (typeof args[0] === 'number' && !planAllows(db, args[0], name === 'getClientHealth' ? 'health' : flag)) return null; // Growth-only features
  try { return (await fn(db, ...args)) as T; } catch (e) { console.error(`[adapter] ${name} failed`, e); return null; }
}
