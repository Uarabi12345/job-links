import { NextRequest, NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

const BUCKET = 'testimonial-photos';

// Edit text, or hide / show a testimonial
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const updates: Record<string, unknown> = {};

  if (typeof body.name === 'string' && body.name.trim()) updates.name = body.name.trim();
  if (typeof body.town === 'string' && body.town.trim()) updates.town = body.town.trim();
  if (typeof body.comment === 'string' && body.comment.trim()) updates.comment = body.comment.trim();
  if (typeof body.active === 'boolean') updates.active = body.active;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  const { error } = await db.from('testimonials').update(updates).eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}

// Delete a testimonial and its photo
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const db = getSupabaseAdmin();

  const { data: row } = await db
    .from('testimonials')
    .select('photo_url')
    .eq('id', id)
    .maybeSingle();

  const { error } = await db.from('testimonials').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (row?.photo_url) {
    const fileName = row.photo_url.split('/').pop();
    if (fileName) {
      await db.storage.from(BUCKET).remove([fileName]);
    }
  }
  return NextResponse.json({ success: true });
}