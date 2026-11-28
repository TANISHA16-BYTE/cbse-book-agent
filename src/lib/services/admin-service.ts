import { SupabaseClient } from "@supabase/supabase-js";

export type AdminDashboardMetrics = {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  activeProducts: number;
  registeredStudents: number;
  pendingOrders: number;
};

export async function getAdminMetrics(adminClient: SupabaseClient): Promise<AdminDashboardMetrics> {
  const [
    ordersTotal,
    ordersPending,
    paidRevenue,
    booksTotal,
    booksActive,
    profilesCount,
  ] = await Promise.all([
    adminClient.from("orders").select("id", { count: "exact", head: true }),
    adminClient.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    adminClient.from("orders").select("amount_paise").eq("payment_status", "paid"),
    adminClient.from("books").select("id", { count: "exact", head: true }),
    adminClient.from("books").select("id", { count: "exact", head: true }).eq("is_active", true),
    adminClient.from("profiles").select("id", { count: "exact", head: true }),
  ]);

  const totalRevenuePaise = (paidRevenue.data || []).reduce(
    (sum, r) => sum + Number(r.amount_paise || 0),
    0
  );

  return {
    totalOrders: ordersTotal.count ?? 0,
    totalRevenue: totalRevenuePaise / 100,
    totalProducts: booksTotal.count ?? 0,
    activeProducts: booksActive.count ?? 0,
    registeredStudents: profilesCount.count ?? 0,
    pendingOrders: ordersPending.count ?? 0,
  };
}
