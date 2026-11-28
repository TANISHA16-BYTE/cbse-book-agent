import { Resend } from "resend";

export async function sendOrderEmail(email: string, orderId: string, amountPaise: number) {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.ORDER_EMAIL_FROM || "orders@bookagent.in";
  if (!apiKey) {
    console.log("[Local Email Dev] Order confirmation logged for:", email, "Order:", orderId);
    return false;
  }

  const resend = new Resend(apiKey);
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2,
  }).format(amountPaise / 100);

  const result = await resend.emails.send({
    from: sender,
    to: email,
    subject: "Your Book Agent order is confirmed",
    html: `<main style="font-family:Arial,sans-serif;color:#3b1023;max-width:560px;margin:auto"><h1>Picture abhi baaki hai!</h1><p>Your Book Agent payment has been verified.</p><p><b>Order:</b> ${orderId}</p><p><b>Paid:</b> ${amount}</p><p>Your purchased study material is available in your account.</p><p><a href="${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/account">Open my library</a></p></main>`,
  });
  if (result.error) {
    console.error("Order confirmation email failed:", result.error.message);
    return false;
  }
  return true;
}

export async function sendOutboundMarketingEmail(options: {
  to: string;
  name: string;
  subject: string;
  bodyText: string;
  ctaText?: string;
  ctaUrl?: string;
}): Promise<{ delivered: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.ORDER_EMAIL_FROM || "mentor@bookagent.in";

  if (!apiKey) {
    console.log(`[Outbound Email Agent - Local Mode]
To: ${options.to} (${options.name})
Subject: ${options.subject}
(Set RESEND_API_KEY & ORDER_EMAIL_FROM in .env.local to deliver to real inbox)`);
    return { delivered: false, reason: "RESEND_API_KEY_NOT_CONFIGURED" };
  }

  try {
    const resend = new Resend(apiKey);
    const html = `
      <div style="background-color:#fbf7ee;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#3b1023">
        <div style="max-width:540px;margin:0 auto;background:#fffdf8;border:2px solid #e3d6c6;border-radius:18px;padding:28px 24px;box-shadow:0 4px 12px rgba(59,16,35,0.06)">
          <div style="border-bottom:2px dashed #e3d6c6;padding-bottom:14px;margin-bottom:18px">
            <span style="font-size:20px;font-weight:bold;color:#3b1023">📚 book agent.</span>
            <span style="background:#f2e6d6;color:#6e1f3d;font-size:11px;font-weight:bold;padding:4px 10px;border-radius:12px;text-transform:uppercase;margin-left:12px">CBSE Class 10 Mentor</span>
          </div>

          <h2 style="font-size:18px;color:#3b1023;margin:0 0 16px;line-height:1.4">${options.subject}</h2>

          <div style="font-size:14px;line-height:1.7;color:#4a2b37;white-space:pre-line;margin-bottom:24px">
            ${options.bodyText}
          </div>

          ${options.ctaUrl ? `
            <div style="text-align:center;margin:28px 0 20px">
              <a href="${options.ctaUrl}" style="background-color:#6e1f3d;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:bold;font-size:13px;display:inline-block">
                ${options.ctaText || "Check It Out →"}
              </a>
            </div>
          ` : ""}

          <div style="border-top:1px solid #eee5d9;padding-top:16px;margin-top:20px;font-size:11px;color:#8c717b;text-align:center">
            P.S. Yeh message aapki 10th board prep ko halka-phulka aur high-scoring banane ke liye bheja gaya hai. Best of luck! 🎯
          </div>
        </div>
      </div>
    `;

    const result = await resend.emails.send({
      from: sender,
      to: options.to,
      subject: options.subject,
      html,
    });

    if (result.error) {
      console.error("Resend delivery failed:", result.error.message);
      return { delivered: false, reason: result.error.message };
    }
    return { delivered: true };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("Outbound email dispatch error:", errorMsg);
    return { delivered: false, reason: errorMsg };
  }
}
