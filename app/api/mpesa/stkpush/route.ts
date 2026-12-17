import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { phoneNumber, amount, jobId, userId } = await req.json();

    if (!phoneNumber || !amount || !jobId || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Format phone number
    let formattedPhone = phoneNumber.replace(/\s/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1);
    } else if (formattedPhone.startsWith('+')) {
      formattedPhone = formattedPhone.substring(1);
    }

    const consumerKey = process.env.MPESA_CONSUMER_KEY;
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    const shortcode = process.env.MPESA_SHORTCODE;
    const passkey = process.env.MPESA_PASSKEY;
    const callbackUrl = process.env.MPESA_CALLBACK_URL;

    // Check if credentials exist
    if (!consumerKey || !consumerSecret || !shortcode || !passkey) {
      console.error('❌ Missing M-Pesa credentials:', {
        hasConsumerKey: !!consumerKey,
        hasConsumerSecret: !!consumerSecret,
        hasShortcode: !!shortcode,
        hasPasskey: !!passkey,
        hasCallbackUrl: !!callbackUrl
      });
      return NextResponse.json(
        { error: 'M-Pesa credentials not configured in .env.local' },
        { status: 500 }
      );
    }

    // Step 1: Get access token
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    
    // Production environment URL
    const tokenResponse = await fetch(
      'https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );

    // Check if token request succeeded
    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('❌ Token request failed:', {
        status: tokenResponse.status,
        statusText: tokenResponse.statusText,
        body: errorText
      });
      return NextResponse.json(
        { error: `Failed to get access token: ${tokenResponse.status} - ${errorText}` },
        { status: 500 }
      );
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      console.error('❌ No access token in response:', tokenData);
      return NextResponse.json(
        { error: 'No access token received from Safaricom' },
        { status: 500 }
      );
    }

    // Step 2: Generate timestamp and password
    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, '')
      .slice(0, -3);
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');

    // Step 3: Initiate STK Push
    // Production environment URL
    const stkResponse = await fetch(
      'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: 'CustomerBuyGoodsOnline', // Correct for Till Number
          Amount: Number(amount), // SAFE UPDATE: Ensures Safaricom receives a number, not a string
          PartyA: formattedPhone,
          PartyB: shortcode,
          PhoneNumber: formattedPhone,
          CallBackURL: callbackUrl || 'https://your-domain.com/api/mpesa/callback',
          AccountReference: `JobLink-${jobId}`,
          TransactionDesc: `Unlock job link`,
        }),
      }
    );

    // Check if STK request succeeded
    if (!stkResponse.ok) {
      const errorText = await stkResponse.text();
      console.error('❌ STK Push request failed:', {
        status: stkResponse.status,
        statusText: stkResponse.statusText,
        body: errorText
      });
      return NextResponse.json(
        { error: `STK Push failed: ${stkResponse.status} - ${errorText}` },
        { status: 500 }
      );
    }

    const stkData = await stkResponse.json();

    // Check if STK push was accepted
    if (stkData.ResponseCode !== '0') {
      console.error('❌ STK Push rejected:', stkData);
      return NextResponse.json(
        { error: `STK Push rejected: ${stkData.ResponseDescription || 'Unknown error'}` },
        { status: 400 }
      );
    }

    // Step 4: Save pending transaction
    const { error: dbError } = await supabase.from('pending_transactions').insert([{
      user_id: userId,
      job_id: jobId,
      phone_number: formattedPhone,
      amount: Number(amount),
      merchant_request_id: stkData.MerchantRequestID,
      checkout_request_id: stkData.CheckoutRequestID,
      status: 'pending'
    }]);

    if (dbError) {
      console.error('Database error:', dbError);
    }

    return NextResponse.json({
      success: true,
      checkoutRequestID: stkData.CheckoutRequestID,
      message: 'STK Push sent successfully'
    });

  } catch (error) {
    console.error('M-Pesa error:', error);
    return NextResponse.json(
      { error: `Failed to initiate payment: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  }
}