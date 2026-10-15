'use client';
import * as React from 'react';
import * as D from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;
export const DialogTitle = D.Title;
export const DialogDescription = D.Description;
export function DialogOverlay({ className, ...p }: React.ComponentProps<typeof D.Overlay>) {
  return <D.Overlay className={cn('fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]', className)} {...p} />;
}
export function DialogContent({ className, children, ...p }: React.ComponentProps<typeof D.Content>) {
  return <D.Portal><DialogOverlay /><D.Content className={cn('fixed left-1/2 top-[18%] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-popover text-foreground shadow-2xl shadow-black/40 outline-none', className)} {...p}>{children}</D.Content></D.Portal>;
}
/** Right-side sheet built on Dialog. */
export function SheetContent({ className, children, ...p }: React.ComponentProps<typeof D.Content>) {
  return <D.Portal><DialogOverlay className="bg-black/40" /><D.Content className={cn('fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-popover text-foreground shadow-2xl outline-none', className)} {...p}>{children}</D.Content></D.Portal>;
}
