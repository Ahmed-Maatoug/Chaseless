import * as React from 'react';
import { cn } from '@/lib/utils';
export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-xl border border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]', className)} {...p} />;
}
export function CardHeader({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('flex flex-col gap-1 p-5', className)} {...p} />; }
export function CardTitle({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) { return <h2 className={cn('text-sm font-medium leading-tight', className)} {...p} />; }
export function CardDescription({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) { return <p className={cn('text-xs text-muted-foreground', className)} {...p} />; }
export function CardContent({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn('p-5 pt-0', className)} {...p} />; }
