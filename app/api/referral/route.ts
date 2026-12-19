import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

const NEEDED = 20;
const COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function makeCode() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

// Returns the logged-in user's referral code and how many friends have counted so far
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = getSupabaseAdmin();

    const { data: existing } = await admin
      .from('referral_codes')
      .select('code')
      .eq('user_id', user.id)
      .maybeSingle();

    let code: string | undefined = existing?.code;

    if (!code) {
      for (let attempt = 0; attempt < 5 && !code; attempt++) {
        const candidate = makeCode();
        const { error } = await admin
          .from('referral_codes')
          .insert([{ user_id: user.id, code: candidate }]);

        if (!error) {
          code = candidate;
        } else {
          // Another request may have created the code at the same moment
          const { data: again } = await admin
            .from('referral_codes')
            .select('code')
            .eq('user_id', user.id)
            .maybeSingle();
          if (again?.code) code = again.code;
        }
      }
    }

    if (!code) {
      return NextResponse.json({ error: 'Could not create referral code' }, { status: 500 });
    }

    const { data: progress } = await admin.rpc('referral_progress', { p_user: user.id });

    const since = new Date(Date.now() - COOLDOWN_MS).toISOString();
    const { data: recent } = await admin
      .from('referral_rewards')
      .select('created_at')
      .eq('user_id', user.id)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(1);

    const nextClaimAt =
      recent && recent.length > 0
        ? new Date(new Date(recent[0].created_at).getTime() + COOLDOWN_MS).toISOString()
        : null;

    return NextResponse.json({
      code,
      progress: Number(progress) || 0,
      needed: NEEDED,
      nextClaimAt,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load referral info' }, { status: 500 });
  }
}