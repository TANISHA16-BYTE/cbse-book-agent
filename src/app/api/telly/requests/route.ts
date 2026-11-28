import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { notifyTelly } from "@/lib/services/telly-service";

export async function GET() {
  await connection();
  const requests = db.getAllTellyRequests();
  return NextResponse.json({
    success: true,
    total: requests.length,
    data: requests,
  });
}

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => ({}));
  const title = json.title || "Manual Test Alert from Admin";
  const userEmail = json.userEmail || "admin.test@bookagent.in";

  const record = await notifyTelly({
    type: "contact_inquiry",
    title,
    userEmail,
    details: json.details || { note: "Verifying Telly Telegram connection." },
  });

  return NextResponse.json({
    success: true,
    message: "Telly alert recorded and dispatched to Telegram stream!",
    data: record,
  });
}
