// Today's priorities now come from Engineer's getTodayCards (lib/priorities.mjs) via the data adapter.
// This file only holds presentation helpers; no database access.
import type { PriorityCard } from '@/lib/contracts';
export type { PriorityCard };
/** Cards that need attention today (overdue or pinned). */
export const urgentCount = (cards: PriorityCard[] | null) => (cards || []).filter(c => c.pinned || c.daysOverdue > 0).length;
