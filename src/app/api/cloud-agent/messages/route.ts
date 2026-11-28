import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const messages = db.getAllCloudAgentMessages();
  const registrations = db.getAllRegistrations();

  return NextResponse.json({
    success: true,
    totalSubscribers: registrations.length,
    totalMessagesSent: messages.length,
    messages,
  });
}
