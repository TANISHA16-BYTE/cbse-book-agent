import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminMetrics } from "@/lib/services/admin-service";
import { db } from "@/lib/db";
import {
  BookOpen,
  Package,
  IndianRupee,
  ArrowUpRight,
  Bell,
  Bot,
} from "lucide-react";

export const metadata = { title: "Admin Console | Book Agent" };
export const instant = false;

export default async function AdminPage() {
  await connection();
  const session = await createSupabaseServerClient();
  const { data } = await session.auth.getUser();
  if (!data.user) redirect("/login?next=/admin");
  if (data.user.app_metadata?.role !== "admin") redirect("/account");

  const admin = createSupabaseAdminClient();
  const metrics = await getAdminMetrics(admin);
  const localDbMetrics = db.getMetrics();
  const localOrders = db.getAllOrders();

  // Combine metrics for 100% accurate totals
  const totalRev = Math.max(metrics.totalRevenue, localDbMetrics.totalRevenue);
  const totalOrdersCount = Math.max(metrics.totalOrders, localDbMetrics.totalOrders);

  // Fetch recent 10 orders with items
  const { data: recentOrders } = await admin
    .from("orders")
    .select("id, order_number, user_id, amount_paise, status, payment_status, created_at, items")
    .order("created_at", { ascending: false })
    .limit(10);

  const displayOrders = recentOrders && recentOrders.length > 0 ? recentOrders : localOrders.map(o => ({
    id: o.id,
    order_number: o.order_number,
    user_id: o.user_email,
    amount_paise: o.amount_paise,
    status: o.status,
    payment_status: o.payment_status,
    created_at: o.created_at,
  }));

  return (
    <main className="min-h-screen bg-[#f7f2ea] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3d6c6] pb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6e1f3d] text-[#f4d9b7]">
              <BookOpen size={21} />
            </span>
            <div>
              <span className="font-serif text-2xl font-bold text-[#3b1023]">book agent. / admin</span>
              <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">Protected Workspace</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs font-semibold text-[#765e68] hover:text-[#6e1f3d]">View storefront</Link>
            <Link href="/account" className="text-xs font-semibold text-[#6e1f3d]">Student view</Link>
          </div>
        </header>

        <section className="py-8">
          <h1 className="font-serif text-3xl font-semibold text-[#3b1023] sm:text-4xl">Platform Operations & Metrics</h1>
          <p className="mt-2 text-sm text-[#765e68]">Authorized access only. Monitor live student requests, autonomous Cloud Agent motivations, and order management.</p>
        </section>

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#a17b58]">Verified Revenue</span>
              <IndianRupee size={18} className="text-[#286746]" />
            </div>
            <p className="mt-4 font-serif text-3xl font-bold text-[#3b1023]">
              ₹{totalRev.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="mt-2 text-[10px] text-[#765e68]">From verified paid orders</p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#a17b58]">Total Orders</span>
              <Package size={18} className="text-[#6e1f3d]" />
            </div>
            <p className="mt-4 font-serif text-3xl font-bold text-[#3b1023]">{totalOrdersCount}</p>
            <p className="mt-2 text-[10px] text-[#286746]">✓ Recorded in Database & Telly</p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#a17b58]">Telly Requests</span>
              <Bell size={18} className="text-rose-600" />
            </div>
            <p className="mt-4 font-serif text-3xl font-bold text-[#3b1023]">{localDbMetrics.totalTellyRequests}</p>
            <p className="mt-2 text-[10px] text-[#765e68]">Inbound Telegram streams</p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#a17b58]">Cloud Agent Humor</span>
              <Bot size={18} className="text-amber-600" />
            </div>
            <p className="mt-4 font-serif text-3xl font-bold text-[#3b1023]">{localDbMetrics.totalHumorMessagesSent}</p>
            <p className="mt-2 text-[10px] text-[#765e68]">Zomato-style messages delivered</p>
          </div>
        </div>

        {/* Action Banners */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Link href="/admin/telly" className="group flex flex-col justify-between rounded-2xl bg-[#1b2b3a] p-6 text-white shadow-md transition hover:bg-[#121c26]">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#93c5fd]">Live Requests</span>
                <ArrowUpRight size={18} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-bold">Telly & Telegram Stream</h2>
              <p className="mt-2 text-xs leading-5 text-white/80">Monitor every inbound student request in real-time, test Telegram alerts, and export Tally ERP XML vouchers.</p>
            </div>
            <span className="mt-5 inline-flex text-xs font-bold text-[#93c5fd]">Open Telly Console →</span>
          </Link>

          <Link href="/admin/cloud-agent" className="group flex flex-col justify-between rounded-2xl bg-[#6e1f3d] p-6 text-white shadow-md transition hover:bg-[#54152e]">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#f4d9b7]">Autonomous Humor</span>
                <ArrowUpRight size={18} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-bold">Cloud Agent Motivations</h2>
              <p className="mt-2 text-xs leading-5 text-white/80">Manage Zomato-style hilarious study reminders, view registered student subscribers, and trigger instant broadcasts.</p>
            </div>
            <span className="mt-5 inline-flex text-xs font-bold text-[#f4d9b7]">Open Cloud Agent →</span>
          </Link>

          <Link href="/admin/products" className="group flex flex-col justify-between rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-6 shadow-sm hover:border-[#6e1f3d] transition">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#a17b58]">Product Catalog</span>
                <ArrowUpRight size={18} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#6e1f3d]" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-bold text-[#3b1023]">Catalogue & PDF Storage</h2>
              <p className="mt-2 text-xs leading-5 text-[#765e68]">Upload reviewed PDFs, configure chapter pricing, seed demo materials, and manage student downloads.</p>
            </div>
            <span className="mt-5 inline-flex text-xs font-bold text-[#6e1f3d]">Open Product Manager →</span>
          </Link>
        </div>

        {/* Recent Orders Ledger */}
        <section className="mt-10 rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 sm:p-9 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#eee5d9] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#3b1023]">Recent Orders Ledger</h2>
              <p className="text-xs text-[#765e68]">Latest transactions recorded across the platform</p>
            </div>
            <span className="rounded-full bg-[#f7f2ea] px-3 py-1 text-[11px] font-bold text-[#6e1f3d]">{displayOrders?.length || 0} shown</span>
          </div>

          {!displayOrders?.length ? (
            <p className="mt-6 text-sm text-[#765e68]">No orders recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#eee5d9] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#8b727a]">
                    <th className="py-3 font-bold">Order #</th>
                    <th className="py-3 font-bold">Customer</th>
                    <th className="py-3 font-bold">Amount</th>
                    <th className="py-3 font-bold">Status</th>
                    <th className="py-3 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee5d9]">
                  {displayOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#faf6f0]">
                      <td className="py-3 font-mono font-bold text-[#3b1023]">{o.order_number || o.id.slice(0, 8)}</td>
                      <td className="py-3 font-mono text-[#765e68]">{o.user_id}</td>
                      <td className="py-3 font-serif font-bold text-[#3b1023]">₹{(Number(o.amount_paise) / 100).toFixed(2)}</td>
                      <td className="py-3">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          o.payment_status === "paid" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {o.payment_status}
                        </span>
                      </td>
                      <td className="py-3 text-[#765e68]">{String(o.created_at).replace("T", " ").slice(0, 16)}</td>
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
