"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { BookOpen, Send, Check, Clock, HelpCircle, AlertCircle } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Order & Download Help");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatus(null);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json() as { success?: boolean; error?: string; message?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to send message.");
      }
      setStatus(data.message || "Message sent successfully!");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f2ea] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between border-b border-[#e3d6c6] pb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6e1f3d] text-[#f4d9b7]">
              <BookOpen size={18} />
            </span>
            <span className="font-serif text-2xl font-bold text-[#3b1023]">book agent.</span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-bold text-[#6e1f3d]">
            <Link href="/study-material">Catalogue</Link>
            <Link href="/account">My Account</Link>
          </div>
        </header>

        <section className="py-10 text-center sm:text-left">
          <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8b4560]">Support & Inquiries</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#3b1023] sm:text-4xl">How Can We Help You?</h1>
          <p className="mt-2 max-w-xl text-xs sm:text-sm text-[#765e68]">
            Have a question about CBSE Class 10 study materials, order confirmation, or digital PDF downloads? Reach out to our academic support team.
          </p>
        </section>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
          {/* Interactive Form */}
          <div className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 sm:p-9 shadow-sm">
            <h2 className="font-serif text-xl font-bold text-[#3b1023]">Send Us a Message</h2>
            <p className="mt-1 text-xs text-[#765e68]">We usually respond within 2-4 hours during study hours.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#3b1023]">Your Name *</label>
                <input
                  required
                  placeholder="e.g. Diya Sengupta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3b1023]">Email Address *</label>
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3b1023]">Inquiry Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
                >
                  <option value="Order & Download Help">Order & PDF Download Help</option>
                  <option value="Payment Gateway Discrepancy">Payment Gateway Discrepancy</option>
                  <option value="Study Kit Syllabus Questions">Study Kit Syllabus Question</option>
                  <option value="Parent / School Inquiry">Parent / Educator Inquiry</option>
                  <option value="General Feedback">General Feedback / Suggestion</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3b1023]">Message *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe your question or order number..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#e3d6c6] bg-white px-4 py-3 text-sm outline-none focus:border-[#6e1f3d]"
                />
              </div>

              {status && (
                <div className="flex items-center gap-2 rounded-xl bg-green-100 p-3 text-xs text-green-900">
                  <Check size={16} /> {status}
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-100 p-3 text-xs text-red-900">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1f3d] py-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#54152e] disabled:opacity-60"
              >
                <Send size={14} />
                {busy ? "Sending..." : "Submit Message"}
              </button>
            </form>
          </div>

          {/* Quick FAQ & Support Info */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-6 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4eade] text-[#6e1f3d]">
                <Clock size={18} />
              </span>
              <h3 className="mt-3 font-serif text-lg font-bold text-[#3b1023]">Support Hours</h3>
              <p className="mt-1 text-xs leading-5 text-[#765e68]">
                Monday – Saturday: 9:00 AM – 9:00 PM IST<br />
                Sunday & Pre-Board Weekends: Extended evening coverage.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-6 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4eade] text-[#6e1f3d]">
                <HelpCircle size={18} />
              </span>
              <h3 className="mt-3 font-serif text-lg font-bold text-[#3b1023]">Instant Answers</h3>
              <p className="mt-1 text-xs leading-5 text-[#765e68]">
                Already completed a payment? Check your <Link href="/account" className="font-bold text-[#6e1f3d] underline">Student Account Library</Link> for direct PDF downloads.
              </p>
            </div>

            <div className="rounded-2xl bg-[#3b1023] p-6 text-white shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#f4d9b7]">Study Tip</p>
              <h4 className="mt-2 font-serif text-base font-semibold">“Boards are coming. Panic is optional.”</h4>
              <p className="mt-1 text-xs leading-5 text-[#ead9ce]/80">
                If an exam question looks tough, take a deep breath and start by writing given parameters. You&apos;ve got this!
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
