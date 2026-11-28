import Link from "next/link";
import { db } from "@/lib/db";
import { ZOMATO_STYLE_TEMPLATES } from "@/lib/services/cloud-agent";
import { ArrowLeft, Bot, Sparkles, CheckCircle, Flame } from "lucide-react";
import CloudAgentActionsClient from "./cloud-agent-actions-client";

export const metadata = { title: "Cloud Agent | Zomato-Style Quirky Motivations" };

export default async function AdminCloudAgentPage() {
  const registrations = db.getAllRegistrations();
  const messages = db.getAllCloudAgentMessages();

  return (
    <main className="min-h-screen bg-[#f7f2ea] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between border-b border-[#e3d6c6] pb-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6e1f3d] hover:underline"
          >
            <ArrowLeft size={14} /> Back to Admin Console
          </Link>
          <span className="rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold text-rose-900 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-600 animate-ping"></span>
            Cloud Agent Active: Autonomous Humor Dispatch
          </span>
        </div>

        {/* Header */}
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#6e1f3d] p-1.5 text-white">
              <Bot size={18} />
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#3b1023]">
              Cloud Agent: Zomato-Style Quirky Study Motivations
            </h1>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#765e68] max-w-2xl">
            When students register on Book Agent, this Cloud Agent automatically pings them with hilarious, deeply relatable, Zomato-style study reminders. Natural, human, funny, and uniquely crafted for Class 10 board students.
          </p>
        </div>

        {/* Trigger Controls Client Component */}
        <CloudAgentActionsClient />

        {/* Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#a17b58]">
              Active Subscribers
            </span>
            <p className="mt-2 font-serif text-3xl font-bold text-[#3b1023]">
              {registrations.length}
            </p>
            <p className="mt-1 text-[10px] text-[#286746]">
              ✓ Enrolled for witty study reminders
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#a17b58]">
              Humorous Messages Delivered
            </span>
            <p className="mt-2 font-serif text-3xl font-bold text-[#6e1f3d]">
              {messages.length}
            </p>
            <p className="mt-1 text-[10px] text-[#765e68]">
              Zomato-style push & email alerts
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#a17b58]">
              Humor Templates Available
            </span>
            <p className="mt-2 font-serif text-3xl font-bold text-[#3b1023]">
              {ZOMATO_STYLE_TEMPLATES.length} <span className="text-xs font-normal text-[#8b727a]">Curated Scripts</span>
            </p>
            <p className="mt-1 text-[10px] text-[#765e68]">
              Sharma Ji, Biryani & Exam Jugad
            </p>
          </div>
        </div>

        {/* Available Zomato-Style Humor Templates Preview */}
        <section className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-6 sm:p-8 shadow-sm">
          <div className="border-b border-[#eee5d9] pb-4">
            <h2 className="font-serif text-xl font-bold text-[#3b1023] flex items-center gap-2">
              <Sparkles size={18} className="text-amber-600" />
              Cloud Agent Humor Scripts (Zomato-Style Library)
            </h2>
            <p className="text-[11px] text-[#765e68]">
              These are the natural, hilarious notifications dispatched to registered students
            </p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {ZOMATO_STYLE_TEMPLATES.map((tmpl, idx) => (
              <div key={idx} className="rounded-2xl border border-[#e3d6c6] bg-[#fbf5ee] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[9px] font-extrabold uppercase text-rose-900">
                    {tmpl.category}
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 flex items-center gap-1">
                    <Flame size={11} className="text-amber-600" /> 100% Relatable
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[#3b1023]">
                  {tmpl.subject}
                </h4>
                <p className="text-[11px] leading-relaxed text-[#765e68] italic">
                  &ldquo;{tmpl.body}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Chronological Log of Sent Messages */}
        <section className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#eee5d9] pb-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#3b1023]">
                Recent Dispatched Messages Log
              </h2>
              <p className="text-[11px] text-[#765e68]">
                Real-time record of motivational messages delivered to students
              </p>
            </div>
            <span className="rounded-full bg-[#fbf5ee] border border-[#e3d6c6] px-3 py-1 text-[11px] font-bold text-[#6e1f3d]">
              {messages.length} Sent
            </span>
          </div>

          {messages.length === 0 ? (
            <p className="mt-6 text-xs text-[#765e68]">No messages sent yet. Use &ldquo;Trigger Instant Blast&rdquo; above.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#eee5d9] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#8b727a]">
                    <th className="py-3 font-bold">Recipient</th>
                    <th className="py-3 font-bold">Category</th>
                    <th className="py-3 font-bold">Subject / Punchline</th>
                    <th className="py-3 font-bold">Status</th>
                    <th className="py-3 font-bold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee5d9]">
                  {messages.map((m) => (
                    <tr key={m.id} className="hover:bg-[#faf6f0]">
                      <td className="py-3 font-bold text-[#3b1023]">
                        {m.recipient_name}
                        <span className="block text-[10px] font-mono font-normal text-[#8b727a]">{m.user_email}</span>
                      </td>
                      <td className="py-3">
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-900">
                          {m.humor_category}
                        </span>
                      </td>
                      <td className="py-3 text-[11px] text-[#4b2635] max-w-xs truncate" title={m.message_subject}>
                        {m.message_subject}
                      </td>
                      <td className="py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          <CheckCircle size={10} className="text-emerald-600" /> Delivered
                        </span>
                      </td>
                      <td className="py-3 text-[11px] text-[#765e68]">
                        {String(m.sent_at).replace("T", " ").slice(0, 19)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
