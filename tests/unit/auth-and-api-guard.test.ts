import { afterEach, describe, expect, it } from 'vitest';
import {
  resetAuthProvider,
  setAuthProviderForTesting,
} from '@/modules/auth/provider';
import { GET as getProfile } from '@/app/api/v1/me/profile/route';
import { GET as getPrefs } from '@/app/api/v1/me/preferences/route';
import { GET as getExport } from '@/app/api/v1/me/export/route';
import { POST as postReview } from '@/app/api/v1/practice/reviews/route';
import { GET as getCollections } from '@/app/api/v1/collections/route';
import { GET as getCollectionById } from '@/app/api/v1/collections/[id]/route';
import {
  GET as getSelections,
  POST as postSelection,
  DELETE as deleteSelection,
} from '@/app/api/v1/learning/selections/route';
import { GET as getPracticeQueue } from '@/app/api/v1/practice/queue/route';
import { GET as getDashboardToday } from '@/app/api/v1/dashboard/today/route';
import {
  POST as postSession,
  PATCH as patchSession,
} from '@/app/api/v1/sessions/route';
import { POST as postRestDay } from '@/app/api/v1/progress/rest-day/route';

afterEach(() => {
  resetAuthProvider();
});

describe('API authorization & fail-closed guards (E01, E04, INV-1, INV-8)', () => {
  it('returns 401 on protected endpoints when unauthenticated', async () => {
    setAuthProviderForTesting({ getCurrentUser: async () => null });

    expect((await getProfile()).status).toBe(401);
    expect((await getPrefs()).status).toBe(401);
    expect((await getExport()).status).toBe(401);

    const reviewRes = await postReview(
      new Request('http://localhost/api/v1/practice/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: '33333333-3333-4333-8333-333333333333',
          itemType: 'vocabulary',
          itemId: '11111111-1111-4111-8111-111111111101',
          exerciseType: 'recognition',
          isCorrect: true,
        }),
      })
    );
    expect(reviewRes.status).toBe(401);

    const selectionsGetRes = await getSelections(
      new Request('http://localhost/api/v1/learning/selections')
    );
    expect(selectionsGetRes.status).toBe(401);

    const selectionsPostRes = await postSelection(
      new Request('http://localhost/api/v1/learning/selections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType: 'vocabulary',
          itemId: '11111111-1111-4111-8111-111111111101',
        }),
      })
    );
    expect(selectionsPostRes.status).toBe(401);

    const selectionsDeleteRes = await deleteSelection(
      new Request('http://localhost/api/v1/learning/selections', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType: 'vocabulary',
          itemId: '11111111-1111-4111-8111-111111111101',
        }),
      })
    );
    expect(selectionsDeleteRes.status).toBe(401);

    const practiceQueueRes = await getPracticeQueue(
      new Request('http://localhost/api/v1/practice/queue')
    );
    expect(practiceQueueRes.status).toBe(401);

    const dashboardTodayRes = await getDashboardToday();
    expect(dashboardTodayRes.status).toBe(401);

    const sessionPostRes = await postSession(
      new Request('http://localhost/api/v1/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'study', targetMinutes: 15 }),
      })
    );
    expect(sessionPostRes.status).toBe(401);

    const sessionPatchRes = await patchSession(
      new Request('http://localhost/api/v1/sessions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: '22222222-2222-4222-8222-222222222222',
          activeDurationMs: 120000,
        }),
      })
    );
    expect(sessionPatchRes.status).toBe(401);

    const restDayPostRes = await postRestDay(
      new Request('http://localhost/api/v1/progress/rest-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRestDay: true }),
      })
    );
    expect(restDayPostRes.status).toBe(401);

    const prevContentMode = process.env.APP_CONTENT_MODE;
    delete process.env.APP_CONTENT_MODE;
    try {
      const collectionsRes = await getCollections();
      expect(collectionsRes.status).toBe(401);

      const collectionByIdRes = await getCollectionById(
        new Request(
          'http://localhost/api/v1/collections/starter-greetings-original'
        ),
        { params: Promise.resolve({ id: 'starter-greetings-original' }) }
      );
      expect(collectionByIdRes.status).toBe(401);
    } finally {
      if (prevContentMode === undefined) {
        delete process.env.APP_CONTENT_MODE;
      } else {
        process.env.APP_CONTENT_MODE = prevContentMode;
      }
    }
  });

  it('returns 503 on /api/v1/dashboard/today when database is not configured (no synthetic fallback)', async () => {
    setAuthProviderForTesting({
      getCurrentUser: async () => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'user-a@example.com',
      }),
    });

    const res = await getDashboardToday();
    expect(res.status).toBe(503);
  });

  it('scopes export payload strictly to the authenticated user_id', async () => {
    setAuthProviderForTesting({
      getCurrentUser: async () => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'user-a@example.com',
      }),
    });

    const res = await getExport();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.userId).toBe('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
    expect(data.schemaVersion).toBe(1);
  });

  it('returns 503 on /api/v1/collections when database is not configured (no synthetic fallback)', async () => {
    setAuthProviderForTesting({
      getCurrentUser: async () => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'user-a@example.com',
      }),
    });

    const res = await getCollections();
    expect(res.status).toBe(503);
  });

  it('preserves streak status as rest_day on authenticated POST /api/v1/progress/rest-day (INV-10)', async () => {
    setAuthProviderForTesting({
      getCurrentUser: async () => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'user-a@example.com',
      }),
    });

    const res = await postRestDay(
      new Request('http://localhost/api/v1/progress/rest-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRestDay: true }),
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.isRestDay).toBe(true);
    expect(data.dailyProgress.isRestDay).toBe(true);
    expect(data.streakState.status).toBe('rest_day');
  });

  it('rejects invalid calendar dates with 400 on POST /api/v1/progress/rest-day', async () => {
    setAuthProviderForTesting({
      getCurrentUser: async () => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'user-a@example.com',
      }),
    });

    const res = await postRestDay(
      new Request('http://localhost/api/v1/progress/rest-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRestDay: true, localDate: '2026-02-31' }),
      })
    );
    expect(res.status).toBe(400);
  });

  it('does not increment streak when isRestDay is false with zero activity (INV-9)', async () => {
    setAuthProviderForTesting({
      getCurrentUser: async () => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'user-a@example.com',
      }),
    });

    const res = await postRestDay(
      new Request('http://localhost/api/v1/progress/rest-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRestDay: false }),
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.isRestDay).toBe(false);
    expect(data.dailyProgress.isRestDay).toBe(false);
    expect(data.streakState.currentStreakDays).toBe(0);
    expect(data.streakState.longestStreakDays).toBe(0);
    expect(data.streakState.lastQualifyingDate).toBeNull();
  });

  it('returns 503 on /api/v1/collections/[id] when database is not configured (no synthetic fallback)', async () => {
    setAuthProviderForTesting({
      getCurrentUser: async () => ({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'user-a@example.com',
      }),
    });

    const res = await getCollectionById(
      new Request('http://localhost/api/v1/collections/starter-greetings-original'),
      { params: Promise.resolve({ id: 'starter-greetings-original' }) }
    );
    expect(res.status).toBe(503);
  });
});
