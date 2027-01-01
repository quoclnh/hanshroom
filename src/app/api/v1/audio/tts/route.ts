import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  isAzureSpeechConfigured,
  synthesizeWithAzureSpeech,
} from '@/modules/audio/azure-tts';

const querySchema = z.object({
  text: z.string().trim().min(1).max(200),
  rate: z.coerce.number().min(0.5).max(1.5).optional().default(1),
});

// Small bounded in-memory LRU cache to avoid re-synthesizing hot words
const MAX_CACHE_ENTRIES = 200;
const audioCache = new Map<string, Uint8Array>();

function getCached(key: string): Uint8Array | undefined {
  const hit = audioCache.get(key);
  if (!hit) return undefined;
  audioCache.delete(key);
  audioCache.set(key, hit);
  return hit;
}

function setCached(key: string, bytes: Uint8Array) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = audioCache.keys().next().value;
    if (oldest !== undefined) audioCache.delete(oldest);
  }
  audioCache.set(key, bytes);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    text: url.searchParams.get('text') ?? '',
    rate: url.searchParams.get('rate') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid TTS query. Provide text (1–200 chars).' },
      { status: 400 }
    );
  }

  if (!isAzureSpeechConfigured()) {
    return NextResponse.json(
      { error: 'Azure Speech not configured' },
      { status: 503 }
    );
  }

  const { text, rate } = parsed.data;
  const cacheKey = `${rate.toFixed(2)}:${text}`;
  const cached = getCached(cacheKey);
  if (cached) {
    return new NextResponse(Buffer.from(cached), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=604800, immutable',
        'X-Audio-Cache': 'HIT',
      },
    });
  }

  try {
    const audio = await synthesizeWithAzureSpeech(text, rate);
    setCached(cacheKey, audio);
    return new NextResponse(Buffer.from(audio), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=604800, immutable',
        'X-Audio-Cache': 'MISS',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Audio synthesis unavailable' },
      { status: 502 }
    );
  }
}
