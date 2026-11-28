import { sendOutboundMarketingEmail } from "@/lib/order-email";
import { db, type CloudAgentMessageRecord } from "@/lib/db";
import { notifyTelly } from "@/lib/services/telly-service";

export interface HumorMessageTemplate {
  category: "Zomato Witty" | "Sharma Ji Ka Beta" | "Midnight Snack" | "Pre-board Panic" | "Exam Hall Jugad";
  subject: string;
  body: string;
}

export const ZOMATO_STYLE_TEMPLATES: HumorMessageTemplate[] = [
  {
    category: "Sharma Ji Ka Beta",
    subject: "Bhai sun, Sharma ji ka beta 4th baar syllabus khatam kar chuka hai... 🏃‍♂️",
    body: "Aur tu abhi bhi reels scroll kar raha hai? Chal shabaash, Book Agent ke 10-Year PYQ khol le, sirf 20 minute padh le phir aaram se biryani khayenge! 🍕",
  },
  {
    category: "Zomato Witty",
    subject: "Notification Zomato ka nahi hai, par samosa khane se pehle Trigonometry prove karni padegi! 📐",
    body: "LHS = RHS tabhi banega jab book kholega mere bhai! 3-mark ka question board mein pakka aayega, tab examiner ko butter chicken deke marks nahi milenge! 😂",
  },
  {
    category: "Pre-board Panic",
    subject: "Dard? Dukh? Peeda? Jab Science ke numericals rula rahe hon... 😭",
    body: "Pankaj Tripathi bhaiya ne bola hai: 'Sankat bada hai par Book Agent ke formula sheet se nikal lenge!' Ek baar formula sheet dekh lo, aankhon ke aansu khushi mein badal jayenge! ✨",
  },
  {
    category: "Sharma Ji Ka Beta",
    subject: "Mummy: 'Pados wali Riya ko dekho, subah 4 baje uthti hai!' ☕",
    body: "Maine bola: 'Mummy main raat ke 2 baje Book Agent ke Most Repeated Topics kar raha tha!' Dono taraf se peace maintained. Ab tu bhi shanti se repeated topics revise kar le!",
  },
  {
    category: "Midnight Snack",
    subject: "Aapke phone ki battery 85% hai, par board prep sirf 25%? 🔋",
    body: "Thoda balance maintain karte hain yaar! Sirf 1 chapter ka blueprint dekh le, raat ki Maggi mein double taste aayega. Guaranteed!",
  },
  {
    category: "Zomato Witty",
    subject: "Breaking News: Board paper leak nahi hua... 🤫",
    body: "Lekin Book Agent ke blueprint se pata chal gaya hai ki kaunse 5 questions CBSE har saal repeat karta hai! Jaldi se study material section check karo aur topper flex karo!",
  },
  {
    category: "Exam Hall Jugad",
    subject: "Exam hall mein pen ruk jaye toh chalega, dimaag nahi! ✍️",
    body: "Isliye 15-minute exam hall presentation guide free resources section mein rakhi hai. Read it once, examiners extra step marks khushi se denge!",
  },
  {
    category: "Midnight Snack",
    subject: "Doge bol raha hai: 'Bhaiya, pass hone ka koi secret shortcut batao!' 🐶",
    body: "Shortcut ek hi hai: Pura 800-page book mat padh, sirf 30% Most Repeated Topics kar aur 80+ marks pack kar le. Smart study, very wow!",
  },
];

/**
 * Send an initial witty welcome message to newly registered user.
 */
export async function sendWelcomeHumorMessage(student: { email: string; name: string }): Promise<CloudAgentMessageRecord> {
  const template = ZOMATO_STYLE_TEMPLATES[0];
  const record = db.saveCloudAgentMessage({
    user_email: student.email,
    recipient_name: student.name,
    humor_category: template.category,
    message_subject: template.subject,
    message_body: `Hey ${student.name}! ${template.body}`,
    channel: "email_and_app_alert",
  });

  // Dispatch actual email
  await sendOutboundMarketingEmail({
    to: student.email,
    name: student.name,
    subject: template.subject,
    bodyText: template.body,
    ctaText: "Explore Class 10 Kit →",
    ctaUrl: "http://localhost:3000/study-material",
  });

  // Notify Telly/Telegram
  await notifyTelly({
    type: "cloud_agent_alert",
    title: `Humorous Welcome Sent to ${student.name}`,
    userEmail: student.email,
    details: {
      category: template.category,
      subject: template.subject,
    },
  });

  return record;
}

/**
 * Run Cloud Agent Batch Blast to all registered subscribers with a random/rotating quirky message.
 */
export async function runCloudAgentBlast(forcedCategory?: string): Promise<{ sentCount: number; messages: CloudAgentMessageRecord[] }> {
  const registrations = db.getAllRegistrations().filter((r) => r.humor_subscribed !== 0);
  const sentMessages: CloudAgentMessageRecord[] = [];

  for (let i = 0; i < registrations.length; i++) {
    const student = registrations[i];
    // Pick rotating template
    let template = ZOMATO_STYLE_TEMPLATES[i % ZOMATO_STYLE_TEMPLATES.length];
    if (forcedCategory) {
      const match = ZOMATO_STYLE_TEMPLATES.find((t) => t.category.toLowerCase().includes(forcedCategory.toLowerCase()));
      if (match) template = match;
    }

    const msg = db.saveCloudAgentMessage({
      user_email: student.email,
      recipient_name: student.name,
      humor_category: template.category,
      message_subject: template.subject,
      message_body: `Hey ${student.name}! ${template.body}`,
      channel: "email_and_app_alert",
    });

    sentMessages.push(msg);
  }

  // Notify Telly
  await notifyTelly({
    type: "cloud_agent_alert",
    title: `Cloud Agent Blast Dispatched to ${sentMessages.length} Students`,
    details: {
      totalRecipients: sentMessages.length,
      sampleSubject: sentMessages[0]?.message_subject || "Study Motivation",
    },
  });

  return {
    sentCount: sentMessages.length,
    messages: sentMessages,
  };
}
