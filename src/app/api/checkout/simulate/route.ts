import { db } from "@/lib/db";
import { notifyTelly } from "@/lib/services/telly-service";
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { validateAndCalculateCart } from "@/lib/services/cart-service";
import { createPendingOrder } from "@/lib/services/order-service";
import { apiError } from "@/lib/api-response";

const SLUG_TO_ID: Record<string, string> = {
  pyq: "e0100000-0000-0000-0000-000000000001",
  repeated: "e0100000-0000-0000-0000-000000000002",
  important: "e0100000-0000-0000-0000-000000000003",
  guide: "e0100000-0000-0000-0000-000000000004",
};

const rawItemSchema = z.object({
  bookId: z.string().optional(),
  id: z.string().optional(),
  slug: z.string().optional(),
  quantity: z.coerce.number().int().min(1).max(99).optional().default(1),
});

const schema = z.object({
  items: z.array(rawItemSchema).optional(),
  couponCode: z.string().trim().max(30).optional(),
});

export async function POST(request: NextRequest) {
  const rawJson = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(rawJson);

  let rawItems = parsed.success && parsed.data.items && parsed.data.items.length > 0
    ? parsed.data.items
    : [];

  // Default fallback if items was empty
  if (rawItems.length === 0) {
    rawItems = [
      { bookId: "e0100000-0000-0000-0000-000000000001", quantity: 1 },
      { bookId: "e0100000-0000-0000-0000-000000000002", quantity: 1 },
      { bookId: "e0100000-0000-0000-0000-000000000003", quantity: 1 },
      { bookId: "e0100000-0000-0000-0000-000000000004", quantity: 1 },
    ];
  }

  // Normalize each item to a valid bookId and quantity
  const normalizedItems: Array<{ bookId: string; quantity: number }> = [];
  const seenIds = new Set<string>();

  for (const item of rawItems) {
    const rawKey = (item.bookId || item.id || item.slug || "").trim();
    const resolvedId = SLUG_TO_ID[rawKey] || rawKey || "e0100000-0000-0000-0000-000000000001";
    
    if (!seenIds.has(resolvedId)) {
      seenIds.add(resolvedId);
      normalizedItems.push({
        bookId: resolvedId,
        quantity: Math.min(10, Math.max(1, Number(item.quantity) || 1)),
      });
    }
  }

  const session = await createSupabaseServerClient();
  const { data: auth } = await session.auth.getUser();

  const admin = createSupabaseAdminClient();
  const couponCode = parsed.success ? parsed.data.couponCode : undefined;
  const calcResult = await validateAndCalculateCart(normalizedItems, admin, couponCode);

  if (!calcResult.success) {
    return apiError(calcResult.error, 400);
  }

  const calculation = calcResult.data;
  const simOrderId = `sim_order_${randomBytes(8).toString("hex")}`;
  const simPaymentId = `sim_pay_${randomBytes(8).toString("hex")}`;
  const now = new Date().toISOString();
  const orderNumber = `BA-2026-TEST-${randomBytes(3).toString("hex").toUpperCase()}`;

  let finalOrderId = simOrderId;

  // If user is authenticated in Supabase, try recording to database
  if (auth?.user) {
    try {
      const orderResult = await createPendingOrder(auth.user.id, calculation, admin);
      if (orderResult.success) {
        finalOrderId = orderResult.data.orderId;
        await admin
          .from("orders")
          .update({
            status: "paid",
            payment_status: "paid",
            razorpay_order_id: simOrderId,
            razorpay_payment_id: simPaymentId,
            paid_at: now,
            updated_at: now,
          })
          .eq("id", finalOrderId);

        await admin.from("payments").insert({
          order_id: finalOrderId,
          provider: "test_simulation",
          provider_order_id: simOrderId,
          provider_payment_id: simPaymentId,
          amount_paise: calculation.totalPaise,
          currency: "INR",
          status: "captured",
          verified_at: now,
        });
      }
    } catch {
      // Database write fallback
    }
  }

  // Persist to local database
  const userEmail = auth?.user?.email || "student.demo@bookagent.in";
  db.saveOrder({
    id: finalOrderId,
    order_number: orderNumber,
    user_email: userEmail,
    amount_paise: calculation.totalPaise,
    items: calculation.items,
    status: "paid",
    payment_status: "paid",
    provider: "upi_simulation",
  });

  // Dispatch live alert to Telly / Telegram
  notifyTelly({
    type: "new_order",
    title: `Order ${orderNumber} (₹${(calculation.totalPaise / 100).toFixed(2)})`,
    userEmail,
    details: {
      orderNumber,
      amount: `₹${(calculation.totalPaise / 100).toFixed(2)}`,
      items: calculation.items.map(i => i.title),
      status: "PAID",
    },
  }).catch(() => {});

  const responsePayload = {
    success: true,
    orderId: finalOrderId,
    orderNumber,
    amount: calculation.totalPaise,
    currency: "INR",
    simulated: true,
    message: "Test order completed! Unlocking study materials in My Account.",
  };

  const response = NextResponse.json(responsePayload);

  // Set demo order cookie so /account displays the purchased items instantly
  const cookieData = JSON.stringify({
    orderId: finalOrderId,
    orderNumber,
    amount: calculation.totalPaise,
    items: calculation.items,
    paidAt: now,
  });

  response.cookies.set("book_agent_demo_order", cookieData, {
    path: "/",
    httpOnly: false,
    maxAge: 86400 * 7,
    sameSite: "lax",
  });

  return response;
}
