/**
 * Initial product assumptions & tunable learning defaults.
 *
 * NOTE: These values are documented starting assumptions for Phase 1,
 * not permanent educational truths. They are centralized here so tuning
 * requires no schema migrations.
 */

export const INITIAL_LEARNING_DEFAULTS = {
  /** OQ-4: Initial FSRS target retention ratio (0..1). */
  fsrsTargetRetention: 0.9,

  /**
   * OQ-1: Equal initial weights for the 4 vocabulary mastery dimensions.
   * Each dimension is stored and displayed independently so an aggregate
   * stage never conceals weaknesses in any individual dimension.
   */
  masteryWeights: {
    recognition: 0.25,
    recall: 0.25,
    context: 0.25,
    controlledProduction: 0.25,
  },

  /** Bounded confidence deltas per observation (0..100 scale). */
  masteryDeltas: {
    studyExposureFloor: 10,
    correctDelta: 18,
    incorrectDelta: -20,
    reliableThreshold: 70,
    masteredRecognitionMin: 85,
    masteredRecallMin: 80,
    masteredContextMin: 70,
    masteredControlledProdMin: 70,
    masteredMinFsrsReps: 3,
  },

  /**
   * OQ-5: Conservative initial daily Learning Ring targets indexed by
   * daily time commitment (minutes). Tunable without schema changes.
   */
  dailyRingTargetsByMinutes: {
    5: { learn: 2, practice: 5, remember: 3 },
    10: { learn: 4, practice: 10, remember: 6 },
    15: { learn: 6, practice: 15, remember: 10 },
    20: { learn: 8, practice: 20, remember: 14 },
    30: { learn: 12, practice: 28, remember: 20 },
    45: { learn: 16, practice: 40, remember: 28 },
    60: { learn: 20, practice: 50, remember: 36 },
  } as Record<number, { learn: number; practice: number; remember: number }>,

  /** Supported daily time commitments (minutes). */
  supportedDailyMinutes: [5, 10, 15, 20, 30, 45, 60] as const,

  /** Default timezone fallback when client does not send an IANA zone. */
  defaultTimezone: 'UTC',

  /** Weekly consistency goal (days/week) for Flexible Streaks. */
  defaultWeeklyActiveGoal: 5,

  /** Recovery window (hours) after a missed day before streak resets. */
  streakRecoveryHours: 72,
} as const;

export function getRingTargetsForMinutes(minutes: number): {
  learn: number;
  practice: number;
  remember: number;
} {
  const table = INITIAL_LEARNING_DEFAULTS.dailyRingTargetsByMinutes;
  const exact = table[minutes];
  if (exact) return exact;
  // Nearest supported bracket fallback
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  let nearest = 15;
  let bestDiff = Number.POSITIVE_INFINITY;
  for (const k of keys) {
    const diff = Math.abs(k - minutes);
    if (diff < bestDiff) {
      bestDiff = diff;
      nearest = k;
    }
  }
  return table[nearest] ?? { learn: 6, practice: 15, remember: 10 };
}
