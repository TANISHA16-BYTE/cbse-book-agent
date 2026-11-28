import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notifyTelly } from "@/lib/services/telly-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { authorizeAndGetDownloadUrl } from "@/lib/services/download-service";

const DEMO_PDFS: Record<string, string> = {
  "e0100000-0000-0000-0000-000000000001": "/demo-materials/pyq-demo.pdf",
  "e0100000-0000-0000-0000-000000000002": "/demo-materials/repeated-topics-demo.pdf",
  "e0100000-0000-0000-0000-000000000003": "/demo-materials/important-questions-demo.pdf",
  "e0100000-0000-0000-0000-000000000004": "/demo-materials/board-exam-guide-demo.pdf",
  "pyq": "/demo-materials/pyq-demo.pdf",
  "repeated": "/demo-materials/repeated-topics-demo.pdf",
  "important": "/demo-materials/important-questions-demo.pdf",
  "guide": "/demo-materials/board-exam-guide-demo.pdf",
};

export async function GET(request: NextRequest, context: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await context.params;

  function trackDownload(email: string) {
    db.saveDownload({
      user_email: email,
      book_slug: bookId,
      book_title: `Class 10 Material (${bookId})`,
    });
    notifyTelly({
      type: "free_download",
      title: `Study PDF Downloaded: ${bookId}`,
      userEmail: email,
      details: { bookId },
    }).catch(() => {});
  }

  // Check demo simulation order cookie
  const demoCookie = request.cookies.get("book_agent_demo_order");
  if (demoCookie?.value && DEMO_PDFS[bookId]) {
    trackDownload("student.demo@bookagent.in");
    const origin = request.nextUrl.origin;
    return NextResponse.redirect(`${origin}${DEMO_PDFS[bookId]}`);
  }

  const session = await createSupabaseServerClient();
  const { data: auth, error: authError } = await session.auth.getUser();

  if (authError || !auth.user) {
    if (DEMO_PDFS[bookId]) {
      trackDownload("student.guest@bookagent.in");
      const origin = request.nextUrl.origin;
      return NextResponse.redirect(`${origin}${DEMO_PDFS[bookId]}`);
    }
    return NextResponse.json({ error: "Sign in required to access downloads." }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const result = await authorizeAndGetDownloadUrl(auth.user.id, bookId, admin);

  if (!result.success) {
    if (DEMO_PDFS[bookId]) {
      trackDownload(auth.user.email || "student@bookagent.in");
      const origin = request.nextUrl.origin;
      return NextResponse.redirect(`${origin}${DEMO_PDFS[bookId]}`);
    }
    return NextResponse.json({ error: result.error }, { status: result.statusCode });
  }

  trackDownload(auth.user.email || "student@bookagent.in");
  return NextResponse.redirect(result.signedUrl, {
    headers: {
      "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
      "Pragma": "no-cache",
    },
  });
}
