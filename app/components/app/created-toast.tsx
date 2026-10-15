'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
export function CreatedToast({ n }: { n?: string }) {
  const router = useRouter();
  useEffect(() => {
    if (n === undefined) return;
    toast.success(`${n} new draft${n === '1' ? '' : 's'} created`, { description: 'Nothing is sent until you approve them.', action: { label: 'Review', onClick: () => router.push('/approvals') } });
    router.replace('/dashboard', { scroll: false });
  }, [n, router]);
  return null;
}
