import { sendOutboundMarketingEmail } from "@/lib/order-email";
import { db, type CloudAgentMessageRecord } from "@/lib/db";
import { notifyTelly } from "@/lib/services/telly-service";

export interface OutboundRecommendation {
  id: string;
  theme: string;
  recommendedProduct: string;
  productSlug: string;
  priceInr: number;
  subject: string;
  emailBody: string;
  smsWhatsappBody: string;
  ctaText: string;
  ctaUrl: string;
}

export const OUTBOUND_RECOMMENDATIONS: OutboundRecommendation[] = [
  {
    id: "rec_bundle",
    theme: "Sharma Ji Ka Beta & Full Kit Recommendation",
    recommendedProduct: "Complete Preparation Kit (All 4 Books)",
    productSlug: "bundle",
    priceInr: 159,
    subject: "Bhai sun, Sharma ji ka beta 4th baar syllabus khatam kar chuka hai... 🏃‍♂️",
    emailBody: `Bhai sun,

Sharma ji ka beta subah 4 baje uthkar 4th revision kar raha hai, aur tu abhi bhi reels scroll kar raha hai? 😂

Tension mat le, abhi bhi late nahi hua! Book Agent ka "Complete Class 10 Preparation Kit" le le. 
Isme charon resources included hain:
1. 10 Years of Chapter-Wise PYQs
2. Most Repeated 30% Topics (Guaranteed questions)
3. High-Weightage Important Questions
4. 30-Day Exam Hall Strategy Guide

Individual price ₹186 hai, par combo kit sirf ₹159 mein mil rahi hai (ek pizza se bhi sasta!).

Chalo shabaash, kit download karo aur padhai shuru karo!`,
    smsWhatsappBody: `Hey! Sharma ji ka beta 4th revision kar raha hai, tu abhi bhi reels dekh raha hai? 😂 Book Agent ka Complete Class 10 Kit sirf ₹159 mein lo aur 95% marks pakke karo: http://localhost:3000/study-material`,
    ctaText: "Explore & Buy Complete Kit (₹159)",
    ctaUrl: "http://localhost:3000/study-material",
  },
  {
    id: "rec_important",
    theme: "Maths & Science Numericals Jugad",
    recommendedProduct: "Important Questions Bank (3 & 5 Marks)",
    productSlug: "important",
    priceInr: 39,
    subject: "Trigonometry aur Science numericals ne rula diya kya? 😭",
    emailBody: `Hey dost,

Agar Maths ke LHS = RHS proving questions aur Science ke ray diagrams dekhkar sir ghoom raha hai, toh panic mat karo.

Pankaj Tripathi bhaiya ne bola hai: "Sankat bada hai par jugad ready hai!"

Humne CBSE ke sabse zaroori 3-mark aur 5-mark board pattern problems ek jagah compile kar diye hain with authentic step-by-step marking hints. Sirf ₹39 mein pura doubt solve!`,
    smsWhatsappBody: `Trigonometry ya Science numericals ne rulaya? 😭 Book Agent ka Important Questions Bank sirf ₹39 mein lo with step marking hints: http://localhost:3000/study-material/important`,
    ctaText: "Get Important Questions Bank (₹39)",
    ctaUrl: "http://localhost:3000/study-material/important",
  },
  {
    id: "rec_repeated",
    theme: "30% Syllabus Smart Hack for High Marks",
    recommendedProduct: "Most Repeated Topics Guide",
    productSlug: "repeated",
    priceInr: 49,
    subject: "Pure saal kuch nahi padha? Ab 15 din mein pass kaise hon? ⚡",
    emailBody: `Hey!

Reality check: Board exams mein 800-page book chaatne se 95% nahi aate. Smart students sirf high-frequency repeated concepts padhte hain.

CBSE pichle 10 saal se har baar wahi 30% topics ghoom-phir kar poochta hai!
Hamara "Most Repeated Topics" guide sirf ₹49 mein wahi exact topics pinpoint karta hai:
- Priority 1: 100% Guaranteed recurring questions
- Priority 2: High yield derivations & diagrams
- Priority 3: Quick formula revisions

Sirf 30% mehnat mein 80%+ score karo!`,
    smsWhatsappBody: `Pure saal padhai nahi ki? Chill! ⚡ Book Agent ke "Most Repeated Topics" (₹49) se sirf 30% syllabus padh ke 80%+ score karo: http://localhost:3000/study-material/repeated`,
    ctaText: "Get Most Repeated Topics (₹49)",
    ctaUrl: "http://localhost:3000/study-material/repeated",
  },
  {
    id: "rec_pyq",
    theme: "10-Year PYQ Practice with Step Solutions",
    recommendedProduct: "10 Years of Chapter-Wise PYQs",
    productSlug: "pyq",
    priceInr: 59,
    subject: "Pre-boards mein 5-mark question out of syllabus laga? 👀",
    emailBody: `Hey dost,

Friend ne bola hoga "PYQ se paper nahi banta"... Achaa! Zara CBSE ka last 5 saal ka paper utha ke dekhna! 

CBSE board paper setters pichle 10 saal ke papers ko hi model banate hain.
Hamara "10 Years of PYQs" chapter-by-chapter arrange kiya gaya hai taaki aap daily 2 questions solve karke full step credit earn kar sako. Price: Sirf ₹59!`,
    smsWhatsappBody: `Pre-boards mein paper out of syllabus laga? 🎯 Book Agent ka 10-Year Chapter-Wise PYQs pack sirf ₹59 mein download karo: http://localhost:3000/study-material/pyq`,
    ctaText: "Get 10 Years PYQs (₹59)",
    ctaUrl: "http://localhost:3000/study-material/pyq",
  },
];

