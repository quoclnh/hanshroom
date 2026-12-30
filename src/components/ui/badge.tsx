import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium tracking-[0.01em] whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
        accent: 'bg-[var(--accent-soft)] text-[var(--accent-primary)]',
        success: 'bg-[var(--status-success)]/12 text-[var(--status-success)]',
        warning: 'bg-[var(--status-warning)]/12 text-[var(--status-warning)]',
        deferred: 'border border-dashed border-[var(--border-subtle)] text-[var(--text-muted)]',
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
