import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sendWelcomeHumorMessage } from "@/lib/services/cloud-agent";
import { notifyTelly } from "@/lib/services/telly-service";

const schema = z.object({
  email: z.string().trim().email().max(254),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().optional(),
  grade: z.string().trim().optional(),
  source: z.string().trim().optional(),
});

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Please enter a valid name and email address." },
      { status: 400 }
    );
  }

  // 1. Save to SQLite database
  const registration = db.saveRegistration({
    email: parsed.data.email,
    name: parsed.data.name,
    phone: parsed.data.phone,
    grade: parsed.data.grade || "Class 10 CBSE",
    source: parsed.data.source || "storefront_lead",
  });

  // 2. Dispatch funny Zomato-style welcome notification via Cloud Agent
  const welcomeMsg = await sendWelcomeHumorMessage({
    email: parsed.data.email,
    name: parsed.data.name,
  });

  // 3. Dispatch alert to Telly / Telegram
  await notifyTelly({
    type: "new_registration",
    title: `New Student Registration: ${parsed.data.name}`,
    userEmail: parsed.data.email,
    details: {
      name: parsed.data.name,
      phone: parsed.data.phone || "Not provided",
      grade: parsed.data.grade || "Class 10",
      source: parsed.data.source || "storefront",
    },
  });

  return NextResponse.json({
    success: true,
    message: `Welcome ${parsed.data.name}! You're registered. Personalized Class 10 study recommendation dispatched to your inbox and phone!`,
    registrationId: registration.id,
    humorSample: welcomeMsg.message_subject,
  });
}

export async function GET() {
  const registrations = db.getAllRegistrations();
  return NextResponse.json({
    success: true,
    total: registrations.length,
    data: registrations,
  });
}
