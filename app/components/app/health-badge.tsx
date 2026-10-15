import { Badge } from '@/components/ui/badge';
import type { ClientHealth } from './data/types';
const V = { good: 'success', watch: 'warning', risk: 'danger' } as const;
const L = { good: 'Healthy', watch: 'Watch', risk: 'At risk' };
export function HealthBadge({ h, size = 'sm' }: { h: ClientHealth | null; size?: 'sm' | 'lg' }) {
  if (!h) return <Badge variant="outline" title="Health scoring isn't enabled yet">Not scored yet</Badge>;
  return <Badge variant={V[h.band]} className={size === 'lg' ? 'px-3 py-1 text-sm' : ''}><span className="tabular font-semibold">{Math.round(h.score)}</span>· {L[h.band]}</Badge>;
}
