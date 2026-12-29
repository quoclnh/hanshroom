import { describe, expect, it } from 'vitest';
import {
  createInitialFsrsState,
  previewFsrsIntervals,
  scheduleNextFsrsState,
} from '@/modules/fsrs/engine';

describe('FSRS scheduling engine (E04, INV-6)', () => {
  const baseTime = new Date('2026-12-30T08:00:00Z');

  it('schedules increasing intervals for harder -> easier ratings on a new card', () => {
    const initial = createInitialFsrsState(baseTime);
    const preview = previewFsrsIntervals(initial, baseTime, 0.9);

    expect(preview[1].getTime()).toBeLessThanOrEqual(preview[2].getTime());
    expect(preview[2].getTime()).toBeLessThanOrEqual(preview[3].getTime());
    expect(preview[3].getTime()).toBeLessThanOrEqual(preview[4].getTime());
  });

  it('tracks reps and lapses on Good then Again sequence', () => {
    const s1 = scheduleNextFsrsState(null, 3, baseTime, 0.9);
    expect(s1.reps).toBe(1);
    expect(s1.lapses).toBe(0);

    const s2 = scheduleNextFsrsState(s1, 3, s1.dueAt, 0.9);
    expect(s2.reps).toBe(2);

    const s3 = scheduleNextFsrsState(s2, 1, s2.dueAt, 0.9);
    expect(s3.lapses).toBeGreaterThanOrEqual(s2.lapses);
    expect(s3.state === 'relearning' || s3.state === 'learning').toBe(true);
  });
});
