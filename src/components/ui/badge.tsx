import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.01em] whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
        accent: 'bg-[var(--pastel-lavender)] text-[var(--accent-primary)]',
        success: 'bg-[var(--pastel-mint)] text-[var(--status-success)]',
        warning: 'bg-[var(--pastel-peach)] text-[var(--status-warning)]',
        sky: 'bg-[var(--pastel-sky)] text-[var(--status-info)]',
        deferred:
          'border border-dashed border-[var(--border-subtle)] bg-[var(--surface-glass)] text-[var(--text-muted)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
