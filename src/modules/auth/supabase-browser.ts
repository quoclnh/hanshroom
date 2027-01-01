import { createBrowserClient } from '@supabase/ssr';

/**
 * Creates a browser-side Supabase client using the latest publishable key.
 * Throws explicitly if required public environment variables are missing or
 * left at placeholder values.
 */
export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (
    !url ||
    !publishableKey ||
    url.includes('YOUR_PROJECT_REF') ||
    publishableKey.includes('sb_publishable_YOUR_PUBLISHABLE_KEY')
  ) {
    throw new Error(
      'Supabase browser client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.'
    );
  }

  return createBrowserClient(url, publishableKey);
}
