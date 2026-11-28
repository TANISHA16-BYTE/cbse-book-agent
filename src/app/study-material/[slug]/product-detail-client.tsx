"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Download, ShoppingBag, ArrowRight } from "lucide-react";

interface ProductDetailClientProps {
  slug: string;
  title: string;
  price: number;
}

const DEMO_PDF_MAP: Record<string, string> = {
  pyq: "/demo-materials/pyq-demo.pdf",
  repeated: "/demo-materials/repeated-topics-demo.pdf",
  important: "/demo-materials/important-questions-demo.pdf",
  guide: "/demo-materials/board-exam-guide-demo.pdf",
};

export default function ProductDetailClient({ slug, title, price }: ProductDetailClientProps) {
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const demoPdf = DEMO_PDF_MAP[slug] || "/demo-materials/pyq-demo.pdf";

  function handleAddToCart() {
    try {
      const saved = window.localStorage.getItem("book-agent-cart-v1");
      const currentCart: Record<string, number> = saved ? JSON.parse(saved) : {};
      currentCart[slug] = (currentCart[slug] || 0) + 1;
      window.localStorage.setItem("book-agent-cart-v1", JSON.stringify(currentCart));
      window.dispatchEvent(new Event("book-agent-cart-updated"));
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    } catch {
      console.warn("Could not save to local cart");
    }
  }

  function handleBuyNow() {
    try {
      window.sessionStorage.setItem(
        "book-agent-pending-checkout-v1",
        JSON.stringify([{ slug, quantity: 1 }])
      );
    } catch {
      // storage fallback
    }
    router.push("/study-material");
  }

  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#6e1f3d] px-6 py-3.5 text-xs font-bold tracking-wide text-white shadow-md hover:bg-[#53172e] transition"
        >
          {added ? (
            <>
              <Check size={16} className="text-emerald-300" /> Added to Cart!
            </>
          ) : (
            <>
              <ShoppingBag size={16} /> Add to Cart (₹{price})
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d9bc98] px-6 py-3.5 text-xs font-bold tracking-wide text-[#3b1023] hover:bg-[#cca97f] transition shadow-sm"
        >
          Buy Now <ArrowRight size={15} />
        </button>

        <a
          href={demoPdf}
          download
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e3d6c6] bg-white px-5 py-3.5 text-xs font-semibold text-[#6e1f3d] hover:bg-[#fbf5ee] transition"
        >
          <Download size={15} /> Free Sample
        </a>
      </div>

      {added && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 animate-in fade-in duration-200">
          <span>✓ <strong>{title}</strong> added to your study bag.</span>
          <button
            type="button"
            onClick={() => router.push("/study-material")}
            className="font-bold underline ml-2"
          >
            Go to Checkout →
          </button>
        </div>
      )}
    </div>
  );
}
