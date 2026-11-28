import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { apiError } from "@/lib/api-response";

const schema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  author: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(4000).optional(),
  price: z.number().finite().min(0).max(10000).optional(),
  compare_at_price: z.number().finite().min(0).max(10000).nullable().optional(),
  category: z.string().trim().min(2).max(60).optional(),
  cover_url: z.string().url().max(2000).nullable().optional(),
  is_featured: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!await requireAdmin()) return apiError("Admin access required.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || Object.keys(parsed.data || {}).length === 0) return apiError("Invalid product update.");
  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("books")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id).select("id,title,price,category,is_active").single();
  if (error) return apiError("Unable to update product.", 503);
  return NextResponse.json({ success: true, data });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  if (!await requireAdmin()) return apiError("Admin access required.", 403);
  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("books")
    .update({ is_active: false, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) return apiError("Unable to archive product.", 503);
  return NextResponse.json({ success: true });
}
