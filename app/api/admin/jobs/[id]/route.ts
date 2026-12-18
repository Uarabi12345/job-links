import { NextRequest, NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// Edit a job
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { title, description, expected_earnings, price, actual_link } = body;

  const db = getSupabaseAdmin();
  const { error } = await db.from('jobs').update({
    title,
    description,
    expected_earnings: parseInt(expected_earnings),
    price: parseInt(price),
    actual_link,
  }).eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}

// Delete a job
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const db = getSupabaseAdmin();
  const { error } = await db.from('jobs').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}