import { NextRequest, NextResponse } from "next/server";
import {
  dispatchOutboundRecommendation,
  runOutboundMarketingAgent,
  OUTBOUND_RECOMMENDATIONS,
} from "@/lib/services/outbound-agent";

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => ({}));

  if (json?.runAll) {
    const batch = await runOutboundMarketingAgent();
    return NextResponse.json({
      success: true,
      message: `Outbound AI Agent successfully reached out to ${batch.dispatchedCount} students!`,
      dispatchedCount: batch.dispatchedCount,
      results: batch.results,
    });
  }

  if (!json?.email) {
    return NextResponse.json(
      { success: false, error: "Please provide a recipient email address or { runAll: true }." },
      { status: 400 }
    );
  }

  const result = await dispatchOutboundRecommendation({
    email: json.email,
    name: json.name || "Student",
    phone: json.phone,
    targetProductSlug: json.productSlug,
  });

  return NextResponse.json({
    success: true,
    message: `Outbound recommendation sent to ${result.studentName} (${result.studentEmail})!`,
    result,
  });
}

export async function GET() {
  return NextResponse.json({
    success: true,
    availableRecommendations: OUTBOUND_RECOMMENDATIONS,
  });
}
