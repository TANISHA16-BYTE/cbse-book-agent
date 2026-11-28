import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { db } from "@/lib/db";
import { notifyTelly } from "@/lib/services/telly-service";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(3000),
});

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Please provide a valid name, email, subject, and detailed message." },
      { status: 400 }
    );
  }

  // 1. Save to local SQLite database
  db.saveContact({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  // 2. Dispatch to Telly / Telegram
  await notifyTelly({
    type: "contact_inquiry",
    title: `Inquiry from ${parsed.data.name}: ${parsed.data.subject}`,
    userEmail: parsed.data.email,
    details: {
      name: parsed.data.name,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });

  // 3. Mirror to Supabase if available
  try {
    const admin = createSupabaseAdminClient();
    await admin.from("support_requests").insert({
      subject: `[${parsed.data.name}] ${parsed.data.subject}`,
      message: `From: ${parsed.data.name} (${parsed.data.email})\n\n${parsed.data.message}`,
      status: "open",
    });
  } catch {
    // Database mirror fallback
  }

  return NextResponse.json({
    success: true,
    message: "Your message has been received! The Book Agent academic support team will respond within 24 hours.",
  });
}
