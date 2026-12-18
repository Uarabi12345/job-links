import { NextRequest, NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

const BUCKET = 'testimonial-photos';
const MAX_SIZE = 2 * 1024 * 1024;
const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// List all testimonials (admins only)
export async function GET() {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getSupabaseAdmin();
  const { data, error } = await db
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ testimonials: data });
}

// Add a testimonial, with an optional photo
export async function POST(req: NextRequest) {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const form = await req.formData();
  const name = String(form.get('name') || '').trim();
  const town = String(form.get('town') || '').trim();
  const comment = String(form.get('comment') || '').trim();

  if (!name || !town || !comment) {
    return NextResponse.json({ error: 'Name, town and comment are required' }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  let photoUrl: string | null = null;
  let photoPath: string | null = null;

  const photo = form.get('photo');
  if (photo instanceof File && photo.size > 0) {
    const ext = TYPES[photo.type];
    if (!ext) {
      return NextResponse.json({ error: 'Photo must be JPG, PNG or WebP' }, { status: 400 });
    }
    if (photo.size > MAX_SIZE) {
      return NextResponse.json({ error: 'Photo must be 2 MB or smaller' }, { status: 400 });
    }

    photoPath = crypto.randomUUID() + '.' + ext;
    const buffer = Buffer.from(await photo.arrayBuffer());
    const { error: uploadError } = await db.storage
      .from(BUCKET)
      .upload(photoPath, buffer, { contentType: photo.type });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }
    photoUrl = db.storage.from(BUCKET).getPublicUrl(photoPath).data.publicUrl;
  }

  const { error } = await db.from('testimonials').insert([{
    name,
    town,
    comment,
    photo_url: photoUrl,
    active: true,
  }]);

  if (error) {
    // Do not leave an orphan photo behind
    if (photoPath) {
      await db.storage.from(BUCKET).remove([photoPath]);
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}