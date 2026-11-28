"use client";

import { useState } from "react";
import { CheckCircle, LoaderCircle, Sparkles, MessageSquareHeart } from "lucide-react";

export default function CloudAgentActionsClient() {
  const [busy, setBusy] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState("all");
  const [statusMsg, setStatusMsg] = useState("");

  async function triggerBlast() {
    setBusy(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/cloud-agent/blast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: selectedTheme === "all" ? undefined : selectedTheme,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg(`✓ Success: Dispatched funny Zomato-style messages to ${data.sentCount} students!`);
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setStatusMsg("Failed to dispatch broadcast.");
      }
    } catch {
      setStatusMsg("Network error dispatching broadcast.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div>
        <h3 className="text-xs font-bold text-[#3b1023] flex items-center gap-1.5">
          <MessageSquareHeart size={14} className="text-rose-600" />
          Autonomous Dispatch Controls
        </h3>
        <p className="text-[11px] text-[#765e68]">
          Send an instant humorous study reminder to all registered CBSE students right now.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={selectedTheme}
          onChange={(e) => setSelectedTheme(e.target.value)}
          className="rounded-full border border-[#d9bc98] bg-[#fbf5ee] px-3 py-2 text-xs font-semibold text-[#3b1023]"
        >
          <option value="all">🎲 Rotating Themes (Zomato Style)</option>
          <option value="Sharma Ji Ka Beta">🏃 Sharma Ji Ka Beta Panic</option>
          <option value="Zomato Witty">🍕 Zomato Samosa & Trigonometry</option>
          <option value="Midnight Snack">🔋 Midnight Maggi & Battery</option>
          <option value="Exam Hall Jugad">✍️ Exam Hall Jugad</option>
        </select>

        <button
          type="button"
          onClick={triggerBlast}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#6e1f3d] px-5 py-2 text-xs font-bold text-white hover:bg-[#54152e] transition cursor-pointer disabled:opacity-50"
        >
          {busy ? <LoaderCircle size={13} className="animate-spin" /> : <Sparkles size={13} />}
          Trigger Instant Humor Blast
        </button>
      </div>

      {statusMsg && (
        <div className="w-full text-xs font-semibold text-[#286746] flex items-center gap-1.5">
          <CheckCircle size={14} /> {statusMsg}
        </div>
      )}
    </div>
  );
}
