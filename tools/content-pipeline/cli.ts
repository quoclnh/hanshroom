/**
 * Isolated offline content-ingestion & editorial review CLI (INV-5).
 * NEVER import this module from learner-facing Next.js routes or components.
 *
 * Commands:
 *   validate <path-to-json>  Validate provenance, license, and AI review gates
 *   review   <path-to-json>  Print summary of draft/reviewed/published items
 *   approve  <path-to-json> --by <reviewer>  Promote reviewed items to published (writes output)
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  seedBundleSchema,
  type SeedBundle,
} from '../../src/modules/content/schemas';
import { SYNTHETIC_TEST_SEED } from '../../src/modules/content/synthetic-fixture';

export function validateSeedBundle(raw: unknown): {
  valid: boolean;
  bundle?: SeedBundle;
  errors: string[];
} {
  const parsed = seedBundleSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map(
        (i) => `${i.path.join('.') || 'root'}: ${i.message}`
      ),
    };
  }
  return { valid: true, bundle: parsed.data, errors: [] };
}

export function promoteDraftItems(
  bundle: SeedBundle,
  reviewer: string,
  nowIso: string = new Date().toISOString()
): SeedBundle {
  const trimmedReviewer = reviewer.trim();
  if (!trimmedReviewer) {
    throw new Error('Reviewer name is required to promote items (INV-5).');
  }

  const promote = <
    T extends {
      reviewStatus: 'draft' | 'reviewed' | 'published' | 'deprecated';
      reviewedBy?: string | null;
      reviewedAt?: string | null;
    },
  >(
    item: T
  ): T => {
    if (item.reviewStatus === 'reviewed') {
      return {
        ...item,
        reviewStatus: 'published',
        reviewedBy: item.reviewedBy ?? trimmedReviewer,
        reviewedAt: item.reviewedAt ?? nowIso,
      };
    }
    return item;
  };

  return {
    collections: bundle.collections.map(promote),
    vocabulary: bundle.vocabulary.map((v) => ({
      ...promote(v),
      glosses: v.glosses.map(promote),
    })),
    sentences: bundle.sentences.map((s) => ({
      ...promote(s),
      translations: s.translations.map(promote),
    })),
    mediaAssets: bundle.mediaAssets.map(promote),
  };
}

function main() {
  const [, , command = 'validate', fileArg] = process.argv;

  let rawData: unknown = SYNTHETIC_TEST_SEED;
  if (fileArg) {
    const resolved = path.resolve(process.cwd(), fileArg);
    rawData = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  }

  if (command === 'validate') {
    const result = validateSeedBundle(rawData);
    if (!result.valid) {
      console.error('Content validation FAILED:');
      for (const err of result.errors) console.error(`  - ${err}`);
      process.exit(1);
    }
    console.log(
      `Content validation PASSED (${result.bundle!.collections.length} collections, ${result.bundle!.vocabulary.length} vocab, ${result.bundle!.sentences.length} sentences).`
    );
    return;
  }

  if (command === 'review') {
    const result = validateSeedBundle(rawData);
    if (!result.valid) {
      console.error(result.errors.join('\n'));
      process.exit(1);
    }
    const b = result.bundle!;
    console.log(
      JSON.stringify(
        {
          collections: b.collections.map((c) => ({
            slug: c.slug,
            status: c.reviewStatus,
            license: c.licenseStatus,
          })),
          vocabulary: b.vocabulary.map((v) => ({
            traditional: v.traditional,
            status: v.reviewStatus,
            license: v.licenseStatus,
          })),
          sentences: b.sentences.map((s) => ({
            traditional: s.traditional,
            sourceType: s.sourceType,
            status: s.reviewStatus,
            license: s.licenseStatus,
          })),
        },
        null,
        2
      )
    );
    return;
  }

  console.error(`Unknown command: ${command}`);
  process.exit(1);
}

if (process.argv[1]?.endsWith('cli.ts')) {
  main();
}
