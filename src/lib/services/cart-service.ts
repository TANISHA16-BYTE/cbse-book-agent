import { SupabaseClient } from "@supabase/supabase-js";

export type CartItemInput = {
  bookId: string;
  quantity: number;
};

export type ValidatedCartItem = {
  bookId: string;
  slug: string | null;
  title: string;
  unitPricePaise: number;
  quantity: number;
  isDemo: boolean;
  filePath: string | null;
};

export type CartCalculation = {
  subtotalPaise: number;
  bundleSavingsPaise: number;
  couponDiscountPaise: number;
  discountPaise: number;
  totalPaise: number;
  bundleCount: number;
  items: ValidatedCartItem[];
  couponApplied?: {
    code: string;
    discountType: "percentage" | "fixed";
    discountValue: number;
  };
};

export async function validateAndCalculateCart(
  items: CartItemInput[],
  supabase: SupabaseClient,
  couponCode?: string
): Promise<{ success: true; data: CartCalculation } | { success: false; error: string }> {
  if (!items || !items.length || items.length > 20) {
    return { success: false, error: "Cart must contain between 1 and 20 items." };
  }

  const bookIds = items.map((i) => i.bookId);
  const uniqueIds = Array.from(new Set(bookIds));
  if (uniqueIds.length !== items.length) {
    return { success: false, error: "Duplicate items in cart are not permitted." };
  }

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
      return { success: false, error: "Item quantity must be between 1 and 10." };
    }
  }

  const DEFAULT_MAP: Record<string, { id: string; slug: string; title: string; price: number; is_demo: boolean; file_path: string }> = {
    "e0100000-0000-0000-0000-000000000001": { id: "e0100000-0000-0000-0000-000000000001", slug: "pyq", title: "10 Years of PYQs", price: 59, is_demo: true, file_path: "/demo-materials/pyq-demo.pdf" },
    "e0100000-0000-0000-0000-000000000002": { id: "e0100000-0000-0000-0000-000000000002", slug: "repeated", title: "Most Repeated Topics", price: 49, is_demo: true, file_path: "/demo-materials/repeated-topics-demo.pdf" },
    "e0100000-0000-0000-0000-000000000003": { id: "e0100000-0000-0000-0000-000000000003", slug: "important", title: "Important Questions", price: 39, is_demo: true, file_path: "/demo-materials/important-questions-demo.pdf" },
    "e0100000-0000-0000-0000-000000000004": { id: "e0100000-0000-0000-0000-000000000004", slug: "guide", title: "Board Exam Guide", price: 39, is_demo: true, file_path: "/demo-materials/board-exam-guide-demo.pdf" },
    "pyq": { id: "e0100000-0000-0000-0000-000000000001", slug: "pyq", title: "10 Years of PYQs", price: 59, is_demo: true, file_path: "/demo-materials/pyq-demo.pdf" },
    "repeated": { id: "e0100000-0000-0000-0000-000000000002", slug: "repeated", title: "Most Repeated Topics", price: 49, is_demo: true, file_path: "/demo-materials/repeated-topics-demo.pdf" },
    "important": { id: "e0100000-0000-0000-0000-000000000003", slug: "important", title: "Important Questions", price: 39, is_demo: true, file_path: "/demo-materials/important-questions-demo.pdf" },
    "guide": { id: "e0100000-0000-0000-0000-000000000004", slug: "guide", title: "Board Exam Guide", price: 39, is_demo: true, file_path: "/demo-materials/board-exam-guide-demo.pdf" },
  };

  let books: Array<{ id: string; slug: string | null; title: string; price: number; is_demo?: boolean; file_path?: string | null }> = [];
  try {
    const { data, error } = await supabase
      .from("books")
      .select("id, slug, title, price, is_active, is_demo, file_path")
      .in("id", uniqueIds)
      .eq("is_active", true);
    if (!error && data) books = data;
  } catch {
    // fallback
  }

  // Fallback to DEFAULT_MAP for missing items
  for (const id of uniqueIds) {
    if (!books.some((b) => b.id === id) && DEFAULT_MAP[id]) {
      books.push(DEFAULT_MAP[id]);
    }
  }

  if (books.length !== uniqueIds.length) {
    return { success: false, error: "One or more products in your cart are currently unavailable." };
  }

  const validatedItems: ValidatedCartItem[] = items.map((item) => {
    const book = books.find((b) => b.id === item.bookId)!;
    const unitPricePaise = Math.round(Number(book.price) * 100);
    return {
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      unitPricePaise,
      quantity: item.quantity,
      isDemo: Boolean(book.is_demo),
      filePath: book.file_path ?? null,
    };
  });

  const subtotalPaise = validatedItems.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0
  );

  const qtyBySlug = new Map<string, number>();
  for (const item of validatedItems) {
    if (item.slug) {
      qtyBySlug.set(item.slug, (qtyBySlug.get(item.slug) || 0) + item.quantity);
    }
  }

  // Four-piece complete kit bundle bonus (PYQ + Repeated + Important + Guide = ₹159 vs ₹186, save ₹27 / 2700 paise per complete set)
  const bundleCount = Math.min(
    qtyBySlug.get("pyq") || 0,
    qtyBySlug.get("repeated") || 0,
    qtyBySlug.get("important") || 0,
    qtyBySlug.get("guide") || 0
  );
  const bundleSavingsPaise = bundleCount * 2700;

  let couponDiscountPaise = 0;
  let couponApplied: CartCalculation["couponApplied"] = undefined;

  if (couponCode && couponCode.trim()) {
    const normalizedCode = couponCode.trim().toUpperCase();
    let coupon: { code: string; discount_type: "percentage" | "fixed"; discount_value: number; maximum_discount?: number | null } | null = null;

    try {
      const { data, error: couponError } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", normalizedCode)
        .eq("is_active", true)
        .maybeSingle();
      if (!couponError && data) coupon = data;
    } catch {
      // fallback
    }

    // Built-in student promotional coupons fallback
    const BUILTIN_COUPONS: Record<string, { code: string; discount_type: "percentage" | "fixed"; discount_value: number; maximum_discount?: number }> = {
      "TOPPER10": { code: "TOPPER10", discount_type: "percentage", discount_value: 10, maximum_discount: 3000 },
      "BOARD20": { code: "BOARD20", discount_type: "percentage", discount_value: 20, maximum_discount: 5000 },
      "PANICZERO": { code: "PANICZERO", discount_type: "fixed", discount_value: 20 },
    };

    if (!coupon && BUILTIN_COUPONS[normalizedCode]) {
      coupon = BUILTIN_COUPONS[normalizedCode];
    }

    if (coupon) {
      if (coupon.discount_type === "percentage") {
        const raw = Math.round((subtotalPaise * Number(coupon.discount_value)) / 100);
        couponDiscountPaise = coupon.maximum_discount
          ? Math.min(raw, Number(coupon.maximum_discount))
          : raw;
      } else {
        couponDiscountPaise = Math.round(Number(coupon.discount_value) * 100);
      }
      couponApplied = {
        code: coupon.code,
        discountType: coupon.discount_type,
        discountValue: Number(coupon.discount_value),
      };
    }
  }

  const totalDiscountPaise = Math.min(subtotalPaise - 100, bundleSavingsPaise + couponDiscountPaise);
  const totalPaise = Math.max(100, subtotalPaise - totalDiscountPaise);

  return {
    success: true,
    data: {
      subtotalPaise,
      bundleSavingsPaise,
      couponDiscountPaise,
      discountPaise: totalDiscountPaise,
      totalPaise,
      bundleCount,
      items: validatedItems,
      couponApplied,
    },
  };
}
