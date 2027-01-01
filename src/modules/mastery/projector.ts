import { INITIAL_LEARNING_DEFAULTS } from '@/config/learning-defaults';

export type ExerciseType =
  | 'study_view'
  | 'recognition'
  | 'recall'
  | 'context'
  | 'controlled_cloze'
  | 'controlled_reorder'
  | 'self_graded_recall';

export type MasteryStage =
  | 'unseen'
  | 'encountered'
  | 'emerging'
  | 'reliable'
  | 'mastered';

export interface MasterySnapshot {
  recognitionScore: number;
  recallScore: number;
  contextScore: number;
  controlledProductionScore: number;
  selfGradedRecallCount: number;
  selfGradedRecallSuccesses: number;
  overallStage: MasteryStage;
  /** INV-7: Always controlled_only in Phase 1 (never open-ended production). */
  productionScopeNote: 'controlled_only';
  downgradeCount: number;
  lastEvidenceAt: Date | null;
}

export interface MasteryObservation {
  exerciseType: ExerciseType;
  isCorrect: boolean | null;
  occurredAt: Date;
  /** Optional read-only confirmation count from FSRS for mastered gate */
  confirmedRepCount?: number;
}

export function createInitialMasteryState(): MasterySnapshot {
  return {
    recognitionScore: 0,
    recallScore: 0,
    contextScore: 0,
    controlledProductionScore: 0,
    selfGradedRecallCount: 0,
    selfGradedRecallSuccesses: 0,
    overallStage: 'unseen',
    productionScopeNote: 'controlled_only',
    downgradeCount: 0,
    lastEvidenceAt: null,
  };
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * DIAGNOSTIC-ONLY equal-weight aggregate (0..100).
 *
 * Contract: UI surfaces must NEVER substitute this scalar for the 4
 * independent mastery dimensions (`recognitionScore`, `recallScore`,
 * `contextScore`, `controlledProductionScore`). Per INV-6 / INV-7 / ADR-002,
 * each dimension must be presented separately so a high aggregate never
 * conceals a weakness in any single dimension.
 *
 * Return contract: diagnostic number in [0, 100], rounded integer.
 */
export function computeEqualWeightAggregate(state: MasterySnapshot): number {
  const w = INITIAL_LEARNING_DEFAULTS.masteryWeights;
  return clampScore(
    state.recognitionScore * w.recognition +
      state.recallScore * w.recall +
      state.contextScore * w.context +
      state.controlledProductionScore * w.controlledProduction
  );
}

export function computeOverallStage(
  state: MasterySnapshot,
  confirmedRepCount: number = 0
): MasteryStage {
  const d = INITIAL_LEARNING_DEFAULTS.masteryDeltas;
  const maxDim = Math.max(
    state.recognitionScore,
    state.recallScore,
    state.contextScore,
    state.controlledProductionScore
  );

  if (!state.lastEvidenceAt && maxDim === 0) return 'unseen';

  if (
    state.recognitionScore >= d.masteredRecognitionMin &&
    state.recallScore >= d.masteredRecallMin &&
    state.contextScore >= d.masteredContextMin &&
    state.controlledProductionScore >= d.masteredControlledProdMin &&
    confirmedRepCount >= d.masteredMinFsrsReps
  ) {
    return 'mastered';
  }

  if (
    state.recognitionScore >= d.reliableThreshold &&
    state.recallScore >= 60
  ) {
    return 'reliable';
  }

  if (maxDim >= 35) return 'emerging';
  return 'encountered';
}

/**
 * Pure 4-dimension mastery projector strictly separate from FSRS scheduling
 * (INV-6, INV-7, ADR-002).
 *
 * - `controlled_cloze` and `controlled_reorder` update `controlledProductionScore` ONLY.
 * - `self_graded_recall` updates separate counters and NEVER inflates auto-graded scores.
 * - Failing a previously strong dimension adjusts score downward & tracks `downgradeCount`.
 */
export function projectMasteryState(
  current: MasterySnapshot | null,
  observation: MasteryObservation
): MasterySnapshot {
  const d = INITIAL_LEARNING_DEFAULTS.masteryDeltas;
  const next: MasterySnapshot = {
    ...(current ?? createInitialMasteryState()),
    productionScopeNote: 'controlled_only',
    lastEvidenceAt: observation.occurredAt,
  };

  if (observation.exerciseType === 'study_view') {
    next.recognitionScore = Math.max(
      next.recognitionScore,
      d.studyExposureFloor
    );
    next.overallStage = computeOverallStage(
      next,
      observation.confirmedRepCount ?? 0
    );
    return next;
  }

  // Self-graded recall is recorded separately (never mixed with auto-graded recall)
  if (observation.exerciseType === 'self_graded_recall') {
    next.selfGradedRecallCount += 1;
    if (observation.isCorrect === true) {
      next.selfGradedRecallSuccesses += 1;
    }
    next.overallStage = computeOverallStage(
      next,
      observation.confirmedRepCount ?? 0
    );
    return next;
  }

  if (observation.isCorrect === null) {
    return next;
  }

  const delta = observation.isCorrect ? d.correctDelta : d.incorrectDelta;

  const applyDelta = (prev: number): number => {
    if (!observation.isCorrect && prev >= 80) {
      next.downgradeCount += 1;
    }
    return clampScore(prev + delta);
  };

  switch (observation.exerciseType) {
    case 'recognition':
      next.recognitionScore = applyDelta(next.recognitionScore);
      break;
    case 'recall':
      next.recallScore = applyDelta(next.recallScore);
      break;
    case 'context':
      next.contextScore = applyDelta(next.contextScore);
      break;
    case 'controlled_cloze':
    case 'controlled_reorder':
      next.controlledProductionScore = applyDelta(
        next.controlledProductionScore
      );
      break;
  }

  next.overallStage = computeOverallStage(
    next,
    observation.confirmedRepCount ?? 0
  );
  return next;
}
