import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { verifyWebhookSignature } from "@/lib/services/payment-service";

export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = request.headers.get("x-razorpay-signature");

  if (!secret || !signature) {
    return NextResponse.json({ success: false, error: "Webhook not configured." }, { status: 400 });
  }

  const rawBody = await request.text();
  const isValid = verifyWebhookSignature(rawBody, signature, secret);

  if (!isValid) {
    return NextResponse.json({ success: false, error: "Invalid signature." }, { status: 400 });
  }

  let eventPayload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          status?: string;
        };
      };
      order?: {
        entity?: {
          id?: string;
          amount_paid?: number;
          currency?: string;
        };
      };
    };
  };

  try {
    eventPayload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ success: false, error: "Malformed JSON." }, { status: 400 });
  }

  if (eventPayload.event !== "payment.captured" && eventPayload.event !== "order.paid") {
    return NextResponse.json({ success: true, ignored: true });
  }

  const payment = eventPayload.payload?.payment?.entity;
  const razorpayOrderId = payment?.order_id || eventPayload.payload?.order?.entity?.id;
  const paymentId = payment?.id;
  const paidAmount = payment?.amount ?? eventPayload.payload?.order?.entity?.amount_paid;

  if (!razorpayOrderId || typeof paidAmount !== "number") {
    return NextResponse.json({ success: true, ignored: true });
  }

  const admin = createSupabaseAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select("id, payment_status, amount_paise, currency")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();

  if (error) {
    console.error("Webhook order lookup error:", error.message);
    return NextResponse.json({ success: false }, { status: 503 });
  }

  if (!order) {
    return NextResponse.json({ success: true, unmatched: true });
  }

  // Verify amount matches internal order
  if (Number(order.amount_paise) !== paidAmount) {
    console.error("Webhook amount mismatch for order:", order.id);
    return NextResponse.json({ success: false, error: "Amount mismatch." }, { status: 400 });
  }

  // Idempotent processing: if already paid, do not repeat
  const now = new Date().toISOString();
  if (order.payment_status !== "paid") {
    const { error: updateError } = await admin
      .from("orders")
      .update({
        status: "paid",
        payment_status: "paid",
        razorpay_payment_id: paymentId || null,
        paid_at: now,
        updated_at: now,
      })
      .eq("id", order.id)
      .eq("payment_status", "pending");

    if (updateError) {
      console.error("Webhook order update error:", updateError.message);
      return NextResponse.json({ success: false }, { status: 503 });
    }
  }

  // Record payment in payments ledger if paymentId is available
  if (paymentId) {
    const { error: payLogErr } = await admin
      .from("payments")
      .insert({
        order_id: order.id,
        provider: "razorpay",
        provider_order_id: razorpayOrderId,
        provider_payment_id: paymentId,
        amount_paise: paidAmount,
        currency: order.currency || "INR",
        status: "captured",
        verified_at: now,
      });
    if (payLogErr) {
      console.warn("Webhook payment log skipped (likely duplicate):", payLogErr.message);
    }
  }

  return NextResponse.json({ success: true, processed: true });
}
