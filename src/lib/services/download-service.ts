import { SupabaseClient } from "@supabase/supabase-js";

export type DownloadAccessResult =
  | { success: true; signedUrl: string; filename: string }
  | { success: false; error: string; statusCode: number };

export async function authorizeAndGetDownloadUrl(
  userId: string,
  bookId: string,
  adminClient: SupabaseClient
): Promise<DownloadAccessResult> {
  if (!userId || !bookId) {
    return { success: false, error: "Invalid user or book parameters.", statusCode: 400 };
  }

  // 1. Check paid orders for this user
  const { data: orders, error: ordersError } = await adminClient
    .from("orders")
    .select("id, items, payment_status")
    .eq("user_id", userId)
    .eq("payment_status", "paid");

  if (ordersError) {
    console.error("Order verification failed:", ordersError.message);
    return { success: false, error: "Unable to verify purchase history.", statusCode: 503 };
  }

  // Check both relational order_items and legacy orders.items
  let matchedOrderId: string | null = null;

  if (orders && orders.length > 0) {
    for (const order of orders) {
      if (Array.isArray(order.items)) {
        const hasBook = (order.items as Array<{ book_id?: string }>).some(
          (item) => item.book_id === bookId
        );
        if (hasBook) {
          matchedOrderId = order.id;
          break;
        }
      }
    }
  }

  // Also query order_items table directly
  if (!matchedOrderId) {
    const { data: itemRows } = await adminClient
      .from("order_items")
      .select("order_id")
      .eq("book_id", bookId);

    if (itemRows && itemRows.length > 0) {
      const orderIds = itemRows.map((r) => r.order_id);
      const matchingPaidOrder = orders?.find((o) => orderIds.includes(o.id));
      if (matchingPaidOrder) {
        matchedOrderId = matchingPaidOrder.id;
      }
    }
  }

  if (!matchedOrderId) {
    return {
      success: false,
      error: "You have not purchased this study material, or the payment has not been verified.",
      statusCode: 403,
    };
  }

  // 2. Fetch the book to locate file_path
  const { data: book, error: bookError } = await adminClient
    .from("books")
    .select("id, title, slug, file_path, is_demo")
    .eq("id", bookId)
    .single();

  if (bookError || !book) {
    return {
      success: false,
      error: "This digital study resource is currently unavailable for download.",
      statusCode: 404,
    };
  }

  // 3. Generate short-lived signed URL (60 seconds) or fallback to demo materials
  const filename = `${(book.slug || "book-agent").replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;
  let signedUrl: string | null = null;

  if (book.file_path && !book.file_path.startsWith("/demo-materials/")) {
    try {
      const { data: signedData, error: signedError } = await adminClient.storage
        .from("study-pdfs")
        .createSignedUrl(book.file_path, 60, {
          download: filename,
        });

      if (!signedError && signedData?.signedUrl) {
        signedUrl = signedData.signedUrl;
      }
    } catch {
      // Storage call fallback
    }
  }

  if (!signedUrl) {
    const demoMapping: Record<string, string> = {
      pyq: "/demo-materials/pyq-demo.pdf",
      repeated: "/demo-materials/repeated-topics-demo.pdf",
      important: "/demo-materials/important-questions-demo.pdf",
      guide: "/demo-materials/board-exam-guide-demo.pdf",
    };
    signedUrl = demoMapping[book.slug || ""] || "/demo-materials/pyq-demo.pdf";
  }

  // 4. Log download event in downloads audit table
  const { error: logError } = await adminClient.from("downloads").insert({
    user_id: userId,
    order_id: matchedOrderId,
    book_id: bookId,
    downloaded_at: new Date().toISOString(),
  });

  if (logError) {
    console.warn("Could not log download event:", logError.message);
  }

  return {
    success: true,
    signedUrl,
    filename,
  };
}
