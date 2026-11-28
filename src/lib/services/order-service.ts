import { SupabaseClient } from "@supabase/supabase-js";
import { CartCalculation } from "./cart-service";
import { randomBytes } from "node:crypto";

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `BA-${year}-${suffix}`;
}

export type OrderCreationResult = {
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  subtotalPaise: number;
  discountPaise: number;
  currency: string;
};

export async function createPendingOrder(
  userId: string,
  calculation: CartCalculation,
  supabase: SupabaseClient
): Promise<{ success: true; data: OrderCreationResult } | { success: false; error: string }> {
  const orderNumber = generateOrderNumber();

  // Backward compatible items JSON structure
  const legacyItemsJson = calculation.items.map((i) => ({
    book_id: i.bookId,
    slug: i.slug,
    title: i.title,
    unit_price: i.unitPricePaise / 100,
    unit_price_paise: i.unitPricePaise,
    quantity: i.quantity,
    is_demo: i.isDemo,
  }));

  // 1. Insert into orders table
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: userId,
      order_number: orderNumber,
      subtotal_paise: calculation.subtotalPaise,
      discount_paise: calculation.discountPaise,
      amount_paise: calculation.totalPaise,
      currency: "INR",
      status: "pending",
      payment_status: "pending",
      items: legacyItemsJson,
    })
    .select("id, order_number, amount_paise, subtotal_paise, discount_paise, currency")
    .single();

  if (orderError || !order) {
    console.error("Order insertion failed:", orderError?.message);
    return { success: false, error: "Failed to record pending order." };
  }

  // 2. Insert rows into order_items table
  const itemRows = calculation.items.map((item) => ({
    order_id: order.id,
    book_id: item.bookId,
    title_snapshot: item.title,
    price_paise: item.unitPricePaise,
    quantity: item.quantity,
    is_demo: item.isDemo,
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(itemRows);
  if (itemsError) {
    console.warn("Could not insert order_items rows (legacy items preserved):", itemsError.message);
  }

  // 3. Increment coupon usage if a coupon was used
  if (calculation.couponApplied?.code) {
    try {
      await supabase.rpc("increment_coupon_usage", {
        coupon_code: calculation.couponApplied.code,
      });
    } catch {
      // Ignore if RPC does not exist
    }
  }

  return {
    success: true,
    data: {
      orderId: order.id,
      orderNumber: order.order_number || orderNumber,
      amountPaise: Number(order.amount_paise),
      subtotalPaise: Number(order.subtotal_paise),
      discountPaise: Number(order.discount_paise),
      currency: order.currency,
    },
  };
}
