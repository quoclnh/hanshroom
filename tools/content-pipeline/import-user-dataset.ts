/**
 * Isolated offline importer for the user-compiled dataset (`vocabulary.csv` + `grammar.json`).
 * NEVER import this module from learner-facing Next.js routes or components (INV-5).
 *
 * Usage:
 *   pnpm.cmd exec tsx tools/content-pipeline/import-user-dataset.ts --dry-run
 *   pnpm.cmd exec tsx tools/content-pipeline/import-user-dataset.ts --apply
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import postgres from 'postgres';
import { pinyin as toPinyin } from 'pinyin-pro';
import * as OpenCC from 'opencc-js';
import { z } from 'zod';

const toTaiwanTraditional = OpenCC.Converter({ from: 'cn', to: 'tw' });

export function convertToTraditionalTW(text: string): string {
  return toTaiwanTraditional(text);
}

const zhWordSegmenter = new Intl.Segmenter('zh-Hant-TW', {
  granularity: 'word',
});

/**
 * Generates tone-marked Pinyin grouped by natural compound words using
 * full-sentence context for polyphones + Taiwan Mandarin word segmentation.
 */
export function generateSentencePinyin(sentence: string): string {
  const charPinyins = toPinyin(sentence, {
    type: 'array',
    toneType: 'symbol',
    nonZh: 'consecutive',
    v: true,
  });

  // Fallback check: map each character index from the original sentence
  const isSingleCharAligned = charPinyins.length === sentence.length;
  if (!isSingleCharAligned) {
    // Non-Zh consecutive tokens change array length; segment each word directly
    const parts: string[] = [];
    for (const { segment, isWordLike } of zhWordSegmenter.segment(sentence)) {
      const trimmed = segment.trim();
      if (!trimmed) continue;
      if (!isWordLike) {
        parts.push(trimmed);
        continue;
      }
      const wordPy = toPinyin(trimmed, {
        toneType: 'symbol',
        nonZh: 'consecutive',
        v: true,
        separator: '',
      }).trim();
      if (wordPy) parts.push(wordPy);
    }
    return parts
      .join(' ')
      .replace(/\s+([，。！？；：、,.!?;:）])/g, '$1')
      .replace(/([（])\s+/g, '$1')
      .trim();
  }

  const parts: string[] = [];
  for (const { segment, index, isWordLike } of zhWordSegmenter.segment(sentence)) {
    const trimmed = segment.trim();
    if (!trimmed) continue;
    if (!isWordLike) {
      parts.push(trimmed);
      continue;
    }
    const wordPy = charPinyins
      .slice(index, index + segment.length)
      .join('')
      .trim();
    if (wordPy) parts.push(wordPy);
  }

  return parts
    .join(' ')
    .replace(/\s+([，。！？；：、,.!?;:）])/g, '$1')
    .replace(/([（])\s+/g, '$1')
    .trim();
}

const SOURCE_ATTRIBUTION = 'user-compiled-dataset';
const REVIEWED_BY = 'dataset-owner';

export interface ParsedVocabRow {
  id: string;
  no: string;
  difficultyRaw: string;
  level: 'L1' | 'L2' | 'L3' | 'L4';
  traditional: string;
  pinyin: string;
  partOfSpeech: string | null;
  sinoVietnamese: string | null;
  translationVi: string;
  translationEn: string;
  examples: {
    sentenceId: string;
    text: string;
    pinyin: string;
    translationEn: string;
    translationVi: string;
  }[];
}

export interface ParsedGrammarEntry {
  category: string;
  pattern: string;
  explanationVi: string;
  examples: {
    sentenceId: string;
    text: string;
    pinyin: string;
    translationVi: string;
  }[];
}

const grammarFileSchema = z.object({
  grammar: z.array(
    z.object({
      cat: z.string().trim().min(1),
      f: z.string().trim().min(1),
      vi: z.string().trim().min(1),
      ex: z.array(z.tuple([z.string().trim().min(1), z.string().trim().min(1)])),
    })
  ),
});

