import { NextResponse } from 'next/server';
import { z } from 'zod';

const localeBodySchema = z.object({
  locale: z.enum(['en', 'vi']),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = localeBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid locale. Supported values: en, vi.' },
      { status: 400 }
    );
  }

  const response = NextResponse.json({ locale: parsed.data.locale });
  response.cookies.set('hanshroom_locale', parsed.data.locale, {
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
