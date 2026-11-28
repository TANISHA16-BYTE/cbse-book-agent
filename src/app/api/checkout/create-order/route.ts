import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { validateAndCalculateCart } from "@/lib/services/cart-service";
import { createPendingOrder } from "@/lib/services/order-service";
import { apiError } from "@/lib/api-response";

const schema = z.object({
  items: z.array(z.object({
    bookId: z.string().uuid(),
    quantity: z.number().int().min(1).max(10),
  })).min(1).max(20),
  couponCode: z.string().trim().max(30).optional(),
});

export async function POST(request: NextRequest) {
  const session = await createSupabaseServerClient();
  const { data: auth, error: authError } = await session.auth.getUser();
  if (authError || !auth.user) {
    return apiError("Please sign in before starting checkout.", 401);
  }

  const rawJson = await request.json().catch(() => null);
  const parsed = schema.safeParse(rawJson);
  if (!parsed.success) {
    return apiError("Cart items or quantities are invalid.");
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const testMode = process.env.RAZORPAY_TEST_MODE === "true";

  if (!keyId || !keySecret) {
    return apiError("Payment gateway credentials are not configured on the server.", 503);
  }
  if (testMode && !keyId.startsWith("rzp_test_")) {
    return apiError("Test mode requires a Razorpay test key (rzp_test_*).", 503);
  }

  const admin = createSupabaseAdminClient();

  // Validate cart and compute pricing strictly on the server
  const calcResult = await validateAndCalculateCart(parsed.data.items, admin, parsed.data.couponCode);
  if (!calcResult.success) {
    return apiError(calcResult.error, 400);
  }

  const calculation = calcResult.data;

  // Mode safety checks
  if (testMode && calculation.items.some((item) => !item.isDemo)) {
    return apiError("Razorpay Test Mode accepts only Book Agent demo products for testing.", 409);
  }
  if (!testMode && calculation.items.some((item) => item.isDemo || !item.filePath)) {
    return apiError("Demo products cannot accept live payments. Please upload and publish genuine PDFs.", 409);
  }

  // Create pending order with relational items
  const orderResult = await createPendingOrder(auth.user.id, calculation, admin);
  if (!orderResult.success) {
    return apiError(orderResult.error, 503);
  }

  const orderData = orderResult.data;

  try {
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const paymentOrder = await razorpay.orders.create({
      amount: orderData.amountPaise,
      currency: "INR",
      receipt: orderData.orderId,
      notes: {
        book_agent_order_id: orderData.orderId,
        order_number: orderData.orderNumber,
        customer_user_id: auth.user.id,
        test_mode: testMode ? "true" : "false",
      },
    });

    await admin
      .from("orders")
      .update({ razorpay_order_id: paymentOrder.id })
      .eq("id", orderData.orderId);

    return NextResponse.json({
      success: true,
      orderId: orderData.orderId,
      orderNumber: orderData.orderNumber,
      razorpayOrderId: paymentOrder.id,
      amount: orderData.amountPaise,
      subtotal: orderData.subtotalPaise,
      discount: orderData.discountPaise,
      currency: "INR",
      keyId,
      testMode,
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    await admin
      .from("orders")
      .update({ status: "payment_setup_failed", payment_status: "failed" })
      .eq("id", orderData.orderId);
    return apiError("Payment session could not be created. Please try again.", 503);
  }
}
