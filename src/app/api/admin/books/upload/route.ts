import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { apiError } from "@/lib/api-response";


export async function POST(request: NextRequest) {
  if (!await requireAdmin()) return apiError("Admin access required.", 403);
  const form = await request.formData();
  const file = form.get("file");
  const title = String(form.get("title") || "").trim();
  const category = String(form.get("category") || "CBSE Class 10").trim();
  const slugValue = String(form.get("slug") || "").trim();
  const allowedSlugs = new Set(["pyq", "repeated", "important", "guide"]);
  const slug = slugValue || null;
  const description = String(form.get("description") || "").trim();
  const price = Number(form.get("price"));

  if (!(file instanceof File) || file.type !== "application/pdf") return apiError("Select a valid PDF.");
  if (file.size < 1 || file.size > 25 * 1024 * 1024) return apiError("PDF must be 25 MB or smaller.");
  if (title.length < 2 || title.length > 160 || category.length < 2 || category.length > 60 ||
      (slug && !allowedSlugs.has(slug)) ||
      !Number.isFinite(price) || price < 0 || price > 10000) return apiError("Check title, product mapping, category and price.");

  const admin = createSupabaseAdminClient();
  const path = `${randomUUID()}.pdf`;
  const { error: uploadError } = await admin.storage.from("study-pdfs").upload(
    path, new Uint8Array(await file.arrayBuffer()),
    { contentType: "application/pdf", cacheControl: "private, max-age=0", upsert: false },
  );
  if (uploadError) {
    console.error("Private PDF upload failed:", uploadError.message);
    return apiError("Upload failed. Confirm the private study-pdfs bucket exists.", 503);
  }

  const product = {
    title, author: "Book Agent", description, price, category,
    file_path: path, stock: 999999, is_active: true, is_featured: false,
    is_demo: false, ...(slug ? { slug } : {}),
  };
  const query = slug
    ? admin.from("books").upsert(product, { onConflict: "slug" })
    : admin.from("books").insert(product);
  const { data, error } = await query.select("id,title,price,category,slug").single();

  if (error) {
    await admin.storage.from("study-pdfs").remove([path]);
    console.error("Product insert failed:", error.message);
    return apiError("PDF uploaded but product record failed; the uploaded file was cleaned up.", 503);
  }
  return NextResponse.json({ success: true, data }, { status: 201 });
}
