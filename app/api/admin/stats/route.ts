import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export async function GET() {
  const adminUser = await getAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getSupabaseAdmin();

  const { data: purchases } = await db.from('purchases').select('amount, created_at');
  const { count: totalUsers } = await db.from('profiles').select('*', { count: 'exact', head: true });

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

  let total = 0, todayR = 0, weekR = 0, monthR = 0, yearR = 0;
  (purchases ?? []).forEach((p: any) => {
    const amt = Number(p.amount) || 0;
    const d = new Date(p.created_at);
    total += amt;
    if (d >= today) todayR += amt;
    if (d >= weekAgo) weekR += amt;
    if (d >= monthAgo) monthR += amt;
    if (d >= yearAgo) yearR += amt;
  });

  return NextResponse.json({
    totalRevenue: total,
    todayRevenue: todayR,
    weekRevenue: weekR,
    monthRevenue: monthR,
    yearRevenue: yearR,
    totalUsers: totalUsers ?? 0,
  });
}