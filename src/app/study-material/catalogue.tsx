"use client";
import ScrollMarginMeme from "@/components/scroll-margin-meme";
import PaymentModal from "@/components/payment-modal";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Info, ShoppingBag, Sparkles } from "lucide-react";

type Book = {
  id: string;
  slug: string | null;
  is_demo: boolean;
  title: string;
  author: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  cover_url: string | null;
  category: string;
};
type CartItem = { bookId: string; quantity: number };
type CreateOrderResult = {
  success?: boolean;
  error?: string;
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  testMode?: boolean;
};
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function Catalogue() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadBooks() {
      try {
        const response = await fetch("/api/books?limit=48", { cache: "no-store" });
        const result = await response.json() as { success?: boolean; data?: Book[]; error?: string };
        if (!response.ok || !result.success) throw new Error(result.error || "Catalogue unavailable.");
        const loadedBooks = result.data || [];
        if (active) {
          setBooks(loadedBooks);

          try {
            const raw = window.sessionStorage.getItem("book-agent-pending-checkout-v1");
            if (raw) {
              const pending = JSON.parse(raw) as Array<{ slug?: string; quantity?: number }>;
              const nextCart: CartItem[] = [];

              for (const item of pending) {
                const match = loadedBooks.find((book) => book.slug === item.slug);

                if (match) {
                  nextCart.push({
                    bookId: match.id,
                    quantity: Math.min(10, Math.max(1, Number(item.quantity) || 1)),
                  });
                }
              }

              if (nextCart.length > 0) {
                setCart(nextCart);
                window.sessionStorage.removeItem("book-agent-pending-checkout-v1");
              }
            }
          } catch {
            console.warn("Could not restore the homepage cart.");
          }
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Catalogue unavailable.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadBooks();
    return () => { active = false; };
  }, []);

  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const total = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => {
      const book = books.find((entry) => entry.id === item.bookId);
      return sum + Math.round(Number(book?.price || 0) * 100) * item.quantity;
    }, 0);
    const quantityFor = (slug: string) => {
      const book = books.find((entry) => entry.slug === slug);
      return book ? cart.find((item) => item.bookId === book.id)?.quantity || 0 : 0;
    };
    const bundleCount = Math.min(
      quantityFor("pyq"), quantityFor("repeated"),
      quantityFor("important"), quantityFor("guide"),
    );
    return (subtotal - bundleCount * 2700) / 100;
  }, [books, cart]);

  function add(bookId: string) {
    setCart((current) => {
      const existing = current.find((item) => item.bookId === bookId);
      if (existing) return current.map((item) => item.bookId === bookId
        ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item);
      return [...current, { bookId, quantity: 1 }];
    });
  }

  function remove(bookId: string) {
    setCart((current) => current.map((item) => item.bookId === bookId
      ? { ...item, quantity: item.quantity - 1 } : item).filter((item) => item.quantity > 0));
  }

  // Live Razorpay checkout fallback
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async function checkout() {
    if (busy || !cart.length) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      });
      const result = await response.json() as CreateOrderResult;
      if (!response.ok || !result.success) {
        if (response.status === 401) {
          router.push("/login?next=/study-material");
          return;
        }
        if (response.status === 503) {
          setPaymentModalOpen(true);
          setBusy(false);
          return;
        }
        throw new Error(result.error || "Checkout could not start.");
      }
      if (!window.Razorpay) throw new Error("Payment checkout is not ready. Refresh and retry.");

      const payment = new window.Razorpay({
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: "Book Agent",
        description: result.testMode ? "Book Agent test payment — no real charge" : "Class 10 study materials",
        order_id: result.razorpayOrderId,
        config: {
          display: {
            blocks: {
              book_agent_all_methods: {
                name: "All payment methods",
                instruments: [
                  { method: "upi" },
                  { method: "card" },
                  { method: "netbanking" },
                  { method: "wallet" },
                ],
              },
            },
            sequence: ["block.book_agent_all_methods"],
            preferences: { show_default_blocks: false },
          },
        },
        theme: { color: "#6e1f3d" },
        handler: async (payload: Record<string, string>) => {
          const verifyResponse = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: result.orderId,
              razorpay_order_id: payload.razorpay_order_id,
              razorpay_payment_id: payload.razorpay_payment_id,
              razorpay_signature: payload.razorpay_signature,
            }),
          });
          const verified = await verifyResponse.json() as { success?: boolean; error?: string };
          if (!verifyResponse.ok || !verified.success) {
            setError(verified.error || "Payment confirmation is pending. Please check My Account before retrying.");
            setBusy(false);
            return;
          }
          router.push("/account?payment=success");
          router.refresh();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      payment.open();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout failed.");
      setBusy(false);
    }
  }

  async function simulateCheckout() {
    if (busy || !cart.length) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      });
      const result = await response.json() as { success?: boolean; error?: string; orderId?: string };
      if (!response.ok || !result.success) {
        if (response.status === 401) {
          router.push("/login?next=/study-material");
          return;
        }
        throw new Error(result.error || "Simulation failed.");
      }
      router.push("/account?payment=success&simulated=true");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Simulation failed.");
      setBusy(false);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <main className="min-h-screen bg-[#f7f2ea] px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <header className="flex items-center justify-between border-b border-[#e3d6c6] pb-6">
            <Link href="/" className="inline-flex items-center gap-2 font-serif text-2xl font-bold text-[#3b1023]">
              <ArrowLeft size={18} className="text-[#6e1f3d]" /> book agent.
            </Link>
            <div className="flex items-center gap-4 text-xs">
              <Link href="/free-resources" className="font-semibold text-[#6e1f3d] hover:underline">
                Free Samples
              </Link>
              <Link href="/about" className="font-semibold text-[#6e1f3d] hover:underline">
                About
              </Link>
              <Link href="/account" className="rounded-full bg-[#6e1f3d] px-4 py-2 font-bold text-white hover:bg-[#53172e] transition">
                My Account
              </Link>
            </div>
          </header>

          <section className="py-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d9bc98] bg-[#f2e6d6] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6e1f3d]">
              <Sparkles size={13} /> CBSE Class 10 Catalogue
            </div>
            <h1 className="mt-3 font-serif text-4xl font-semibold text-[#3b1023] sm:text-5xl">
              Your next smart study move.
            </h1>
            <div className="grid lg:grid-cols-[1.2fr_.8fr] items-center gap-8 mt-4">
              <div>
                <p className="max-w-2xl text-sm leading-7 text-[#765e68]">
                  Browse the handcrafted Book Agent collection. Four comprehensive digital PDF resources designed to help you prepare, revise, and strategise for CBSE Class 10 board exams without panic.
                </p>
                <div className="mt-4 inline-block rotate-[-1deg] rounded-lg border border-amber-300 bg-amber-100/80 px-3.5 py-1.5 text-xs text-[#5c2438]">
                  <span className="font-hand text-base font-bold text-[#752038]">✎ Note: </span>
                  Har resource mein official marking schemes & topper hints include kiye gaye hain.
                </div>
              </div>

              {/* Natural Scroll Meme #1: Taped in side margin */}
              <div className="flex justify-center lg:justify-end">
                <ScrollMarginMeme
                  src="/memes/cat-1.jpg"
                  alt="Smart Prep Meme"
                  handwrittenNote="Topper buying 5 guides vs me with 1 kit 😎"
                  tag="SMART PREP"
                  rotation={2}
                  side="right"
                />
              </div>
            </div>
          </section>

          {loading && <p className="rounded-2xl bg-white p-6 text-sm text-[#765e68]">Loading study materials...</p>}
          {!loading && error && books.length === 0 && <p role="alert" className="rounded-2xl bg-amber-50 p-6 text-sm text-amber-900">{error}</p>}
          {!loading && !error && books.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#c8b6a4] bg-[#fffdf8] p-10 text-center">
              <BookOpen className="mx-auto text-[#6e1f3d]" size={34}/>
              <h2 className="mt-4 font-serif text-2xl text-[#3b1023]">The shelves are getting ready.</h2>
              <p className="mt-2 text-sm text-[#765e68]">No active products have been published yet.</p>
            </div>
          )}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {books.map((book) => {
              const quantity = cart.find((item) => item.bookId === book.id)?.quantity || 0;
              return (
                <article key={book.id} className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] shadow-sm hover:shadow-md transition">
                  <div className="flex h-44 items-center justify-center bg-gradient-to-br from-[#6e1f3d] to-[#3b1023] p-6 text-center text-white relative">
                    {book.slug && (
                      <span className="absolute top-3 right-3 rounded-full bg-white/20 px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white backdrop-blur">
                        Class 10
                      </span>
                    )}
                    <div>
                      <BookOpen className="mx-auto mb-2 text-[#d9bc98]" size={26}/>
                      <h2 className="font-serif text-xl font-bold leading-tight">{book.title}</h2>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      {book.is_demo && (
                        <span className="mb-2 inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-900">
                          Demo PDF · Test Mode
                        </span>
                      )}
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#a17b58]">{book.category}</p>
                      <p className="mt-2 min-h-12 text-xs leading-5 text-[#765e68]">
                        {book.description || "A Book Agent digital study resource."}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#f0e6da]">
                      <div className="flex items-center justify-between">
                        <strong className="font-serif text-2xl text-[#3b1023]">₹{Number(book.price).toFixed(0)}</strong>
                        {book.slug && (
                          <Link href={`/study-material/${book.slug}`} className="text-xs font-semibold text-[#6e1f3d] hover:underline">
                            View Guide →
                          </Link>
                        )}
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => add(book.id)}
                          className="flex-1 rounded-full bg-[#6e1f3d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#53172e] transition"
                        >
                          Add to cart
                        </button>
                        {quantity > 0 && (
                          <button
                            type="button"
                            onClick={() => remove(book.id)}
                            className="rounded-full border border-[#e3d6c6] px-3.5 py-2.5 text-xs font-bold text-[#6e1f3d] hover:bg-[#fbf5ee]"
                          >
                            − {quantity}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Natural Scroll Memes #2 & #3: Mid-page study desk marginalia */}
          <div className="my-12 grid gap-8 sm:grid-cols-2 max-w-4xl mx-auto">
            <ScrollMarginMeme
              src="/memes/cat-2.jpg"
              alt="Book Overload Meme"
              handwrittenNote="10 heavy reference books dekh ke mera reaction 📚"
              tag="BOOK OVERLOAD"
              rotation={-2}
              side="left"
            />
            <ScrollMarginMeme
              src="/memes/cat-3.jpg"
              alt="Kaleen Bhaiya Wisdom"
              handwrittenNote="Bohot bada sankat hai, par kit se nikal lenge 👑"
              tag="KALEEN BHAIYA"
              rotation={1.8}
              side="right"
            />
          </div>

          {/* Bundle Upsell Handcrafted Banner */}
          <div className="washi-tape-top my-10 rounded-3xl border-2 border-[#dfcfbe] bg-[#fffefb] p-7 sm:p-9 shadow-md flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="stamp-badge text-[#752038]">★ BEST HANDCRAFTED VALUE</span>
              <h3 className="mt-2 font-serif text-2xl font-bold text-[#3b1023]">Complete Class 10 Board Kit (All 4 Resources)</h3>
              <p className="mt-1 text-xs text-[#765e68]">PYQs + Most Repeated Topics + Important Questions + 30-Day Board Strategy Guide.</p>
              <p className="mt-2 font-hand text-lg text-[#245e3c]">⤷ Individual ₹186 ➔ Combo only ₹159 (Save ₹27 instantly!)</p>
            </div>
            <div className="flex items-center gap-4">
              <ScrollMarginMeme
                src="/memes/cat-4.jpg"
                alt="Doge Smart Prep Meme"
                handwrittenNote="Much simple, very 95% marks, such ease 🐶"
                tag="STUDY SMARTER"
                rotation={-1.5}
                side="right"
              />
            </div>
          </div>

          {itemCount > 0 && (
            <aside className="fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#d9bc98] bg-[#fffdf8] p-4 shadow-2xl sm:px-6">
              <div>
                <p className="text-xs font-bold text-[#3b1023]">
                  <ShoppingBag className="mr-2 inline" size={16}/>
                  {itemCount} item(s) in study bag
                </p>
                <p className="mt-0.5 font-serif text-2xl font-bold text-[#6e1f3d]">₹{total.toFixed(2)}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#6e1f3d] px-7 py-3.5 text-xs font-bold text-white shadow hover:bg-[#53172e] transition cursor-pointer"
                >
                  Proceed to Payment (UPI / Card / Netbanking)
                  <ArrowRight size={15}/>
                </button>

                <button
                  type="button"
                  onClick={simulateCheckout}
                  disabled={busy}
                  title="Test purchase instantly in 1-click"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d9bc98] bg-[#fbf5ee] px-5 py-3.5 text-xs font-bold text-[#3b1023] hover:bg-[#f0e2d0] transition shadow-xs"
                >
                  <Sparkles size={14} className="text-[#a77a51]" />
                  1-Click Fast Checkout
                </button>
              </div>
            </aside>
          )}

          {error && books.length > 0 && (
            <div role="alert" className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950 flex items-start gap-3">
              <Info size={18} className="shrink-0 text-amber-700 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Notice</p>
                <p>{error}</p>
              </div>
            </div>
          )}
        </div>
            <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        items={cart}
        amount={total}
      />
      
    </main>
  </>
  );
}
