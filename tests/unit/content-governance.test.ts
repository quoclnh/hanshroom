import { afterEach, describe, expect, it } from 'vitest';
import { resolveAudioUrl } from '@/modules/content/audio';
import {
  getAppContentMode,
  isDeliverableToLearner,
} from '@/modules/content/schemas';
import { validateSeedBundle } from '../../tools/content-pipeline/cli';
import { SYNTHETIC_TEST_SEED } from '../fixtures/synthetic-fixture';

const originalAppContentMode = process.env.APP_CONTENT_MODE;

afterEach(() => {
  if (originalAppContentMode === undefined) {
    delete process.env.APP_CONTENT_MODE;
  } else {
    process.env.APP_CONTENT_MODE = originalAppContentMode;
  }
});

describe('Content governance, provenance & audio isolation (E02, INV-1..INV-5)', () => {
  it('excludes draft collections from learner catalog (INV-1)', () => {
    const visibleCollections = SYNTHETIC_TEST_SEED.collections.filter(
      (c) => c.status === 'published' && isDeliverableToLearner(c, 'private')
    );
    expect(visibleCollections.some((c) => c.reviewStatus !== 'published')).toBe(false);
    expect(visibleCollections.some((c) => c.slug === 'internal-draft-sample')).toBe(false);
  });

  it('blocks ai_generated content from publishing without human review (INV-5)', () => {
    const bad = {
      ...SYNTHETIC_TEST_SEED,
      sentences: [
        {
          traditional: '測試句子',
          pinyin: 'cèshì jùzi',
          grammarTags: [],
          targetWords: [],
          sourceAttribution: 'offline-ai',
          sourceType: 'ai_generated' as const,
          licenseStatus: 'original_public' as const,
          reviewStatus: 'published' as const, // Missing reviewedBy / reviewedAt
          translations: [
            {
              locale: 'en' as const,
              translation: 'test sentence',
              sourceAttribution: 'offline-ai',
              sourceType: 'ai_generated' as const,
              licenseStatus: 'original_public' as const,
              reviewStatus: 'published' as const,
              reviewedBy: 'human-reviewer',
              reviewedAt: '2026-12-30T00:00:00Z',
            },
          ],
        },
      ],
    };
    const result = validateSeedBundle(bad);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('INV-5'))).toBe(true);
  });

  it('blocks private_only audio in public mode and signs only for auth in private mode (INV-4)', async () => {
    const mockSigner = {
      createSignedUrl: async (bucket: string, key: string) =>
        `https://signed.local/${bucket}/${key}`,
      getPublicUrl: (bucket: string, key: string) =>
        `https://public.local/${bucket}/${key}`,
    };
    const privateAsset = {
      id: 'a1',
      storageBucket: 'private' as const,
      storageKey: 'lesson1/hello.mp3',
      reviewStatus: 'published' as const,
      licenseStatus: 'private_only' as const,
    };

    expect(
      await resolveAudioUrl(privateAsset, mockSigner, {
        contentMode: 'public',
        isAuthenticated: true,
      })
    ).toBeNull();

    expect(
      await resolveAudioUrl(privateAsset, mockSigner, {
        contentMode: 'private',
        isAuthenticated: false,
      })
    ).toBeNull();

    expect(
      await resolveAudioUrl(privateAsset, mockSigner, {
        contentMode: 'private',
        isAuthenticated: true,
      })
    ).toContain('signed.local');
  });

  describe('getAppContentMode() fail-closed resolution (INV-4)', () => {
    it('defaults to private when APP_CONTENT_MODE is undefined or empty', () => {
      delete process.env.APP_CONTENT_MODE;
      expect(getAppContentMode()).toBe('private');

      process.env.APP_CONTENT_MODE = '';
      expect(getAppContentMode()).toBe('private');

      process.env.APP_CONTENT_MODE = '   ';
      expect(getAppContentMode()).toBe('private');
    });

    it('returns private and public when explicitly configured', () => {
      process.env.APP_CONTENT_MODE = 'private';
      expect(getAppContentMode()).toBe('private');

      process.env.APP_CONTENT_MODE = 'public';
      expect(getAppContentMode()).toBe('public');
    });

    it('throws on invalid or typo APP_CONTENT_MODE values (fail-closed per INV-4)', () => {
      process.env.APP_CONTENT_MODE = 'publc';
      expect(() => getAppContentMode()).toThrow(/INV-4/);

      process.env.APP_CONTENT_MODE = 'staging';
      expect(() => getAppContentMode()).toThrow(/INV-4/);
    });
  });
});
