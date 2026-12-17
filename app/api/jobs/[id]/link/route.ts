import { NextRequest, NextResponse } from 'next/server'; 
import { createClient } from '@/lib/supabase-server'; 
 
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) { 
  try { 
    const { id: jobId } = await params; 
    const supabase = await createClient(); 
 
    const { data: { user } } = await supabase.auth.getUser(); 
    if (!user) { 
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); 
    } 
 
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
