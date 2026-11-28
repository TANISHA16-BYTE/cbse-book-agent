
const DEFAULT_BOOKS = [
  {
    id: "e0100000-0000-0000-0000-000000000001",
    slug: "pyq",
    title: "10 Years of PYQs",
    author: "Book Agent · Class 10 Board Series",
    description: "Chapter-wise collection of previous 10 years of CBSE Class 10 board questions with authentic step marking schemes and conceptual hints.",
    price: 59,
    compare_at_price: 99,
    cover_url: null,
    category: "CBSE Class 10 · Practice",
    stock: 999999,
    is_active: true,
    is_featured: true,
    is_demo: true,
    file_path: "/demo-materials/pyq-demo.pdf"
  },
  {
    id: "e0100000-0000-0000-0000-000000000002",
    slug: "repeated",
    title: "Most Repeated Topics",
    author: "Book Agent · Class 10 Board Series",
    description: "A priority-based guide to high-yield topics that recur across papers. Spot patterns and study smarter without panic.",
    price: 49,
    compare_at_price: 79,
    cover_url: null,
    category: "CBSE Class 10 · Revision",
    stock: 999999,
    is_active: true,
    is_featured: true,
    is_demo: true,
    file_path: "/demo-materials/repeated-topics-demo.pdf"
  },
  {
    id: "e0100000-0000-0000-0000-000000000003",
    slug: "important",
    title: "Important Questions",
    author: "Book Agent · Class 10 Board Series",
    description: "A focused collection of board-oriented conceptual practice questions with 3-mark & 5-mark models.",
    price: 39,
    compare_at_price: 69,
    category: "CBSE Class 10 · Question Bank",
    stock: 999999,
    is_active: true,
    is_featured: true,
    is_demo: true,
    file_path: "/demo-materials/important-questions-demo.pdf"
  },
  {
    id: "e0100000-0000-0000-0000-000000000004",
    slug: "guide",
    title: "Board Exam Guide",
    author: "Book Agent · Class 10 Board Series",
    description: "Revision strategy, 30-day countdown timetables, answer sheet presentation tactics, and exam hall strategy.",
    price: 39,
    compare_at_price: 59,
    category: "CBSE Class 10 · Strategy",
    stock: 999999,
    is_active: true,
    is_featured: true,
    is_demo: true,
    file_path: "/demo-materials/board-exam-guide-demo.pdf"
  }
];

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const querySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  limit: z.coerce.number().int().min(1).max(48).default(24),
  page: z.coerce.number().int().min(1).max(500).default(1),
  sort: z.enum(["newest", "price_low", "price_high"]).default("newest"),
});

const publicCache = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
};

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse({
    search: request.nextUrl.searchParams.get("search") || undefined,
    category: request.nextUrl.searchParams.get("category") || undefined,
    limit: request.nextUrl.searchParams.get("limit") ?? 24,
    page: request.nextUrl.searchParams.get("page") ?? 1,
    sort: request.nextUrl.searchParams.get("sort") ?? "newest",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid query parameters" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json(
      {
        success: false,
        error: "Book catalog database is not configured.",
        code: "DATABASE_NOT_CONFIGURED",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const supabase = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { search, category, limit, page, sort } = parsed.data;

    let query = supabase
      .from("books")
      .select(
        "id,slug,title,author,description,price,compare_at_price,cover_url,category,isbn,stock,is_featured,is_demo,created_at",
        { count: "estimated" }
      )
      .eq("is_active", true);

    if (search) {
      const safeSearch = search.replace(/[,%()_*]/g, " ").trim();
      if (safeSearch) {
        query = query.or(
          `title.ilike.%${safeSearch}%,author.ilike.%${safeSearch}%,description.ilike.%${safeSearch}%`
        );
      }
    }

    if (category) query = query.eq("category", category);

    if (sort === "price_low") {
      query = query.order("price", { ascending: true });
    } else if (sort === "price_high") {
      query = query.order("price", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const from = (page - 1) * limit;
    const { data, error } = await query.range(from, from + limit - 1);

    if (error) {
      console.error("Book catalog query failed:", error.message);
      return NextResponse.json(
        { success: false, error: "Unable to load books right now." },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    const booksList = (data && data.length > 0) ? data : DEFAULT_BOOKS;
    return NextResponse.json(
      {
        success: true,
        data: booksList,
        pagination: {
          page,
          limit,
          total: booksList.length,
          totalPages: 1,
          totalIsEstimated: true,
        },
      },
      { headers: publicCache }
    );
  } catch (error) {
    console.error("Books API error:", error);
    return NextResponse.json(
      { success: false, error: "Catalog temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
