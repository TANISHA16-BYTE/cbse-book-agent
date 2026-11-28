import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import AdminProductsClient from "./admin-products-client";

export const metadata = { title: "Manage Products | Book Agent Admin" };
export const instant = false;

export default async function AdminProductsPage() {
  await connection();
  const session = await createSupabaseServerClient();
  const { data } = await session.auth.getUser();
  if (!data.user) redirect("/login?next=/admin/products");
  if (data.user.app_metadata?.role !== "admin") redirect("/account");

  return <AdminProductsClient />;
}
