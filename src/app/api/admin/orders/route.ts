import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { apiError } from "@/lib/api-response";

export async function GET() {
  if (!await requireAdmin()) {
    return apiError("Admin access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  const { data: orders, error } = await admin
    .from("orders")
    .select("id, order_number, user_id, amount_paise, subtotal_paise, discount_paise, currency, status, payment_status, razorpay_order_id, razorpay_payment_id, items, created_at, paid_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Admin orders fetch error:", error.message);
    return apiError("Failed to fetch orders.", 503);
  }

  return NextResponse.json({ success: true, data: orders ?? [] });
}
