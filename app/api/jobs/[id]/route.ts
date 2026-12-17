import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const jobId = params.id;
    const supabase = createClient();
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // SECURITY FIX: Verify this specific user actually paid for this specific job
    const { data: validPurchase } = await supabase
      .from('purchases')
      .select('job_id')
      .eq('job_id', jobId)
      .eq('user_id', user.id)
      .single();

    if (!validPurchase) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 403 });
    }

    const { data: job } = await supabase
      .from('jobs')
      .select('actual_link')
      .eq('id', jobId)
      .single();

    return NextResponse.json({ link: job?.actual_link });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch link' }, { status: 500 });
  }
}