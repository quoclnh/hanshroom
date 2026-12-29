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

  it('returns only published collections from /api/v1/collections (INV-1)', async () => {
    const res = await getCollections();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(
      data.collections.every(
        (c: { reviewStatus: string; status: string }) =>
          c.reviewStatus === 'published' && c.status === 'published'
      )
    ).toBe(true);
  });
});
