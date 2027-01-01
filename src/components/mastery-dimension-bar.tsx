'use client';

import { useId } from 'react';
import { Badge } from '@/components/ui/badge';

export interface MasteryDimensionBarProps {
  dimensions: {
    label: string;
    score: number; // 0..100
    isControlled?: boolean;
    helperText?: string;
  }[];
  controlledLabel?: string;
}

const BAR_COLORS = [
  'linear-gradient(90deg, #16A37A 0%, #34D3A5 100%)',
  'linear-gradient(90deg, #5240D4 0%, #7B68F8 100%)',
  'linear-gradient(90deg, #2D7AE5 0%, #5BA2FA 100%)',
  'linear-gradient(90deg, #D97706 0%, #F59E0B 100%)',
];

/**
 * Displays all 4 vocabulary mastery dimensions independently so an aggregate
 * score never conceals weaknesses in any dimension (INV-6, INV-7).
 */
export function MasteryDimensionBar({
  dimensions,
  controlledLabel = 'controlled',
}: MasteryDimensionBarProps) {
  const baseId = useId();

  return (
    <div className="grid gap-6">
      {dimensions.map((dim, index) => {
        const safeScore = Math.min(100, Math.max(0, dim.score));
        const helperId = dim.helperText ? `${baseId}-helper-${index}` : undefined;
        const barFill = dim.isControlled
          ? BAR_COLORS[3]
          : BAR_COLORS[index % 3];

        return (
          <div key={dim.label} className="grid gap-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {dim.label}
                </span>
                {dim.isControlled && (
                  <Badge variant="warning">{controlledLabel}</Badge>
                )}
              </div>
              <span className="text-sm font-bold tabular-nums text-[var(--text-primary)]">
                {safeScore}%
              </span>
            </div>
            <div
              className="h-3 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
              role="progressbar"
              aria-valuenow={safeScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={dim.label}
              aria-describedby={helperId}
            >
              <div
                className="h-full rounded-full transition-[width] duration-700 ease-out"
                style={{
                  width: `${safeScore}%`,
                  background: barFill,
                }}
              />
            </div>
            {dim.helperText && (
              <p
                id={helperId}
                className="text-xs leading-relaxed text-[var(--text-muted)]"
              >
                {dim.helperText}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