export interface OutboundDispatchResult {
  studentEmail: string;
  studentName: string;
  studentPhone?: string;
  recommendation: OutboundRecommendation;
  channel: "email" | "sms_whatsapp" | "both";
  status: "dispatched" | "simulated";
  messageRecord: CloudAgentMessageRecord;
}

/**
 * Autonomous AI Outbound Dispatcher:
 * Sends funny, motivational product recommendation directly to student's email/phone.
 */
export async function dispatchOutboundRecommendation(options: {
  email: string;
  name: string;
  phone?: string;
  targetProductSlug?: string;
}): Promise<OutboundDispatchResult> {
  const email = options.email.trim().toLowerCase();
  const name = options.name.trim() || "Student";
  const phone = options.phone?.trim() || "";

  // Select recommended product
  let rec = OUTBOUND_RECOMMENDATIONS[0];
  if (options.targetProductSlug) {
    const match = OUTBOUND_RECOMMENDATIONS.find((r) => r.productSlug === options.targetProductSlug);
    if (match) rec = match;
  }

  // Personalize message
  const personalizedSubject = rec.subject;
  const personalizedEmail = `Hi ${name}!\n\n${rec.emailBody}\n\n👉 Direct Link: ${rec.ctaUrl}`;
  
  // 1. Record outreach in database
  const record = db.saveCloudAgentMessage({
    user_email: email,
    recipient_name: name,
    humor_category: rec.theme,
    message_subject: personalizedSubject,
    message_body: personalizedEmail,
    channel: phone ? "email_and_sms" : "email",
  });

  // 2. Relay event to Telly / Telegram so admin gets real-time notification
  // Send real email via Resend (or logs to console if API key not set)
  await sendOutboundMarketingEmail({
    to: email,
    name,
    subject: personalizedSubject,
    bodyText: rec.emailBody,
    ctaText: rec.ctaText,
    ctaUrl: rec.ctaUrl,
  });

  await notifyTelly({
    type: "cloud_agent_alert",
    title: `AI Outreach Dispatched to ${name}`,
    userEmail: email,
    details: {
      recipient: `${name} (${email})`,
      phone: phone || "Not provided",
      recommendedProduct: rec.recommendedProduct,
      price: `₹${rec.priceInr}`,
      hook: rec.subject,
    },
  });

  return {
    studentEmail: email,
    studentName: name,
    studentPhone: phone,
    recommendation: rec,
    channel: phone ? "both" : "email",
    status: "dispatched",
    messageRecord: record,
  };
}

/**
 * Batch Outbound Dispatcher:
 * Automatically iterates through registered leads and sends funny recommendations to their contact info.
 */
export async function runOutboundMarketingAgent(): Promise<{
  dispatchedCount: number;
  results: OutboundDispatchResult[];
}> {
  const registrations = db.getAllRegistrations();
  const results: OutboundDispatchResult[] = [];

  for (let i = 0; i < registrations.length; i++) {
    const lead = registrations[i];
    // Rotate recommendation themes across students
    const recTemplate = OUTBOUND_RECOMMENDATIONS[i % OUTBOUND_RECOMMENDATIONS.length];

    const dispatch = await dispatchOutboundRecommendation({
      email: lead.email,
      name: lead.name,
      phone: lead.phone || undefined,
      targetProductSlug: recTemplate.productSlug,
    });

    results.push(dispatch);
  }

  return {
    dispatchedCount: results.length,
    results,
  };
}
