import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const badgeVariants = cva('inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap', {
  variants: { variant: {
    default: 'border-transparent bg-primary text-primary-foreground',
    secondary: 'border-transparent bg-accent text-accent-foreground',
    outline: 'border-border text-muted-foreground',
    success: 'border-[color-mix(in_oklab,var(--success)_30%,transparent)] bg-[color-mix(in_oklab,var(--success)_12%,transparent)] text-success',
    warning: 'border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[color-mix(in_oklab,var(--warning)_12%,transparent)] text-[color-mix(in_oklab,var(--warning)_55%,var(--foreground))]',
    danger: 'border-[color-mix(in_oklab,var(--danger)_30%,transparent)] bg-[color-mix(in_oklab,var(--danger)_12%,transparent)] text-danger',
    info: 'border-[color-mix(in_oklab,var(--ring)_30%,transparent)] bg-[color-mix(in_oklab,var(--ring)_12%,transparent)] text-link',
  } }, defaultVariants: { variant: 'default' } });
export function Badge({ className, variant, ...p }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...p} />;
}
