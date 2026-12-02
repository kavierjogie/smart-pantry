import { createClient } from '@/lib/supabase/client'
import { isDemoMode, DEMO_USER } from '@/lib/demo'

// Single entry point for "who is signed in" on the client: demo sessions never touch Supabase.
// getSession() reads the locally stored session (no network round trip). That's safe here: proxy.ts
// already verified the user for this page, and every query is authorised by RLS against the JWT.
export async function getCurrentUser(): Promise<{ id: string; email?: string } | null> {
  if (isDemoMode()) return DEMO_USER
  const { data: { session } } = await createClient().auth.getSession()
  return session?.user ?? null
}
