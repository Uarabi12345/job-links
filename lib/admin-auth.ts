import { createClient } from '@/lib/supabase-server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// Returns the logged-in admin, or null if not logged in / not an admin
export async function getAdmin() {
  const authClient = await createClient();
  const { data: { user } } = await authClient.auth.getUser();
  if (!user) return null;

  const admin = getSupabaseAdmin();
  const { data } = await admin
    .from('admins')
    .select('is_main')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!data) return null;
  return { user, isMain: Boolean(data.is_main) };
}