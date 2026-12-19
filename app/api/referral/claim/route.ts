import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MESSAGES: Record<string, string> = {
  not_enough: 'You need 20 friends who joined with your link and made their first unlock.',
  too_soon: 'You already claimed a free unlock in the last 30 days.',
  already_unlocked: 'You have already unlocked this job.',
  job_unavailable: 'This job is no longer available.',
};

// Claims one free job unlock for a user who has 20 counted friends
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const jobId = typeof body?.jobId === 'string' ? body.jobId : '';
    if (!UUID.test(jobId)) {
      return NextResponse.json({ error: 'Invalid job' }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    const { data: result, error } = await admin.rpc('claim_referral_reward', {
      p_user: user.id,
      p_job: jobId,
    });

    if (error) {
      console.error('Referral claim error:', error);
      return NextResponse.json({ error: 'Could not claim the reward' }, { status: 500 });
    }

    if (result === 'ok') {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: MESSAGES[String(result)] || 'Could not claim the reward' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Could not claim the reward' }, { status: 500 });
  }
}