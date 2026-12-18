import { NextRequest, NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// List all jobs (including the hidden link) for admins only
export async function GET() {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('jobs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ jobs: data });
}

// Add a new job
export async function POST(req: NextRequest) {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const { title, description, expected_earnings, price, actual_link } = body;

  if (!title || !description || !actual_link || !Number(price)) {
    return NextResponse.json({ error: 'Missing or invalid fields' }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  const { error } = await db.from('jobs').insert([{
    title,
    description,
    expected_earnings: parseInt(expected_earnings),
    price: parseInt(price),
    actual_link,
    status: 'available',
  }]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}