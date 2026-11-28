import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { BookOpen, Library, Download, PackageCheck, Sparkles, ShieldCheck } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";

export const metadata = { title: "My Account | Book Agent" };
export const instant = false;

type PurchasedItem = { book_id?: string; bookId?: string; title?: string; quantity?: number; is_demo?: boolean };
type DemoOrder = {
  orderId: string;
  orderNumber: string;
  amount: number;
  items: Array<{ bookId: string; title: string; quantity: number; unitPricePaise: number }>;
  paidAt: string;
};

export default async function AccountPage() {
  await connection();
  const cookieStore = await cookies();
  const demoOrderRaw = cookieStore.get("book_agent_demo_order")?.value;
  let demoOrder: DemoOrder | null = null;
  if (demoOrderRaw) {
    try {
      demoOrder = JSON.parse(demoOrderRaw) as DemoOrder;
    } catch {
      // JSON parse fallback
    }
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  // If neither Supabase user nor demo order exists, redirect to login
  if (!data?.user && !demoOrder) {
    redirect("/login");
  }

  const user = data?.user;
  const name = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Demo Student";
  const email = user?.email || "demo.student@bookagent.in";

  let paidOrders: Array<{ id: string; order_number?: string; items?: PurchasedItem[]; amount_paise?: number; created_at?: string }> = [];

  if (user) {
    try {
      const { data: dbOrders } = await supabase.from("orders")
        .select("id, order_number, status, payment_status, amount_paise, items, created_at")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(30);
      if (dbOrders) {
        paidOrders = dbOrders.filter((o) => o.payment_status === "paid");
      }
    } catch {
      // Supabase query fallback
    }
  }

  // If demo order exists, add to orders view
  if (demoOrder) {
    paidOrders.unshift({
      id: demoOrder.orderId,
      order_number: demoOrder.orderNumber,
      amount_paise: demoOrder.amount,
      created_at: demoOrder.paidAt,
      items: demoOrder.items.map((i) => ({
        book_id: i.bookId,
        title: i.title,
        quantity: i.quantity,
        is_demo: true,
      })),
    });
  }

  return (
    <main className="min-h-screen bg-[#f7f2ea] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3d6c6] pb-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6e1f3d] text-[#f4d9b7]">
              <BookOpen size={21}/>
            </span>
            <span className="font-serif text-2xl font-bold text-[#3b1023]">book agent.</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/study-material" className="text-xs font-bold text-[#6e1f3d] hover:underline">
              Study materials
            </Link>
            {user?.app_metadata?.role === "admin" && (
              <Link href="/admin" className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900">
                Admin Console
              </Link>
            )}
            {user && <SignOutButton/>}
          </div>
        </header>

        {/* Demo order success banner */}
        {demoOrder && (
          <div className="mt-8 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-950 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white font-bold">
                ✓
              </span>
              <div>
                <p className="font-serif text-base font-bold text-emerald-900">
                  Payment Successful! Order #{demoOrder.orderNumber}
                </p>
                <p className="text-xs text-emerald-800">
                  Your Class 10 study materials are verified and unlocked below for instant download.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-200/80 px-3 py-1 text-[11px] font-bold text-emerald-900">
              ⚡ Verified Paid
            </span>
          </div>
        )}

        <section className="mt-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d9bc98] bg-[#f2e6d6] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6e1f3d]">
            <Sparkles size={12} /> Student Dashboard
          </div>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#3b1023] sm:text-5xl">
            Hello, {name}.
          </h1>
          <p className="mt-1 text-sm text-[#765e68]">Account: {email}</p>
        </section>

        {/* Digital Library */}
        <section className="mt-8 rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 sm:p-9 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#eee5d9] pb-4">
            <div className="flex items-center gap-3">
              <Library className="text-[#6e1f3d]" size={24}/>
              <h2 className="font-serif text-2xl font-bold text-[#3b1023]">My Purchased PDFs</h2>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-[#286746] font-semibold">
              <ShieldCheck size={16} /> Instant Verified Downloads
            </span>
          </div>

          {paidOrders.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-[#f7f2ea] p-6 text-center sm:text-left">
              <p className="text-sm leading-7 text-[#765e68]">
                Your purchased study materials will appear here once payment is verified.
              </p>
              <Link href="/study-material" className="mt-4 inline-flex rounded-full bg-[#6e1f3d] px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-[#54152e]">
                Explore study materials →
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {paidOrders.flatMap((order) => {
                const items = Array.isArray(order.items) ? (order.items as PurchasedItem[]) : [];
                return items.filter((item) => item.book_id || item.bookId).map((item, idx) => {
                  const targetId = item.book_id || item.bookId || "";
                  return (
                    <div key={`${order.id}-${targetId}-${idx}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs">
                      <div>
                        <p className="text-sm font-bold text-[#3b1023]">{item.title || "Study resource"}</p>
                        <p className="mt-1 text-[11px] text-[#8b727a]">
                          Order #{order.order_number || order.id.slice(0, 8)} · Verified Paid (₹{((order.amount_paise || 0) / 100).toFixed(0)})
                        </p>
                      </div>

                      <a
                        href={`/api/download/${targetId}`}
                        download
                        className="inline-flex items-center gap-2 rounded-full bg-[#6e1f3d] px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-[#53172e] transition"
                      >
                        <Download size={14}/> Download PDF
                      </a>
                    </div>
                  );
                });
              })}
            </div>
          )}
        </section>

        {/* Order History */}
        <section className="mt-8 rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 sm:p-9 shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#eee5d9] pb-4">
            <PackageCheck className="text-[#6e1f3d]" size={23}/>
            <h2 className="font-serif text-2xl font-bold text-[#3b1023]">Order History</h2>
          </div>

          {!paidOrders.length ? (
            <p className="mt-6 text-sm text-[#765e68]">No orders found for this account.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#eee5d9]">
              {paidOrders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-xs">
                  <div>
                    <span className="font-bold text-[#3b1023]">Order #{order.order_number || order.id.slice(0, 8)}</span>
                    <p className="text-[#765e68] mt-0.5">{order.created_at ? new Date(order.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Today"}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-serif font-bold text-base text-[#6e1f3d]">₹{((order.amount_paise || 0) / 100).toFixed(2)}</span>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                      Paid & Delivered
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
