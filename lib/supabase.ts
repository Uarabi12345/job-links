import { createClient } from '@supabase/supabase-js';

// This universal client works safely in both Client Components and API Routes
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);