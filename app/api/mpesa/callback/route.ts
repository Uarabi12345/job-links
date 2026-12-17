import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const callbackData = await req.json();
    
    const result = callbackData.Body.stkCallback;
    const checkoutRequestID = result.CheckoutRequestID;
    const resultCode = result.ResultCode;
    const resultDesc = result.ResultDesc;

    // Find the pending transaction
    const { data: transaction, error: fetchError } = await supabase
      .from('pending_transactions')
      .select('*')
      .eq('checkout_request_id', checkoutRequestID)
      .single();

    if (fetchError || !transaction) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    // Update transaction status
    if (resultCode === 0) {
      // Payment successful
      await supabase
        .from('pending_transactions')
        .update({ 
          status: 'completed',
          result_code: resultCode,
          result_desc: resultDesc
        })
        .eq('checkout_request_id', checkoutRequestID);

      // Create the actual purchase record
      await supabase.from('purchases').insert([{
        user_id: transaction.user_id,
        job_id: transaction.job_id,
        amount: transaction.amount,
        phone_number: transaction.phone_number,
        transaction_id: checkoutRequestID
      }]);

      // Mark job as taken (optional - you can remove this if jobs stay available)
      // await supabase
      //   .from('jobs')
      //   .update({ status: 'taken' })
      //   .eq('id', transaction.job_id);

    } else {
      // Payment failed
      await supabase
        .from('pending_transactions')
        .update({ 
          status: 'failed',
          result_code: resultCode,
          result_desc: resultDesc
        })
        .eq('checkout_request_id', checkoutRequestID);
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Callback error:', error);
    return NextResponse.json(
      { error: 'Callback processing failed' },
      { status: 500 }
    );
  }
}