import { Skeleton } from '@/components/ui/skeleton';
export default function Loading() {
  return (<div role="status" aria-label="Loading onboarding">
    <Skeleton className="h-7 w-48" /><Skeleton className="mt-2 h-4 w-72 max-w-full" />
    <div className="mt-8 space-y-3">{[0, 1, 2].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
  </div>);
}
