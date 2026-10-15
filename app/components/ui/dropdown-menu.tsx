'use client';
import * as React from 'react';
import * as M from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';
/** Non-modal by default: a menu button shouldn't aria-hide the rest of the page (axe aria-hidden-focus). Focus still moves into the menu and returns to the trigger. */
export function DropdownMenu({ modal = false, ...p }: React.ComponentProps<typeof M.Root>) { return <M.Root modal={modal} {...p} />; }
export const DropdownMenuTrigger = M.Trigger;
export const DropdownMenuGroup = M.Group;
export function DropdownMenuContent({ className, sideOffset = 6, ...p }: React.ComponentProps<typeof M.Content>) {
  return <M.Portal container={portalRoot()}><M.Content sideOffset={sideOffset} className={cn('z-50 min-w-48 overflow-hidden rounded-lg border border-border bg-popover p-1 text-foreground shadow-xl shadow-black/20 data-[state=open]:animate-in', className)} {...p} /></M.Portal>;
}
export function DropdownMenuItem({ className, ...p }: React.ComponentProps<typeof M.Item>) {
  return <M.Item className={cn('relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:text-muted-foreground', className)} {...p} />;
}
export function DropdownMenuLabel({ className, ...p }: React.ComponentProps<typeof M.Label>) {
  return <M.Label className={cn('px-2 py-1.5 text-xs font-medium text-muted-foreground', className)} {...p} />;
}
export function DropdownMenuSeparator({ className, ...p }: React.ComponentProps<typeof M.Separator>) {
  return <M.Separator className={cn('-mx-1 my-1 h-px bg-border', className)} {...p} />;
}

/** Portal into the #overlay-root landmark so open menus sit within a landmark (axe 'region'). */
function portalRoot() { if (typeof document === 'undefined' || document.querySelector('[role=dialog][data-state=open]')) return undefined; return document.getElementById('overlay-root') ?? undefined; }
