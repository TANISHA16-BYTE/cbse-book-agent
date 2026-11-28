import { NextResponse } from "next/server";

export async function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  return NextResponse.json({
    success: true,
    service: "Book Agent API",
    status: "operational",
    integrations: {
      supabase: supabaseConfigured ? "configured" : "not_configured",
    },
    timestamp: new Date().toISOString(),
  });
}
