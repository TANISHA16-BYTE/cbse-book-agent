import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { processVerifiedPayment } from "@/lib/services/payment-service";
import { sendOrderEmail } from "@/lib/order-email";
import { apiError } from "@/lib/api-response";

const schema = z.object({
  orderId: z.string().uuid(),
  razorpay_order_id: z.string().min(5).max(100),
  razorpay_payment_id: z.string().min(5).max(100),
  razorpay_signature: z.string().min(20).max(256),
});

export async function POST(request: NextRequest) {
  const session = await createSupabaseServerClient();
  const { data: auth, error: authError } = await session.auth.getUser();
  if (authError || !auth.user) {
    return apiError("Sign in again to verify payment.", 401);
  }

  const rawJson = await request.json().catch(() => null);
  const parsed = schema.safeParse(rawJson);
  if (!parsed.success) {
    return apiError("Payment verification details are incomplete or invalid.");
  }

  const admin = createSupabaseAdminClient();

  // Verify signature, query gateway, record in payments ledger, and transition order to paid
  const result = await processVerifiedPayment({
    orderId: parsed.data.orderId,
    razorpayOrderId: parsed.data.razorpay_order_id,
    razorpayPaymentId: parsed.data.razorpay_payment_id,
    razorpaySignature: parsed.data.razorpay_signature,
  }, admin);
  if (!result.success) {
    return apiError(result.error, result.statusCode);
  }

  // If live and configured, trigger order confirmation email asynchronously
  if (auth.user.email && process.env.RAZORPAY_TEST_MODE !== "true") {
    try {
      const { data: order } = await admin
        .from("orders")
        .select("amount_paise")
        .eq("id", result.orderId)
        .single();
      if (order) {
        const sent = await sendOrderEmail(auth.user.email, result.orderId, Number(order.amount_paise));
        if (sent) {
          await admin
            .from("orders")
            .update({ confirmation_email_sent_at: new Date().toISOString() })
            .eq("id", result.orderId);
        }
      }
    } catch (emailErr) {
      console.warn("Transactional email delivery skipped:", emailErr);
    }
  }

  return NextResponse.json({
    success: true,
    orderId: result.orderId,
    alreadyVerified: result.alreadyVerified ?? false,
  });
}