/** Deterministic UUID v5-style hash so re-running import is 100% idempotent. */
function deterministicUuid(namespace: string, key: string): string {
  const hash = crypto.createHash('sha256').update(`${namespace}:${key}`).digest('hex');
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `5${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
}

export function parseLevel(raw: string): 'L1' | 'L2' | 'L3' | 'L4' {
  const m = raw.trim().match(/^([1-4])/);
  const digit = m?.[1] ?? '1';
  return `L${digit}` as 'L1' | 'L2' | 'L3' | 'L4';
}

/** RFC 4180 CSV parser supporting quoted multiline fields & escaped quotes. */
export function parseCsv(input: string): Record<string, string>[] {
  const text = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const headers = (rows[0] ?? []).map((h) => h.trim());
  const out: Record<string, string>[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r]!;
    if (cols.every((c) => c.trim() === '')) continue;
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]!] = cols[c] ?? '';
    }
    out.push(obj);
  }
  return out;
}

export function loadUserDataset(rootDir: string = process.cwd()): {
  vocab: ParsedVocabRow[];
  grammar: ParsedGrammarEntry[];
} {
  const csvPath = path.join(rootDir, 'vocabulary.csv');
  const grammarPath = path.join(rootDir, 'grammar.json');

  const rawRows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const vocab: ParsedVocabRow[] = rawRows.map((row) => {
    const no = (row['No'] ?? '').trim();
    const difficultyRaw = (row['Difficulty'] ?? '1').trim();
    const level = parseLevel(difficultyRaw);
    const traditional = (row['Word'] ?? '').trim();
    const pinyin = (row['Pinyin'] ?? '').trim();
    const partOfSpeech = (row['Part of speech'] ?? '').trim() || null;
    const sinoVietnamese = (row['Sino-Vietnamese'] ?? '').trim() || null;
    const translationVi = (row['Translation'] ?? '').trim();
    const translationEn = (row['English translation'] ?? '').trim();

    const exLines = (row['Examples'] ?? '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const enExLines = (
      row['English translations'] ??
      row['Example translations'] ??
      ''
    )
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const viExLines = (row['Vietnamese translations'] ?? '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const vocabId = deterministicUuid('vocab', `${no}:${traditional}:${pinyin}`);
    const pairCount = Math.min(exLines.length, enExLines.length);
    const examples = [];
    for (let i = 0; i < pairCount; i++) {
      const sentenceText = exLines[i]!;
      examples.push({
        sentenceId: deterministicUuid('vocab-ex', `${vocabId}:${i}`),
        text: sentenceText,
        pinyin: generateSentencePinyin(sentenceText),
        translationEn: enExLines[i]!,
        translationVi: viExLines[i] ?? '',
      });
    }

    return {
      id: vocabId,
      no,
      difficultyRaw,
      level,
      traditional,
      pinyin,
      partOfSpeech,
      sinoVietnamese,
      translationVi,
      translationEn,
      examples,
    };
  });

  const parsedGrammar = grammarFileSchema.parse(
    JSON.parse(fs.readFileSync(grammarPath, 'utf8'))
  );
  const grammar: ParsedGrammarEntry[] = parsedGrammar.grammar.map((g, gi) => ({
    category: g.cat,
    pattern: convertToTraditionalTW(g.f),
    explanationVi: g.vi,
    examples: g.ex.map(([zh, vi], ei) => {
      const tradText = convertToTraditionalTW(zh);
      return {
        sentenceId: deterministicUuid('grammar-ex', `${gi}:${g.f}:${ei}`),
        text: tradText,
        pinyin: generateSentencePinyin(tradText),
        translationVi: vi,
      };
    }),
  }));

  return { vocab, grammar };
}

function readDatabaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const envPath = path.join(process.cwd(), '.env.local');
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*DATABASE_URL\s*=\s*(.*)\s*$/);
    if (m) return m[1]!.replace(/^['"]|['"]$/g, '').trim();
  }
  throw new Error('DATABASE_URL not found in environment or .env.local');
}

async function applyToDatabase(
  vocab: ParsedVocabRow[],
  grammar: ParsedGrammarEntry[]
) {
  const sql = postgres(readDatabaseUrl(), { max: 1, ssl: 'require', prepare: false });
  const now = new Date();
  const CHUNK = 200;

  try {
    // 1. Upsert 5 collections (L1–L4 + Grammar Patterns)
    const collectionDefs = [
      {
        id: deterministicUuid('collection', 'dataset-level-1'),
        slug: 'dataset-level-1',
        category: 'level',
        title_en: 'Level 1 — Core Foundations',
        title_vi: 'Cấp độ 1 — Nền tảng cốt lõi',
        description_en: 'Essential beginner vocabulary from your compiled dataset.',
        description_vi: 'Từ vựng cơ bản thiết yếu từ bộ dữ liệu của bạn.',
        sort_order: 1,
      },
      {
        id: deterministicUuid('collection', 'dataset-level-2'),
        slug: 'dataset-level-2',
        category: 'level',
        title_en: 'Level 2 — Everyday Essentials',
        title_vi: 'Cấp độ 2 — Giao tiếp hằng ngày',
        description_en: 'High-frequency everyday Mandarin vocabulary.',
        description_vi: 'Từ vựng giao tiếp hằng ngày tần suất cao.',
        sort_order: 2,
      },
      {
        id: deterministicUuid('collection', 'dataset-level-3'),
        slug: 'dataset-level-3',
        category: 'level',
        title_en: 'Level 3 — Expanding Fluency',
        title_vi: 'Cấp độ 3 — Mở rộng lưu loát',
        description_en: 'Intermediate vocabulary for reading and conversation.',
        description_vi: 'Từ vựng trung cấp cho đọc hiểu và hội thoại.',
        sort_order: 3,
      },
      {
        id: deterministicUuid('collection', 'dataset-level-4'),
        slug: 'dataset-level-4',
        category: 'level',
        title_en: 'Level 4 — Confident Expression',
        title_vi: 'Cấp độ 4 — Diễn đạt tự tin',
        description_en: 'Richer vocabulary for nuanced topics and texts.',
        description_vi: 'Từ vựng phong phú cho chủ đề và văn bản chuyên sâu.',
        sort_order: 4,
      },
      {
        id: deterministicUuid('collection', 'dataset-grammar-patterns'),
        slug: 'dataset-grammar-patterns',
        category: 'topic',
        title_en: 'Grammar Patterns',
        title_vi: 'Mẫu ngữ pháp',
        description_en: '18 key grammar structures with Vietnamese explanations and examples.',
        description_vi: '18 cấu trúc ngữ pháp trọng tâm kèm giải thích tiếng Việt và ví dụ.',
        sort_order: 5,
      },
    ];

    const colIdBySlug = new Map<string, string>();
    for (const c of collectionDefs) {
      colIdBySlug.set(c.slug, c.id);
      await sql`
        INSERT INTO public.collections (
          id, slug, category, title_en, title_vi, description_en, description_vi,
          sort_order, status, source_attribution, source_type, license_status,
          review_status, reviewed_by, reviewed_at
        ) VALUES (
          ${c.id}, ${c.slug}, ${c.category}, ${c.title_en}, ${c.title_vi},
          ${c.description_en}, ${c.description_vi}, ${c.sort_order}, 'published',
          ${SOURCE_ATTRIBUTION}, 'original', 'private_only', 'published', ${REVIEWED_BY}, ${now}
        )
        ON CONFLICT (id) DO UPDATE SET
          title_en = EXCLUDED.title_en,
          title_vi = EXCLUDED.title_vi,
          description_en = EXCLUDED.description_en,
          description_vi = EXCLUDED.description_vi,
          updated_at = NOW()
      `;
    }

    // 2. Batch insert vocabulary_items, vocabulary_glosses (VI), & collection_items
    for (let i = 0; i < vocab.length; i += CHUNK) {
      const batch = vocab.slice(i, i + CHUNK);
      const vocabRows = batch.map((v) => ({
        id: v.id,
        traditional: v.traditional,
        pinyin: v.pinyin,
        part_of_speech: v.partOfSpeech,
        tocfl_level: v.level,
        textbook_ref: `DS-${v.no}`,
        source_attribution: SOURCE_ATTRIBUTION,
        source_type: 'original',
        license_status: 'private_only',
        review_status: 'published',
        reviewed_by: REVIEWED_BY,
        reviewed_at: now,
      }));
      await sql`
        INSERT INTO public.vocabulary_items ${sql(vocabRows)}
        ON CONFLICT (id) DO NOTHING
      `;

      const glossRows = batch.flatMap((v) => {
        const rows = [
          {
            id: deterministicUuid('gloss-vi', v.id),
            vocabulary_id: v.id,
            locale: 'vi',
            meaning: v.translationVi,
            sino_vietnamese: v.sinoVietnamese,
            source_attribution: SOURCE_ATTRIBUTION,
            source_type: 'original',
            license_status: 'private_only',
            review_status: 'published',
            reviewed_by: REVIEWED_BY,
            reviewed_at: now,
          },
        ];
        if (v.translationEn) {
          rows.push({
            id: deterministicUuid('gloss-en', v.id),
            vocabulary_id: v.id,
            locale: 'en',
            meaning: v.translationEn,
            sino_vietnamese: null,
            source_attribution: SOURCE_ATTRIBUTION,
            source_type: 'original',
            license_status: 'private_only',
            review_status: 'published',
            reviewed_by: REVIEWED_BY,
            reviewed_at: now,
          });
        }
        return rows;
      });
      await sql`
        INSERT INTO public.vocabulary_glosses ${sql(glossRows)}
        ON CONFLICT (id) DO UPDATE SET
          meaning = EXCLUDED.meaning,
          updated_at = NOW()
      `;

      const colItemRows = batch.map((v, idx) => ({
        collection_id: colIdBySlug.get(`dataset-level-${v.level.slice(1)}`)!,
        item_type: 'vocabulary',
        item_id: v.id,
        sort_order: i + idx,
      }));
      await sql`
        INSERT INTO public.collection_items ${sql(colItemRows)}
        ON CONFLICT (collection_id, item_type, item_id) DO NOTHING
      `;
    }

    // 3. Batch insert vocabulary example sentences + EN & VI translations + links
    const allVocabSentences: {
      sentenceId: string;
      vocabId: string;
      targetWord: string;
      level: string;
      text: string;
      pinyin: string;
      translationEn: string;
      translationVi: string;
    }[] = [];
    for (const v of vocab) {
      for (const ex of v.examples) {
        allVocabSentences.push({
          sentenceId: ex.sentenceId,
          vocabId: v.id,
          targetWord: v.traditional,
          level: v.level,
          text: ex.text,
          pinyin: ex.pinyin,
          translationEn: ex.translationEn,
          translationVi: ex.translationVi,
        });
      }
    }

    for (let i = 0; i < allVocabSentences.length; i += CHUNK) {
      const batch = allVocabSentences.slice(i, i + CHUNK);
      await sql`
        INSERT INTO public.sentence_items ${sql(
          batch.map((s) => ({
            id: s.sentenceId,
            traditional: s.text,
            pinyin: s.pinyin,
            difficulty_level: s.level,
            topic: 'vocab-example',
            grammar_tags: [],
            source_attribution: SOURCE_ATTRIBUTION,
            source_type: 'original',
            license_status: 'private_only',
            review_status: 'published',
            reviewed_by: REVIEWED_BY,
            reviewed_at: now,
          }))
        )}
        ON CONFLICT (id) DO UPDATE SET
          pinyin = EXCLUDED.pinyin,
          updated_at = NOW()
      `;

      const translationRows = batch.flatMap((s) => {
        const rows = [
          {
            id: deterministicUuid('sent-tr-en', s.sentenceId),
            sentence_id: s.sentenceId,
            locale: 'en',
            translation: s.translationEn,
            source_attribution: SOURCE_ATTRIBUTION,
            source_type: 'original',
            license_status: 'private_only',
            review_status: 'published',
            reviewed_by: REVIEWED_BY,
            reviewed_at: now,
          },
        ];
        if (s.translationVi) {
          rows.push({
            id: deterministicUuid('sent-tr-vi', s.sentenceId),
            sentence_id: s.sentenceId,
            locale: 'vi',
            translation: s.translationVi,
            source_attribution: SOURCE_ATTRIBUTION,
            source_type: 'original',
            license_status: 'private_only',
            review_status: 'published',
            reviewed_by: REVIEWED_BY,
            reviewed_at: now,
          });
        }
        return rows;
      });
      await sql`
        INSERT INTO public.sentence_translations ${sql(translationRows)}
        ON CONFLICT (id) DO UPDATE SET
          translation = EXCLUDED.translation,
          updated_at = NOW()
      `;

      await sql`
        INSERT INTO public.sentence_vocabulary_links ${sql(
          batch.map((s) => ({
            sentence_id: s.sentenceId,
            vocabulary_id: s.vocabId,
            is_target: true,
          }))
        )}
        ON CONFLICT (sentence_id, vocabulary_id) DO NOTHING
      `;
    }

    // 4. Insert grammar.json example sentences + VI translations + collection link
    const grammarColId = colIdBySlug.get('dataset-grammar-patterns')!;
    const grammarRows = grammar.flatMap((g) =>
      g.examples.map((ex, ei) => ({
        id: ex.sentenceId,
        pattern: g.pattern,
        category: g.category,
        explanationVi: g.explanationVi,
        text: ex.text,
        pinyin: ex.pinyin,
        translationVi: ex.translationVi,
        sortOrder: ei,
      }))
    );

    if (grammarRows.length > 0) {
      await sql`
        INSERT INTO public.sentence_items ${sql(
          grammarRows.map((g) => ({
            id: g.id,
            traditional: g.text,
            pinyin: g.pinyin,
            difficulty_level: 'L2',
            topic: g.category,
            grammar_tags: [g.pattern],
            source_attribution: SOURCE_ATTRIBUTION,
            source_type: 'original',
            license_status: 'private_only',
            review_status: 'published',
            reviewed_by: REVIEWED_BY,
            reviewed_at: now,
          }))
        )}
        ON CONFLICT (id) DO UPDATE SET
          traditional = EXCLUDED.traditional,
          pinyin = EXCLUDED.pinyin,
          grammar_tags = EXCLUDED.grammar_tags,
          updated_at = NOW()
      `;

      await sql`
        INSERT INTO public.sentence_translations ${sql(
          grammarRows.map((g) => ({
            id: deterministicUuid('gram-tr-vi', g.id),
            sentence_id: g.id,
            locale: 'vi',
            translation: g.translationVi,
            source_attribution: SOURCE_ATTRIBUTION,
            source_type: 'original',
            license_status: 'private_only',
            review_status: 'published',
            reviewed_by: REVIEWED_BY,
            reviewed_at: now,
          }))
        )}
        ON CONFLICT (id) DO NOTHING
      `;

      await sql`
        INSERT INTO public.collection_items ${sql(
          grammarRows.map((g, idx) => ({
            collection_id: grammarColId,
            item_type: 'sentence',
            item_id: g.id,
            sort_order: idx,
          }))
        )}
        ON CONFLICT (collection_id, item_type, item_id) DO NOTHING
      `;
    }

    // 5. Report live DB row counts
    const [counts] = await sql`
      SELECT
        (SELECT COUNT(*)::int FROM public.collections WHERE source_attribution = ${SOURCE_ATTRIBUTION}) AS collections,
        (SELECT COUNT(*)::int FROM public.vocabulary_items WHERE source_attribution = ${SOURCE_ATTRIBUTION}) AS vocabulary,
        (SELECT COUNT(*)::int FROM public.vocabulary_glosses WHERE source_attribution = ${SOURCE_ATTRIBUTION}) AS vocab_glosses,
        (SELECT COUNT(*)::int FROM public.sentence_items WHERE source_attribution = ${SOURCE_ATTRIBUTION}) AS sentences,
        (SELECT COUNT(*)::int FROM public.sentence_translations WHERE source_attribution = ${SOURCE_ATTRIBUTION}) AS sentence_translations,
        (SELECT COUNT(*)::int FROM public.sentence_vocabulary_links) AS vocab_sentence_links
    `;
    console.log('LIVE_DB_COUNTS:', JSON.stringify(counts, null, 2));
  } finally {
    await sql.end();
  }
}

async function main() {
  const apply = process.argv.includes('--apply');
  const { vocab, grammar } = loadUserDataset();
  const vocabExCount = vocab.reduce((s, v) => s + v.examples.length, 0);
  const gramExCount = grammar.reduce((s, g) => s + g.examples.length, 0);

  console.log(
    JSON.stringify(
      {
        mode: apply ? 'APPLY' : 'DRY_RUN',
        vocabCount: vocab.length,
        vocabExampleCount: vocabExCount,
        grammarPatternCount: grammar.length,
        grammarExampleCount: gramExCount,
        levelBreakdown: {
          L1: vocab.filter((v) => v.level === 'L1').length,
          L2: vocab.filter((v) => v.level === 'L2').length,
          L3: vocab.filter((v) => v.level === 'L3').length,
          L4: vocab.filter((v) => v.level === 'L4').length,
        },
      },
      null,
      2
    )
  );

  if (apply) {
    await applyToDatabase(vocab, grammar);
  }
}

if (process.argv[1]?.endsWith('import-user-dataset.ts')) {
  void main();
}
