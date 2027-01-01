import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'press-spring inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold tracking-[-0.01em] cursor-pointer disabled:pointer-events-none disabled:bg-[var(--surface-subtle)] disabled:bg-none disabled:text-[var(--text-muted)] disabled:shadow-none disabled:border-transparent disabled:opacity-100',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-[#5240D4] to-[#6E56F0] text-white shadow-[0_6px_20px_rgba(82,64,212,0.28)] hover:from-[#4332BA] hover:to-[#5C45E0] hover:shadow-[0_8px_26px_rgba(82,64,212,0.34)]',
        secondary:
          'bg-[var(--pastel-lavender)] text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]',
        outline:
          'border border-[var(--border-subtle)] bg-[var(--surface-glass-strong)] text-[var(--text-primary)] backdrop-blur-md hover:border-[var(--accent-primary)]/35 hover:bg-[var(--surface-card)]',
        ghost:
          'text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-primary)]',
        glassDark:
          'border border-white/25 bg-white/12 text-white backdrop-blur-md hover:bg-white/20',
      },
      size: {
        default: 'px-5 py-2.5',
        sm: 'min-h-[44px] px-4 text-xs',
        lg: 'min-h-[48px] px-7 text-[15px]',
        icon: 'h-11 w-11 px-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
