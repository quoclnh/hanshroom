import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
}

export interface AuthProvider {
  getCurrentUser(): Promise<AuthenticatedUser | null>;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return Boolean(
    url &&
      publishableKey &&
      !url.includes('YOUR_PROJECT_REF') &&
      !publishableKey.includes('sb_publishable_YOUR_PUBLISHABLE_KEY')
  );
}

/**
 * Supabase implementation of the vendor-isolated AuthProvider interface.
 * Domain modules depend on AuthenticatedUser / AuthProvider, not Supabase SDK types.
 */
export class SupabaseAuthProvider implements AuthProvider {
  async getCurrentUser(): Promise<AuthenticatedUser | null> {
    if (!isSupabaseConfigured()) {
      return null;
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(
            cookiesToSet: {
              name: string;
              value: string;
              options?: Record<string, unknown>;
            }[]
          ) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // Ignored inside read-only Server Components; handled by middleware/route handlers
            }
          },
        },
      }
    );

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    return {
      id: data.user.id,
      email: data.user.email ?? null,
    };
  }
}

let activeProvider: AuthProvider = new SupabaseAuthProvider();

export function setAuthProviderForTesting(provider: AuthProvider): void {
  activeProvider = provider;
}

export function resetAuthProvider(): void {
  activeProvider = new SupabaseAuthProvider();
}

/**
 * Always derives user_id from the verified server session token (INV-8).
 * Never trusts a client-supplied user_id.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  return activeProvider.getCurrentUser();
}
