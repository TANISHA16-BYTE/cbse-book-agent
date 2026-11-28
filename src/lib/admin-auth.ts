import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function requireAdmin() {
  await connection();
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return null;

    // 1. Check user app_metadata
    if (data.user.app_metadata?.role === "admin") {
      return data.user;
    }

    // 2. Check profiles table via admin client
    try {
      const admin = createSupabaseAdminClient();
      const { data: profile } = await admin
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profile?.role === "admin") {
        return data.user;
      }
    } catch {
      // If profiles lookup fails, default to strict rejection
    }

    return null;
  } catch {
    return null;
  }
}
