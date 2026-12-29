'use client';

import { Badge } from '@/components/ui/badge';

export interface MasteryDimensionBarProps {
  dimensions: {
    label: string;
    score: number; // 0..100
    isControlled?: boolean;
    helperText?: string;
  }[];
}

/**
 * Displays all 4 vocabulary mastery dimensions independently so an aggregate
 * score never conceals weaknesses in any dimension (INV-6, INV-7).
 */
export function MasteryDimensionBar({ dimensions }: MasteryDimensionBarProps) {
  return (
    <div className="grid gap-3">
      {dimensions.map((dim) => (
        <div key={dim.label} className="grid gap-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {dim.label}
              </span>
              {dim.isControlled && (
                <Badge variant="warning">controlled</Badge>
              )}
            </div>
            <span className="text-sm tabular-nums text-[var(--text-secondary)]">
              {dim.score}%
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
            role="progressbar"
            aria-valuenow={dim.score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={dim.label}
          >
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, dim.score))}%`,
                backgroundColor: dim.isControlled
                  ? 'var(--status-warning)'
                  : 'var(--accent-primary)',
              }}
            />
          </div>
          {dim.helperText && (
            <p className="text-xs text-[var(--text-muted)]">{dim.helperText}</p>
          )}
        </div>
      ))}
    </div>
  );
}
