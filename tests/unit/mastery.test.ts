import { describe, expect, it } from 'vitest';
import {
  computeEqualWeightAggregate,
  createInitialMasteryState,
  projectMasteryState,
} from '@/modules/mastery/projector';

describe('4D Mastery projector (E05, INV-6, INV-7)', () => {
  const t = new Date('2026-12-30T08:00:00Z');

  it('always keeps productionScopeNote as controlled_only', () => {
    const s1 = projectMasteryState(createInitialMasteryState(), {
      exerciseType: 'controlled_cloze',
      isCorrect: true,
      occurredAt: t,
    });
    expect(s1.productionScopeNote).toBe('controlled_only');
    expect(s1.controlledProductionScore).toBeGreaterThan(0);
    expect(s1.recognitionScore).toBe(0);
    expect(s1.recallScore).toBe(0);
  });

  it('keeps self_graded_recall isolated from auto-graded recallScore', () => {
    const s1 = projectMasteryState(createInitialMasteryState(), {
      exerciseType: 'self_graded_recall',
      isCorrect: true,
      occurredAt: t,
    });
    expect(s1.selfGradedRecallCount).toBe(1);
    expect(s1.selfGradedRecallSuccesses).toBe(1);
    expect(s1.recallScore).toBe(0);
  });

  it('increments downgradeCount when a strong dimension (>=80) fails', () => {
    let state = createInitialMasteryState();
    for (let i = 0; i < 5; i++) {
      state = projectMasteryState(state, {
        exerciseType: 'recognition',
        isCorrect: true,
        occurredAt: t,
      });
    }
    expect(state.recognitionScore).toBeGreaterThanOrEqual(80);
    const failed = projectMasteryState(state, {
      exerciseType: 'recognition',
      isCorrect: false,
      occurredAt: t,
    });
    expect(failed.recognitionScore).toBeLessThan(state.recognitionScore);
    expect(failed.downgradeCount).toBe(1);
  });

  it('computes equal-weight aggregate across all 4 dimensions', () => {
    const state = {
      ...createInitialMasteryState(),
      recognitionScore: 100,
      recallScore: 0,
      contextScore: 100,
      controlledProductionScore: 0,
    };
    expect(computeEqualWeightAggregate(state)).toBe(50);
  });
});
