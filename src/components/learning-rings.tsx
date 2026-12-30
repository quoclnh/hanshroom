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
  strokeWidth = 9,
}: {
  radius: number;
  percent: number;
  color: string;
  strokeWidth?: number;
}) {
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, percent) / 100) * circumference;

  return (
    <g transform="rotate(-90 88 88)">
      <circle
        cx="88"
        cy="88"
        r={radius}
        fill="none"
        stroke="var(--surface-subtle)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx="88"
        cy="88"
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
    <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center">
      <svg
        width="176"
        height="176"
        viewBox="0 0 176 176"
        role="img"
        aria-label={`${learn.label} ${learn.current}/${learn.target}, ${practice.label} ${practice.current}/${practice.target}, ${remember.label} ${remember.current}/${remember.target}`}
        className="shrink-0"
      >
        <RingArc radius={72} percent={learnPct} color="var(--ring-learn)" />
        <RingArc
          radius={54}
          percent={practicePct}
          color="var(--ring-practice)"
        />
        <RingArc
          radius={36}
          percent={rememberPct}
          color="var(--ring-remember)"
        />
      </svg>

      <div className="w-full divide-y divide-[var(--border-subtle)]">
        <div className="flex items-center justify-between gap-4 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--ring-learn)' }}
              aria-hidden
            />
            <span className="text-sm font-medium text-[var(--text-primary)]">
              {learn.label}
            </span>
          </div>
          <span className="text-sm tabular-nums text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              {learn.current}
            </span>
            <span className="text-[var(--text-muted)]"> / {learn.target}</span>
            <span className="ml-2 text-xs text-[var(--text-muted)]">
              {learnPct}%
            </span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--ring-practice)' }}
              aria-hidden
            />
            <span className="text-sm font-medium text-[var(--text-primary)]">
              {practice.label}
            </span>
          </div>
          <span className="text-sm tabular-nums text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              {practice.current}
            </span>
            <span className="text-[var(--text-muted)]"> / {practice.target}</span>
            <span className="ml-2 text-xs text-[var(--text-muted)]">
              {practicePct}%
            </span>
          </span>
        </div>

        <div className="grid gap-1 pt-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--ring-remember)' }}
                aria-hidden
              />
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {remember.label}
              </span>
            </div>
            <span className="text-sm tabular-nums text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">
                {remember.current}
              </span>
              <span className="text-[var(--text-muted)]"> / {remember.target}</span>
              <span className="ml-2 text-xs text-[var(--text-muted)]">
                {rememberPct}%
              </span>
            </span>
          </div>
          {remember.note && (
            <p className="pl-5 text-xs leading-relaxed text-[var(--text-muted)]">
              {remember.note}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
