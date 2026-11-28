"use client";

import { useState } from "react";
import { Send, Download, CheckCircle, LoaderCircle } from "lucide-react";

export default function TellyActionsClient() {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function sendTestAlert() {
    setBusy(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/telly/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Admin Test Alert: Telly Connection Verified!",
          userEmail: "admin@bookagent.in",
          details: {
            message: "All backend requests are now actively streaming to Telly & Telegram.",
            timestamp: new Date().toISOString(),
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg("✓ Test alert successfully broadcasted to Telly!");
        window.location.reload();
      } else {
        setStatusMsg("Alert broadcast failed.");
      }
    } catch {
      setStatusMsg("Network error sending alert.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div>
        <h3 className="text-xs font-bold text-[#3b1023]">Quick Telly Actions</h3>
        <p className="text-[11px] text-[#765e68]">
          Test real-time alert dispatch to your Telegram bot or generate accounting vouchers.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={sendTestAlert}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#6e1f3d] px-4 py-2 text-xs font-bold text-white hover:bg-[#54152e] transition cursor-pointer disabled:opacity-50"
        >
          {busy ? <LoaderCircle size={13} className="animate-spin" /> : <Send size={13} />}
          Test Telegram Alert
        </button>

        <a
          href="/api/tally/sales-vouchers"
          download="tally-sales-vouchers.xml"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#d9bc98] bg-[#fbf5ee] px-4 py-2 text-xs font-bold text-[#3b1023] hover:bg-[#f0e2d0] transition cursor-pointer"
        >
          <Download size={13} className="text-[#a77a51]" />
          Export Tally XML
        </a>
      </div>

      {statusMsg && (
        <div className="w-full text-xs font-semibold text-[#286746] flex items-center gap-1.5">
          <CheckCircle size={14} /> {statusMsg}
        </div>
      )}
    </div>
  );
}
