import { Skeleton } from '@/components/ui/skeleton';
export default function Loading() {
  return (<div role="status" aria-label="Loading dashboard">
    <div className="mb-6 flex items-end gap-4"><div><Skeleton className="h-7 w-48" /><Skeleton className="mt-2 h-4 w-64" /></div><Skeleton className="ml-auto h-9 w-52" /></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>
    <div className="mt-3 grid gap-3 lg:grid-cols-5"><Skeleton className="h-80 rounded-xl lg:col-span-3" /><Skeleton className="h-80 rounded-xl lg:col-span-2" /></div>
    <Skeleton className="mt-8 h-72 rounded-xl" />
  </div>);
}
