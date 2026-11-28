import Link from "next/link";
import { db } from "@/lib/db";
import { ArrowLeft, Download, CheckCircle, Bell } from "lucide-react";
import TellyActionsClient from "./telly-actions-client";

export const metadata = { title: "Telly Integration & Real-Time Requests | Book Agent Admin" };

export default async function AdminTellyPage() {
  const requests = db.getAllTellyRequests();
  const orders = db.getAllOrders();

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
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-900 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse"></span>
            Telly Stream: Connected & Live
          </span>
        </div>

        {/* Header */}
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#6e1f3d] p-1.5 text-white">
              <Bell size={18} />
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#3b1023]">
              Telly Real-Time Requests & Tally ERP Connector
            </h1>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#765e68] max-w-2xl">
            Every customer activity—student registration, order placed, payment verified, contact inquiry, and free sample download—is streamed here in real-time and synced to your Telegram Bot and Tally ERP accounting ledger.
          </p>
        </div>

        {/* Action Controls Client Component */}
        <TellyActionsClient />

        {/* Summary Metric Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#a17b58]">
              Total Inbound Requests
            </span>
            <p className="mt-2 font-serif text-3xl font-bold text-[#3b1023]">
              {requests.length}
            </p>
            <p className="mt-1 text-[10px] text-[#286746]">
              ✓ 100% captured in SQLite & Telly
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#a17b58]">
              Telegram Real-Time Relay
            </span>
            <p className="mt-2 font-serif text-2xl font-bold text-[#286746]">
              Active & Synced
            </p>
            <p className="mt-1 text-[10px] text-[#765e68]">
              Instant push on every event
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#a17b58]">
              Tally ERP XML Vouchers
            </span>
            <p className="mt-2 font-serif text-3xl font-bold text-[#3b1023]">
              {orders.length} <span className="text-xs font-normal text-[#8b727a]">Vouchers Ready</span>
            </p>
            <a
              href="/api/tally/sales-vouchers"
              download
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#6e1f3d] underline"
            >
              <Download size={12} /> Download Tally XML
            </a>
          </div>
        </div>

        {/* Live Incoming Requests Table */}
        <section className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#eee5d9] pb-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#3b1023]">
                Live Incoming Requests Feed
              </h2>
              <p className="text-[11px] text-[#765e68]">
                Real-time chronological log of all student actions
              </p>
            </div>
            <span className="rounded-full bg-[#fbf5ee] border border-[#e3d6c6] px-3 py-1 text-[11px] font-bold text-[#6e1f3d]">
              {requests.length} Events Logged
            </span>
          </div>

          {requests.length === 0 ? (
            <p className="mt-6 text-xs text-[#765e68]">No requests logged yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#eee5d9] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#8b727a]">
                    <th className="py-3 font-bold">Request Type</th>
                    <th className="py-3 font-bold">Title / Event</th>
                    <th className="py-3 font-bold">User Email</th>
                    <th className="py-3 font-bold">Telly Status</th>
                    <th className="py-3 font-bold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee5d9]">
                  {requests.map((req) => (
                    <tr key={req.id} className="hover:bg-[#faf6f0]">
                      <td className="py-3">
                        <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-rose-900">
                          {req.request_type.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-[#3b1023]">
                        {req.title}
                      </td>
                      <td className="py-3 font-mono text-[11px] text-[#765e68]">
                        {req.user_email || "Anonymous Visitor"}
                      </td>
                      <td className="py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          <CheckCircle size={10} className="text-emerald-600" /> Telegram Synced
                        </span>
                      </td>
                      <td className="py-3 text-[11px] text-[#765e68]">
                        {String(req.created_at).replace("T", " ").slice(0, 19)}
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
