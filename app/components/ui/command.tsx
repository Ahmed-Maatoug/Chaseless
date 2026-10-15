'use client';
import * as React from 'react';
import { Command as C } from 'cmdk';
import { cn } from '@/lib/utils';
export function Command({ className, ...p }: React.ComponentProps<typeof C>) {
  return <C className={cn('flex size-full flex-col overflow-hidden bg-popover text-foreground', className)} {...p} />;
}
export function CommandInput({ className, ...p }: React.ComponentProps<typeof C.Input>) {
  return <div className="flex items-center gap-2 border-b border-border px-4"><svg aria-hidden viewBox="0 0 24 24" className="size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
    <C.Input className={cn('h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground', className)} {...p} /></div>;
}
export function CommandList({ className, ...p }: React.ComponentProps<typeof C.List>) {
  return <C.List className={cn('max-h-[360px] overflow-y-auto overscroll-contain p-2', className)} {...p} />;
}
export function CommandEmpty(p: React.ComponentProps<typeof C.Empty>) { return <C.Empty className="py-8 text-center text-sm text-muted-foreground" {...p} />; }
export function CommandGroup({ className, ...p }: React.ComponentProps<typeof C.Group>) {
  return <C.Group className={cn('[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground', className)} {...p} />;
}
export function CommandItem({ className, ...p }: React.ComponentProps<typeof C.Item>) {
  return <C.Item className={cn('flex cursor-pointer select-none items-center gap-3 rounded-md px-2 py-2 text-sm outline-none data-[selected=true]:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground', className)} {...p} />;
}
export function CommandShortcut({ className, ...p }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('ml-auto font-mono text-[11px] tracking-widest text-muted-foreground', className)} {...p} />;
}
