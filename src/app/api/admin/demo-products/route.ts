import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { apiError } from "@/lib/api-response";

const demoProducts = [
  {
    slug: "pyq",
    title: "10 Years of PYQs — Demo Sampler",
    price: 59,
    compare_at_price: 99,
    filename: "pyq-demo.pdf",
    category: "CBSE Class 10 · DEMO",
    description: "Chapter-wise previous year questions organised for smarter practice. Original CBSE Class 10 board-style demo questions.",
  },
  {
    slug: "repeated",
    title: "Most Repeated Topics — Demo Revision Guide",
    price: 49,
    compare_at_price: 79,
    filename: "repeated-topics-demo.pdf",
    category: "CBSE Class 10 · DEMO",
    description: "A priority-based guide to topics that recur across papers. Illustrative demo revision map and concept review.",
  },
  {
    slug: "important",
    title: "Important Questions — Demo Practice Set",
    price: 39,
    compare_at_price: 69,
    filename: "important-questions-demo.pdf",
    category: "CBSE Class 10 · DEMO",
    description: "A focused collection of board-oriented practice questions with marking clues and solution steps. Demo edition.",
  },
  {
    slug: "guide",
    title: "Board Exam Guide — Demo Edition",
    price: 39,
    compare_at_price: 59,
    filename: "board-exam-guide-demo.pdf",
    category: "CBSE Class 10 · DEMO",
    description: "Revision strategy, timetables, and time-management guidance. Demonstration edition; not an official CBSE publication.",
  },
] as const;

export async function POST() {
  if (!await requireAdmin()) {
    return apiError("Admin access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  const output = [];

  for (const item of demoProducts) {
    const filePath = `demo/${item.filename}`;
    let bytes: Buffer;

    try {
      bytes = await readFile(join(process.cwd(), "public", "demo-materials", item.filename));
    } catch {
      return apiError(`Demo PDF file is missing: ${item.filename}`, 503);
    }

    const { error: uploadError } = await admin.storage
      .from("study-pdfs")
      .upload(filePath, new Uint8Array(bytes), {
        contentType: "application/pdf",
        cacheControl: "private, max-age=0",
        upsert: true,
      });

    if (uploadError) {
      console.error(`Demo PDF storage upload failed (${item.slug}):`, uploadError.message);
      return apiError("Could not upload demo PDF to private storage bucket.", 503);
    }

    const product = {
      slug: item.slug,
      title: item.title,
      author: "Book Agent · Demo Edition",
      description: item.description,
      price: item.price,
      compare_at_price: item.compare_at_price,
      category: item.category,
      stock: 999999,
      is_active: true,
      is_featured: true,
      is_demo: true,
      file_path: filePath,
    };

    const { data, error } = await admin
      .from("books")
      .upsert(product, { onConflict: "slug" })
      .select("id, slug, title, price, compare_at_price, is_demo, file_path")
      .single();

    if (error || !data) {
      console.error(`Demo product database upsert failed (${item.slug}):`, error?.message);
      return apiError("PDF uploaded, but product catalog record failed.", 503);
    }

    output.push(data);
  }

  return NextResponse.json({
    success: true,
    testOnly: true,
    message: "All four demo study PDFs successfully uploaded and linked to demo catalogue products.",
    data: output,
  });
}
