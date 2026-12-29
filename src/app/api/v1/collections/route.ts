import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/modules/auth/provider';
import { getDb, isDatabaseConfigured } from '@/db';
import { collections } from '@/db/schema';
import {
  buildCollectionVisibilityFilter,
  getFilteredSyntheticCatalog,
} from '@/modules/content/queries';
import { getAppContentMode } from '@/modules/content/schemas';
import { asc } from 'drizzle-orm';

/**
 * Read-only published collection endpoint enforcing INV-1 & INV-4.
 */
export async function GET() {
  const contentMode = getAppContentMode();
  if (contentMode === 'private') {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  if (!isDatabaseConfigured()) {
    const catalog = getFilteredSyntheticCatalog(contentMode);
    return NextResponse.json({
      contentMode,
      source: 'synthetic-preview',
      collections: catalog.collections,
    });
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(collections)
    .where(buildCollectionVisibilityFilter(contentMode))
    .orderBy(asc(collections.sortOrder));

  return NextResponse.json({
    contentMode,
    source: 'database',
    collections: rows,
  });
}
