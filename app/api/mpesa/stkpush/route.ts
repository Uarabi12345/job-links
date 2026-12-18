import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber, jobId } = await req.json();

    if (!phoneNumber || !jobId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Who is paying comes from the login session, never from the browser body
    const authClient = await createClient();
    const { data: { user } } = await authClient.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
    }

    const admin = getSupabaseAdmin();

    // Real price comes from the database
    const { data: job, error: jobError } = await admin
      .from('jobs')
      .select('price')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const amount = Math.round(Number(job.price));
    if (!amount || amount < 1) {
      return NextResponse.json({ error: 'Invalid job price' }, { status: 400 });
    }

    // Phone to 2547XXXXXXXX
    let phone = String(phoneNumber).replace(/[\s+-]/g, '');
    if (phone.startsWith('0')) phone = '254' + phone.substring(1);
    if (!/^254[17]\d{8}$/.test(phone)) {
      return NextResponse.json({ error: 'Enter a valid Safaricom number like 0712345678' }, { status: 400 });
    }

    const consumerKey = process.env.MPESA_CONSUMER_KEY;
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    const shortcode = process.env.MPESA_SHORTCODE;
    const tillNumber = process.env.MPESA_TILL_NUMBER || shortcode;
    const passkey = process.env.MPESA_PASSKEY;
    const callbackUrl = process.env.MPESA_CALLBACK_URL;

    if (!consumerKey || !consumerSecret || !shortcode || !passkey || !callbackUrl) {
      return NextResponse.json({ error: 'M-Pesa credentials not configured' }, { status: 500 });
    }

    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    const tokenResponse = await fetch('https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
      headers: { Authorization: `Basic ${auth}` },
    });

    if (!tokenResponse.ok) {
      console.error('M-Pesa token failed:', tokenResponse.status);
      return NextResponse.json({ error: 'Could not reach M-Pesa. Try again.' }, { status: 502 });
    }

    const tokenData = await tokenResponse.json();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');

    const stkResponse = await fetch('https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenData.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerBuyGoodsOnline',
        Amount: amount,
        PartyA: phone,
        PartyB: tillNumber,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: 'JobLinks',
        TransactionDesc: 'Unlock job',
      }),
    });

    const stkData = await stkResponse.json();

    if (stkData.ResponseCode !== '0') {
      console.error('STK rejected:', JSON.stringify(stkData));
      return NextResponse.json({ error: stkData.errorMessage || stkData.ResponseDescription || 'STK Push rejected' }, { status: 400 });
    }

    const { error: insertError } = await admin.from('pending_transactions').insert([{
      user_id: user.id,
      job_id: jobId,
      phone_number: phone,
      amount,
      merchant_request_id: stkData.MerchantRequestID,
      checkout_request_id: stkData.CheckoutRequestID,
      status: 'pending',
    }]);

    if (insertError) {
      console.error('Pending insert failed:', insertError);
      return NextResponse.json({ error: 'Could not record payment. Do not pay, contact support.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, checkoutRequestID: stkData.CheckoutRequestID });
  } catch (error) {
    console.error('M-Pesa error:', error);
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 });
  }
}