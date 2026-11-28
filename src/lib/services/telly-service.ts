import { db, type TellyRequestRecord } from "@/lib/db";

export type TellyEventType =
  | "new_registration"
  | "new_order"
  | "payment_success"
  | "free_download"
  | "contact_inquiry"
  | "cloud_agent_alert";

interface TellyEventPayload {
  type: TellyEventType;
  title: string;
  userEmail?: string;
  details?: Record<string, unknown> | string;
}

/**
 * Dispatch real-time alert to Telegram ("Telly") and record in database.
 * If TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set, it dispatches directly to the bot.
 */
export async function notifyTelly(payload: TellyEventPayload): Promise<TellyRequestRecord> {
  // 1. Format the Telegram message
  let icon = "🔔";
  if (payload.type === "new_order" || payload.type === "payment_success") icon = "💰";
  if (payload.type === "new_registration") icon = "👤";
  if (payload.type === "free_download") icon = "📥";
  if (payload.type === "contact_inquiry") icon = "💬";
  if (payload.type === "cloud_agent_alert") icon = "🤖";

  const timeStr = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const detailsFormatted = typeof payload.details === "object"
    ? JSON.stringify(payload.details, null, 2)
    : String(payload.details || "");

  const telegramText = [
    `${icon} *BOOK AGENT REQUEST ALERT*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Event:* ${payload.title}`,
    `*User:* \`${payload.userEmail || "Anonymous"}\``,
    `*Time:* ${timeStr}`,
    payload.details ? `*Details:* \n\`\`\`json\n${detailsFormatted.slice(0, 500)}\n\`\`\`` : "",
    `━━━━━━━━━━━━━━━━━━━━`,
    `_Status: Recorded in Book Agent Database_`
  ].filter(Boolean).join("\n");

  // 2. Persist to local database
  const record = db.saveTellyRequest({
    request_type: payload.type,
    title: payload.title,
    user_email: payload.userEmail,
    payload: {
      details: payload.details,
      telegramMessage: telegramText,
      timestamp: new Date().toISOString()
    }
  });

  // 3. Dispatch to Telegram Bot API if configured
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (botToken && chatId) {
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: telegramText,
          parse_mode: "Markdown",
        }),
      });
    } catch (err) {
      console.warn("Telegram dispatch failed (offline or invalid token):", err);
    }
  }

  return record;
}

/**
 * Generate standard Tally ERP / TallyPrime XML Sales Vouchers for accounting sync.
 */
export function generateTallyXml(orders: ReturnType<typeof db.getAllOrders>): string {
  const xmlVouchers = orders.map((order) => {
    const dateFormatted = order.created_at.slice(0, 10).replace(/-/g, "");
    const amount = (order.amount_paise / 100).toFixed(2);
    return `
    <TALLYMESSAGE xmlns:UDF="TallyUDF">
      <VOUCHER VCHTYPE="Sales" ACTION="Create">
        <DATE>${dateFormatted}</DATE>
        <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
        <VOUCHERNUMBER>${order.order_number}</VOUCHERNUMBER>
        <PARTYLEDGERNAME>Online Student Sales</PARTYLEDGERNAME>
        <NARRATION>Book Agent Order: ${order.user_email} via ${order.provider}</NARRATION>
        <ALLLEDGERENTRIES.LIST>
          <LEDGERNAME>Online Student Sales</LEDGERNAME>
          <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
          <AMOUNT>-${amount}</AMOUNT>
        </ALLLEDGERENTRIES.LIST>
        <ALLLEDGERENTRIES.LIST>
          <LEDGERNAME>Digital Study Material Sales</LEDGERNAME>
          <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
          <AMOUNT>${amount}</AMOUNT>
        </ALLLEDGERENTRIES.LIST>
      </VOUCHER>
    </TALLYMESSAGE>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
      </REQUESTDESC>
      <REQUESTDATA>
        ${xmlVouchers}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
}
