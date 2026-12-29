'use client';

import { computeRingPercent } from '@/modules/progress/engine';

export interface LearningRingGroupProps {
  learn: { current: number; target: number; label: string };
  practice: { current: number; target: number; label: string };
  remember: { current: number; target: number; label: string; note?: string };
}

function RingArc({
  radius,
  percent,
  color,
  strokeWidth = 10,
}: {
  radius: number;
  percent: number;
  color: string;
  strokeWidth?: number;
}) {
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, percent) / 100) * circumference;

  return (
    <g transform="rotate(-90 80 80)">
      <circle
        cx="80"
        cy="80"
        r={radius}
        fill="none"
        stroke="var(--surface-subtle)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx="80"
        cy="80"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-[stroke-dashoffset] duration-500 ease-out"
      />
    </g>
  );
}

/**
 * Accessible concentric Learning Rings (Learn, Practice, Remember).
 * Always pairs visual arcs with explicit numeric legend (never color-only).
 */
export function LearningRingGroup({
  learn,
  practice,
  remember,
}: LearningRingGroupProps) {
  const learnPct = computeRingPercent(learn.current, learn.target);
  const practicePct = computeRingPercent(practice.current, practice.target);
  const rememberPct = computeRingPercent(remember.current, remember.target);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <svg
        width="160"
        height="160"
        viewBox="0 0 160 160"
        role="img"
        aria-label={`${learn.label} ${learn.current}/${learn.target}, ${practice.label} ${practice.current}/${practice.target}, ${remember.label} ${remember.current}/${remember.target}`}
        className="shrink-0"
      >
        <RingArc radius={64} percent={learnPct} color="var(--ring-learn)" />
        <RingArc
          radius={48}
          percent={practicePct}
          color="var(--ring-practice)"
        />
        <RingArc
          radius={32}
          percent={rememberPct}
          color="var(--ring-remember)"
        />
      </svg>

      <div className="grid w-full gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: 'var(--ring-learn)' }}
              aria-hidden
            />
            <span className="text-sm font-medium">{learn.label}</span>
          </div>
          <span className="text-sm tabular-nums text-[var(--text-secondary)]">
            {learn.current} / {learn.target} ({learnPct}%)
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: 'var(--ring-practice)' }}
              aria-hidden
            />
            <span className="text-sm font-medium">{practice.label}</span>
          </div>
          <span className="text-sm tabular-nums text-[var(--text-secondary)]">
            {practice.current} / {practice.target} ({practicePct}%)
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: 'var(--ring-remember)' }}
                aria-hidden
              />
              <span className="text-sm font-medium">{remember.label}</span>
            </div>
            <span className="text-sm tabular-nums text-[var(--text-secondary)]">
              {remember.current} / {remember.target} ({rememberPct}%)
            </span>
          </div>
          {remember.note && (
            <p className="pl-5 text-xs text-[var(--text-muted)]">
              {remember.note}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
