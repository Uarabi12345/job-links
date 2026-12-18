import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// Safaricom expects this reply every time, even when we ignore the request
const ACK = { ResultCode: 0, ResultDesc: 'Accepted' };

export async function POST(req: NextRequest) {
  try {
    // Only accept requests that carry our secret token
    const token = req.nextUrl.searchParams.get('token');
    const secret = process.env.MPESA_CALLBACK_SECRET;
    if (!secret || token !== secret) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const result = body?.Body?.stkCallback;
    if (!result?.CheckoutRequestID) {
      return NextResponse.json(ACK);
    }

    const checkoutRequestID: string = result.CheckoutRequestID;
    const resultCode = Number(result.ResultCode);
    const resultDesc: string = result.ResultDesc;

    const admin = getSupabaseAdmin();

    const { data: transaction, error: fetchError } = await admin
      .from('pending_transactions')
      .select('*')
      .eq('checkout_request_id', checkoutRequestID)
      .single();

    if (fetchError || !transaction) {
      console.error('Callback: transaction not found', checkoutRequestID);
      return NextResponse.json(ACK);
    }

    // Duplicate callback: already handled, do nothing
    if (transaction.status !== 'pending') {
      return NextResponse.json(ACK);
    }

    if (resultCode !== 0) {
      await admin
        .from('pending_transactions')
        .update({ status: 'failed', result_code: resultCode, result_desc: resultDesc })
        .eq('checkout_request_id', checkoutRequestID)
        .eq('status', 'pending');
      return NextResponse.json(ACK);
    }

    // Check the amount Safaricom says was paid against what we expected
    const items: { Name: string; Value?: number | string }[] =
      result.CallbackMetadata?.Item ?? [];
    const paidItem = items.find((i) => i.Name === 'Amount');
    const paidAmount = Number(paidItem?.Value);

    if (!paidAmount || paidAmount < Number(transaction.amount)) {
      console.error('Callback: amount mismatch', checkoutRequestID, paidAmount, transaction.amount);
      await admin
        .from('pending_transactions')
        .update({ status: 'failed', result_code: resultCode, result_desc: 'Amount mismatch' })
        .eq('checkout_request_id', checkoutRequestID)
        .eq('status', 'pending');
      return NextResponse.json(ACK);
    }

    // Claim the row: only one callback can move it from pending to completed
    const { data: claimed, error: claimError } = await admin
      .from('pending_transactions')
      .update({ status: 'completed', result_code: resultCode, result_desc: resultDesc })
      .eq('checkout_request_id', checkoutRequestID)
      .eq('status', 'pending')
      .select();

    if (claimError || !claimed || claimed.length === 0) {
      return NextResponse.json(ACK);
    }

    const { error: purchaseError } = await admin.from('purchases').insert([{
      user_id: transaction.user_id,
      job_id: transaction.job_id,
      amount: transaction.amount,
      phone_number: transaction.phone_number,
      transaction_id: checkoutRequestID,
    }]);

    if (purchaseError) {
      // Paid but not unlocked: log loudly so it can be fixed by hand
      console.error('PAID BUT PURCHASE INSERT FAILED', checkoutRequestID, purchaseError);
    }

    return NextResponse.json(ACK);
  } catch (error) {
    console.error('Callback error:', error);
    return NextResponse.json(ACK);
  }
}