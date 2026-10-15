'use client';
import * as React from 'react';
import * as P from '@radix-ui/react-popover';
import { cn } from '@/lib/utils';
export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverAnchor = P.Anchor;
export function PopoverContent({ className, align = 'end', sideOffset = 6, ...p }: React.ComponentProps<typeof P.Content>) {
  return <P.Portal container={portalRoot()}><P.Content align={align} sideOffset={sideOffset} className={cn('z-50 w-72 rounded-lg border border-border bg-popover p-4 text-foreground shadow-xl shadow-black/20 outline-none', className)} {...p} /></P.Portal>;
}

/** Portal into the #overlay-root landmark so open menus sit within a landmark (axe 'region'). */
function portalRoot() { if (typeof document === 'undefined' || document.querySelector('[role=dialog][data-state=open]')) return undefined; return document.getElementById('overlay-root') ?? undefined; }
