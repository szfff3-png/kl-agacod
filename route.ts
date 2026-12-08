import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin-auth';
import { supabaseAdmin } from '@/lib/supabase';
export async function GET() {
  if (!await isAdmin()) return NextResponse.json({ error: '未授权' }, { status: 401 });
  const { data, error } = await supabaseAdmin().from('orders')
    .select('*, customers(full_name, phone), order_items(product_name, quantity), payments(amount, payment_method, payment_status)')
    .order('created_at', { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: data });
}
