import { NextRequest, NextResponse } from "next/server";
import { runCloudAgentBlast, ZOMATO_STYLE_TEMPLATES } from "@/lib/services/cloud-agent";

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => ({}));
  const theme = typeof json?.theme === "string" ? json.theme : undefined;

  const result = await runCloudAgentBlast(theme);

  return NextResponse.json({
    success: true,
    message: `Cloud Agent broadcast dispatched to ${result.sentCount} registered students!`,
    sentCount: result.sentCount,
    messages: result.messages,
  });
}

export async function GET() {
  return NextResponse.json({
    success: true,
    availableTemplates: ZOMATO_STYLE_TEMPLATES,
  });
}
