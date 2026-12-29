import { NextResponse } from 'next/server';
import { getAppContentMode } from '@/modules/content/schemas';
import { isDatabaseConfigured } from '@/db';
import { isSupabaseConfigured } from '@/modules/auth/provider';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    app: 'hanshroom',
    contentMode: getAppContentMode(),
    databaseConfigured: isDatabaseConfigured(),
    authConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
