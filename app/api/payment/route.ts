import { NextResponse } from 'next/server';

const PAYMENT_API_URL = 'https://pay.codnloc.com/api.php';
const WEBSITE = process.env.PAYMENT_WEBSITE;
const SECRET = process.env.PAYMENT_SECRET;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      order_id,
      invoice,
      amount,
      currency,
      order_user_login,
      order_user_email,
      order_billing_phone,
      order_first_name,
      order_last_name,
    } = body;

    // Validate required parameters
    if (!order_id || !invoice || !amount || !currency || !order_user_email || !order_billing_phone) {
      return NextResponse.json(
        { success: false, message: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Prepare form data
    const formData = new URLSearchParams();
    formData.append('website', WEBSITE!);
    formData.append('secret', SECRET!);
    formData.append('order_id', order_id.toString());
    formData.append('invoice', invoice);
    formData.append('amount', amount.toString());
    formData.append('currency', currency);
    formData.append('order_user_email', order_user_email);
    formData.append('order_billing_phone', order_billing_phone);

    if (order_user_login) formData.append('order_user_login', order_user_login);
    if (order_first_name) formData.append('order_first_name', order_first_name);
    if (order_last_name) formData.append('order_last_name', order_last_name);

    // Make request to payment API
    const response = await fetch(PAYMENT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    const responseText = await response.text();
    let result;

    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse payment API response:', responseText);
      return NextResponse.json(
        { success: false, message: 'Invalid response from payment provider' },
        { status: 500 }
      );
    }

    if (!response.ok) {
      console.error('Payment API error:', response.status, result);
      return NextResponse.json(
        { success: false, message: result.message || 'Payment API error' },
        { status: response.status }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
