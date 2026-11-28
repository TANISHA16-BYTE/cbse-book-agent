import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { apiError } from "@/lib/api-response";

const schema = z.object({
  title: z.string().trim().min(2).max(160),
  author: z.string().trim().min(1).max(120).default("Book Agent"),
  description: z.string().trim().max(4000).default(""),
  price: z.number().finite().min(0).max(10000),
  compare_at_price: z.number().finite().min(0).max(10000).nullable().optional(),
  category: z.string().trim().min(2).max(60),
  cover_url: z.string().url().max(2000).nullable().optional(),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export async function GET() {
  if (!await requireAdmin()) return apiError("Admin access required.", 403);
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("books")
    .select("id,title,author,description,price,compare_at_price,cover_url,category,stock,is_featured,is_active,file_path,created_at")
    .order("created_at", { ascending: false });
  if (error) return apiError("Unable to load products.", 503);
  return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!await requireAdmin()) return apiError("Admin access required.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Product details are invalid.");
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("books").insert(parsed.data)
    .select("id,title,price,category,is_active").single();
  if (error) {
    console.error("Product creation failed:", error.message);
    return apiError("Could not create product. Check the commerce migration.", 503);
  }
  return NextResponse.json({ success: true, data }, { status: 201 });
}
