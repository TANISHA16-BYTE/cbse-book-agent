import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { SupabaseClient } from "@supabase/supabase-js";

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  if (!orderId || !paymentId || !signature || !secret) return false;
  try {
    const expected = createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    const expectedBytes = Buffer.from(expected);
    const signatureBytes = Buffer.from(signature);
    if (expectedBytes.length !== signatureBytes.length) return false;
    return timingSafeEqual(expectedBytes, signatureBytes);
  } catch {
    return false;
  }
}

export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string
): boolean {
  if (!rawBody || !signature || !webhookSecret) return false;
  try {
    const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    const expectedBytes = Buffer.from(expected);
    const signatureBytes = Buffer.from(signature);
    if (expectedBytes.length !== signatureBytes.length) return false;
    return timingSafeEqual(expectedBytes, signatureBytes);
  } catch {
    return false;
  }
}

export type ConfirmPaymentParams = {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

export async function processVerifiedPayment(
  params: ConfirmPaymentParams,
  supabase: SupabaseClient
): Promise<{ success: true; alreadyVerified?: boolean; orderId: string } | { success: false; error: string; statusCode: number }> {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!secret || !keyId) {
    return { success: false, error: "Payment configuration missing on server.", statusCode: 503 };
  }

  // 1. Fetch internal order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, user_id, payment_status, amount_paise, currency, razorpay_order_id")
    .eq("id", params.orderId)
    .single();

  if (orderError || !order) {
    return { success: false, error: "Order not found.", statusCode: 404 };
  }

  if (order.payment_status === "paid") {
    return { success: true, alreadyVerified: true, orderId: order.id };
  }

  if (order.razorpay_order_id && order.razorpay_order_id !== params.razorpayOrderId) {
    return { success: false, error: "Payment order mismatch.", statusCode: 400 };
  }

  // 2. Cryptographic signature check
  const isSignatureValid = verifyRazorpaySignature(
    params.razorpayOrderId,
    params.razorpayPaymentId,
    params.razorpaySignature,
    secret
  );

  if (!isSignatureValid) {
    return { success: false, error: "Payment signature verification failed.", statusCode: 400 };
  }

  // 3. Confirm payment with Razorpay Gateway
  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret });
    let payment = await razorpay.payments.fetch(params.razorpayPaymentId);

    if (
      (payment.order_id && payment.order_id !== order.razorpay_order_id) ||
      Number(payment.amount) !== Number(order.amount_paise) ||
      payment.currency !== order.currency
    ) {
      return { success: false, error: "Payment details do not match internal order.", statusCode: 400 };
    }

    if (payment.status === "authorized") {
      payment = await razorpay.payments.capture(
        params.razorpayPaymentId,
        Number(order.amount_paise),
        order.currency
      );
    }

    if (payment.status !== "captured") {
      return { success: false, error: "Payment is not yet captured. Please check status in My Account.", statusCode: 409 };
    }
  } catch (err) {
    console.error("Razorpay payment fetch error:", err);
    return { success: false, error: "Could not confirm status with payment provider.", statusCode: 503 };
  }

  // 4. Update order to paid
  const now = new Date().toISOString();
  const { error: updateError } = await supabase
    .from("orders")
    .update({
      status: "paid",
      payment_status: "paid",
      razorpay_payment_id: params.razorpayPaymentId,
      paid_at: now,
      updated_at: now,
    })
    .eq("id", order.id)
    .eq("payment_status", "pending")
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("Order status update failed:", updateError.message);
    return { success: false, error: "Payment confirmed, but order update failed. Please contact support.", statusCode: 503 };
  }

  // 5. Record transaction in payments table
  const { error: paymentRecordError } = await supabase
    .from("payments")
    .insert({
      order_id: order.id,
      provider: "razorpay",
      provider_order_id: params.razorpayOrderId,
      provider_payment_id: params.razorpayPaymentId,
      amount_paise: Number(order.amount_paise),
      currency: order.currency,
      status: "captured",
      verified_at: now,
    });

  if (paymentRecordError) {
    console.warn("Could not insert payment record:", paymentRecordError.message);
  }

  return { success: true, orderId: order.id };
}
