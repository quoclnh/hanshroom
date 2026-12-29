import { z } from 'zod';

export const sourceTypeSchema = z.enum([
  'textbook',
  'ai_generated',
  'original',
  'licensed',
]);
export type SourceType = z.infer<typeof sourceTypeSchema>;

export const licenseStatusSchema = z.enum([
  'private_only',
  'licensed_public',
  'original_public',
]);
export type LicenseStatus = z.infer<typeof licenseStatusSchema>;

export const reviewStatusSchema = z.enum([
  'draft',
  'reviewed',
  'published',
  'deprecated',
]);
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;

export const contentModeSchema = z.enum(['private', 'public']);
export type ContentMode = z.infer<typeof contentModeSchema>;

/**
 * Defaults to 'private' when APP_CONTENT_MODE is unset or empty. Public mode
 * requires explicit configuration after OQ-10 licensing checks are verified
 * and approved. Fails closed by throwing on any invalid non-empty value.
 */
export function getAppContentMode(): ContentMode {
  const raw = process.env.APP_CONTENT_MODE;
  if (raw === undefined || raw.trim() === '') {
    return 'private';
  }
  const normalized = raw.trim();
  if (normalized === 'private' || normalized === 'public') {
    return normalized;
  }
  throw new Error(
    `Invalid APP_CONTENT_MODE "${raw}". Expected "private" or "public" (fail-closed per INV-4).`
  );
}

export const governanceSchema = z
  .object({
    sourceAttribution: z.string().trim().min(1, 'sourceAttribution is required (INV-2)'),
    sourceType: sourceTypeSchema,
    licenseStatus: licenseStatusSchema,
    reviewStatus: reviewStatusSchema.default('draft'),
    reviewedBy: z.string().trim().min(1).nullable().optional(),
    reviewedAt: z.string().datetime().nullable().optional(),
  })
  .superRefine((val, ctx) => {
    // INV-5: ai_generated content cannot be published without explicit human review
    if (
      val.sourceType === 'ai_generated' &&
      val.reviewStatus === 'published' &&
      (!val.reviewedBy || !val.reviewedAt)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'ai_generated content requires reviewedBy and reviewedAt before publishing (INV-5)',
        path: ['reviewStatus'],
      });
    }
  });

export type GovernanceFields = z.infer<typeof governanceSchema>;

export const mediaAssetInputSchema = z
  .object({
    id: z.string().uuid().optional(),
    kind: z.enum(['audio_vocab', 'audio_sentence']),
    storageBucket: z.enum(['private', 'public']),
    storageKey: z.string().trim().min(1),
    mimeType: z.string().default('audio/mpeg'),
    durationMs: z.number().int().positive().nullable().optional(),
    speakerLabel: z.string().nullable().optional(),
  })
  .and(governanceSchema);

export const vocabGlossInputSchema = z
  .object({
    locale: z.enum(['en', 'vi']),
    meaning: z.string().trim().min(1),
    sinoVietnamese: z.string().trim().nullable().optional(),
    explanation: z.string().trim().nullable().optional(),
  })
  .and(governanceSchema);

export const vocabularyInputSchema = z
  .object({
    id: z.string().uuid().optional(),
    traditional: z.string().trim().min(1),
    simplified: z.string().trim().nullable().optional(),
    pinyin: z.string().trim().min(1),
    partOfSpeech: z.string().trim().nullable().optional(),
    tocflLevel: z.string().trim().nullable().optional(),
    textbookRef: z.string().trim().nullable().optional(),
    glosses: z.array(vocabGlossInputSchema).min(1),
  })
  .and(governanceSchema);

export const sentenceTranslationInputSchema = z
  .object({
    locale: z.enum(['en', 'vi']),
    translation: z.string().trim().min(1),
  })
  .and(governanceSchema);

export const sentenceInputSchema = z
  .object({
    id: z.string().uuid().optional(),
    traditional: z.string().trim().min(1),
    pinyin: z.string().trim().min(1),
    difficultyLevel: z.string().trim().nullable().optional(),
    topic: z.string().trim().nullable().optional(),
    grammarTags: z.array(z.string()).default([]),
    targetWords: z.array(z.string()).default([]),
    translations: z.array(sentenceTranslationInputSchema).min(1),
  })
  .and(governanceSchema);

export const collectionInputSchema = z
  .object({
    slug: z.string().trim().min(1).regex(/^[a-z0-9-]+$/),
    category: z.enum(['textbook', 'topic', 'level', 'explorer']),
    titleEn: z.string().trim().min(1),
    titleVi: z.string().trim().min(1),
    descriptionEn: z.string().default(''),
    descriptionVi: z.string().default(''),
    sortOrder: z.number().int().default(0),
    status: z.enum(['draft', 'published', 'archived']).default('draft'),
  })
  .and(governanceSchema);

export const seedBundleSchema = z.object({
  collections: z.array(collectionInputSchema).default([]),
  vocabulary: z.array(vocabularyInputSchema).default([]),
  sentences: z.array(sentenceInputSchema).default([]),
  mediaAssets: z.array(mediaAssetInputSchema).default([]),
});

export type SeedBundle = z.infer<typeof seedBundleSchema>;

/**
 * Pure filter check enforcing INV-1 (published-only) and INV-4 (public mode
 * excludes private_only assets/records).
 */
export function isDeliverableToLearner(
  record: { reviewStatus: ReviewStatus; licenseStatus: LicenseStatus },
  contentMode: ContentMode = getAppContentMode()
): boolean {
  if (record.reviewStatus !== 'published') return false;
  if (contentMode === 'public' && record.licenseStatus === 'private_only') {
    return false;
  }
  return true;
}
