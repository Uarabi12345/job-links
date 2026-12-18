import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: jobId } = await params;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Purchase check still uses the logged-in user's own permissions
    const { data: validPurchase } = await supabase
      .from('purchases')
      .select('job_id')
      .eq('job_id', jobId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!validPurchase) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 403 });
    }

    // The hidden link is read with the server-only admin client
    const admin = getSupabaseAdmin();
    const { data: job } = await admin
      .from('jobs')
      .select('actual_link')
      .eq('id', jobId)
      .single();

    return NextResponse.json({ link: job?.actual_link });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch link' }, { status: 500 });
  }
}