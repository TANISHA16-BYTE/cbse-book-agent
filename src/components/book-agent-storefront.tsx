"use client";
import PaymentModal from "./payment-modal";
import ScrollMarginMeme from "./scroll-margin-meme";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check,
  ChevronDown, GraduationCap, Menu, Minus, Plus,
  ShieldCheck, ShoppingBag, Sparkles, Target, X, Zap, FileText,
  CheckCircle2
} from "lucide-react";

type Product = {
  id: string;
  number: string;
  title: string;
  short: string;
  description: string;
  price: number;
  label: string;
  stamp: string;
  icon: typeof BookOpen;
  gradient: string;
  accent: string;
  pages: string;
  handwrittenTip: string;
  details: string[];
  sample: string[];
};

const PRODUCTS: Product[] = [
  {
    id: "pyq",
    number: "01",
    title: "10 Years of Chapter-Wise PYQs",
    short: "Past papers. Present confidence.",
    description: "Pichle 10 saal ke authenticated board questions, arranged chapter by chapter with step marking schemes.",
    price: 59,
    label: "THE SECRET WEAPON",
    stamp: "★ 100% CBSE TRENDS",
    icon: BookOpen,
    gradient: "linear-gradient(145deg,#3b1023,#742b4b)",
    accent: "#f1d7b8",
    pages: "Chapter-Wise PDF Pack",
    handwrittenTip: "CBSE har saal 60% questions pichle 10 saal ke patterns se ghuma-fira ke hi poochta hai!",
    details: ["Chapter-wise question segregation", "Official step-by-step marking schemes", "Tricky numericals and proof solutions", "Zero random internet spam"],
    sample: ["Real exam patterns matter more than 500-page random question dumps.", "Pehle high-weightage chapters ke PYQs solve karo, phir weak spots revise karo.", "Har question ke saath CBSE year aur marks tag diye gaye hain."],
  },
  {
    id: "repeated",
    number: "02",
    title: "Most Repeated 30% Topics",
    short: "Spot the patterns. Study smarter.",
    description: "Poori 800-page book mat chaato! Sirf wahi 30% topics jahan se 80% board questions bante hain.",
    price: 49,
    label: "SMART 80/20 HACK",
    stamp: "★ HIGH WEIGHTAGE HACK",
    icon: Target,
    gradient: "linear-gradient(145deg,#334b48,#56766b)",
    accent: "#e8e7c9",
    pages: "Priority Revision Map",
    handwrittenTip: "Pure saal kuch nahi padha? Yeh 30% topics pehle master kar lo, 80+ marks pakke!",
    details: ["CBSE 10-year recurrence frequency indicators", "High-yield concept highlights & definitions", "Hand-drawn diagrams for quick memory", "Important theorem & chemical formula summaries"],
    sample: ["Repeated does not mean guesswork. It means high-probability conceptual core.", "Standard NCERT derivations pehle cover karo.", "Is guide ko print karke study table par paste kar lo."],
  },
  {
    id: "important",
    number: "03",
    title: "Important Questions & Step Marking",
    short: "Practice with a purpose.",
    description: "3-mark aur 5-mark model questions with step-by-step marking tricks taaki examiner aadhi galti par bhi marks na kaate.",
    price: 39,
    label: "STEP MARKS JUGAD",
    stamp: "★ 3 & 5 MARK SPECIAL",
    icon: Zap,
    gradient: "linear-gradient(145deg,#34456b,#526c9b)",
    accent: "#e4e9f5",
    pages: "Targeted Question Bank",
    handwrittenTip: "Answer thoda galat bhi ho, par steps proper hain toh CBSE examiner marks dene par majboor hai!",
    details: ["Focused 3-mark & 5-mark board question models", "Step allocation breakdown for every solution", "Common student pitfalls & silly mistake warnings", "NCERT exemplar problem highlights"],
    sample: ["LHS = RHS solve karte waqt standard identities explicitly mention karo.", "Science numericals mein formula, given data aur units ke 1.5 marks free ke hote hain.", "Attempt questions on paper before looking at the hints."],
  },
  {
    id: "guide",
    number: "04",
    title: "30-Day Exam Hall Strategy Guide",
    short: "A plan for the final stretch.",
    description: "15-minute question paper reading hack, rocket speed answer presentation aur stress-free 30-day timetable.",
    price: 39,
    label: "THE GAME PLAN",
    stamp: "★ TOPPER PRESENTATION",
    icon: GraduationCap,
    gradient: "linear-gradient(145deg,#8a6544,#b18b63)",
    accent: "#fff0d8",
    pages: "Strategy & Presentation Plan",
    handwrittenTip: "First 15 minutes mein paper scan karke OR choices lock kar lo. Panic zero ho jayega!",
    details: ["Realistic 30-day day-by-day revision framework", "Answer sheet margin & handwriting presentation tactics", "Exam-hall time management (section order guide)", "Night-before-exam mental calm checklist"],
    sample: ["Consistency beats 14-hour all-nighter cramming.", "Keep buffer time for solving 1 full sample paper in exam timing (10:30 AM - 1:30 PM).", "Don't compare your preparation speed with friends."],
  },
];

const FAQS = [
  {
    q: "Bhai sach bata, kya yeh padhke 95% aa sakte hain?",
    a: "Haan bilkul, par shart yeh hai ki tu sach mein questions practice karega! Book Agent koi jadoo ki chhadi ya paper leak nahi hai — yeh pichle 10 saal ke CBSE repeated trends aur toppers ki step marking ka asli smart jugad hai. Padhai tumhein karni hogi, par direction humari 100% sahi hogi!",
  },
  {
    q: "Complete Preparation Kit (₹159) mein kya-kya milta hai?",
    a: "Kit mein charon structured digital resources shaamil hain: 10 Years Chapter-Wise PYQs, Most Repeated 30% Topics, Important Questions with Step Marking, aur 30-Day Exam Hall Strategy Guide. Sab kuch ₹159 mein instant download ho jata hai.",
  },
  {
    q: "Papa ke card ya UPI se payment kar raha hu, safe hai na?",
    a: "100% bank-grade secure! Humara checkout direct Razorpay ke encrypted gateway se chalta hai. Hum koi card number, UPI PIN ya password store nahi karte. Payment hote hi turant verified receipt aur invoice generate hota hai.",
  },
  {
    q: "Payment karne ke baad PDFs kahan milengi?",
    a: "Payment complete hote hi screen par instant download button aa jayega, aur aapke 'My Account' library mein permanent save ho jayega. Aap phone, laptop ya tablet kisi se bhi kabhi bhi download aur print kar sakte ho.",
  },
  {
    q: "Agar payment ke time internet cut ho gaya ya koi issue aaya toh?",
    a: "Fikar not! Razorpay par transaction secure rehta hai. Agar payment kat gaya toh order automatically verify hokar account mein unlock ho jata hai. Saath hi aap humein WhatsApp ya email par ping kar sakte ho, 5 minute mein support resolve karega.",
  },
  {
    q: "Kya solutions aur step explanations bhi sath mein hain?",
    a: "Haanji! Sirf question papers ka dump nahi hai. Har standard question ke saath CBSE ki official marking scheme ke hisaab se step-by-step solutions aur exam-hall tips diye gaye hain.",
  },
];

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const SLUG_TO_ID: Record<string, string> = {
  pyq: "e0100000-0000-0000-0000-000000000001",
  repeated: "e0100000-0000-0000-0000-000000000002",
  important: "e0100000-0000-0000-0000-000000000003",
  guide: "e0100000-0000-0000-0000-000000000004",
};

export default function BookAgentStorefront() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [preview, setPreview] = useState<Product | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const restored: Record<string, number> = {};
    try {
      const saved = window.localStorage.getItem("book-agent-cart-v1");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          for (const product of PRODUCTS) {
            const quantity = (parsed as Record<string, unknown>)[product.id];
            if (typeof quantity === "number" && Number.isInteger(quantity) && quantity > 0) {
              restored[product.id] = Math.min(quantity, 99);
            }
          }
        }
      }
    } catch {
      // Storage recovery fallback
    }

    const timer = window.setTimeout(() => {
      setCart(restored);
      setCartLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!cartLoaded) return;
    try {
      window.localStorage.setItem("book-agent-cart-v1", JSON.stringify(cart));
    } catch {
      // Storage write fallback
    }
  }, [cart, cartLoaded]);

  const cartItems = useMemo(
    () => PRODUCTS.filter((p) => (cart[p.id] || 0) > 0),
    [cart]
  );

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const bundleCount = Math.min(...PRODUCTS.map((p) => cart[p.id] || 0));

  const cartTotal =
    bundleCount * 159 +
    PRODUCTS.reduce(
      (sum, p) => sum + p.price * Math.max(0, (cart[p.id] || 0) - bundleCount),
      0
    );

  const individualTotal = PRODUCTS.reduce(
    (sum, p) => sum + p.price * (cart[p.id] || 0),
    0
  );
  const bundleSavings = Math.max(0, individualTotal - cartTotal);

  function add(id: string) {
    setCart((old) => ({ ...old, [id]: (old[id] || 0) + 1 }));
    setCartOpen(true);
  }

  function changeQty(id: string, delta: number) {
    setCart((old) => {
      const next = { ...old };
      const qty = (next[id] || 0) + delta;
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(99, qty);
      return next;
    });
  }

  function addBundle() {
    setCart((old) => {
      const next = { ...old };
      for (const product of PRODUCTS) {
        next[product.id] = Math.min(99, (next[product.id] || 0) + 1);
      }
      return next;
    });
    setCartOpen(true);
  }

  const modalItems = useMemo(
    () => cartItems.map((p) => ({
      bookId: SLUG_TO_ID[p.id] || "e0100000-0000-0000-0000-000000000001",
      quantity: cart[p.id] || 1,
    })),
    [cart, cartItems]
  );

  const navLinks = [
    ["Study Kit", "/study-material"],
    ["Free Resources", "/free-resources"],
    ["Reality vs Jugad", "#reality-vs-jugad"],
    ["About", "/about"],
    ["FAQs", "#faq"],
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#fbf7ee] text-[#2a1520]">
      {/* Handcrafted Announcement Strip */}
      <div className="bg-[#3b1023] px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-[#f5dfc1] sm:text-xs flex items-center justify-center gap-2">
        <span className="font-hand text-sm text-[#fde047]">⚡ 15 Din Mein Boards Hain?</span>
        <span>Panic band karo, smart jugad ready hai!</span>
        <button onClick={addBundle} className="underline underline-offset-4 text-[#fde047] hover:text-white font-bold ml-1">
          Complete Kit sirf ₹159 mein lo →
        </button>
      </div>

      {/* Handcrafted Notebook Header */}
      <header className="sticky top-0 z-40 border-b border-[#e3d6c6] bg-[#fbf7ee]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6e1f3d] text-[#f4d9b7] shadow-sm rotate-[-2deg]">
              <BookOpen size={21} strokeWidth={1.8} />
            </span>
            <div>
              <span className="block font-serif text-[22px] font-bold leading-none tracking-tight text-[#3b1023]">
                book agent<span className="text-[#a77a51]">.</span>
              </span>
              <span className="mt-1 block font-hand text-xs text-[#a16207]">
                [Class 10 CBSE 2026 Study Vault ✏️]
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {navLinks.map(([label, href]) => (
              href.startsWith("#") ? (
                <a
                  key={`${label}-${href}`}
                  href={href}
                  className="text-[13px] font-semibold text-[#765e68] transition hover:text-[#6e1f3d]"
                >
                  {label}
                </a>
              ) : (
                <Link
                  key={`${label}-${href}`}
                  href={href}
                  className="text-[13px] font-semibold text-[#765e68] transition hover:text-[#6e1f3d]"
                >
                  {label}
                </Link>
              )
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart, ${cartCount} items`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#e3d6c6] bg-white text-[#3b1023] transition hover:border-[#6e1f3d] shadow-xs"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6e1f3d] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <Link
              href="/account"
              className="hidden rounded-full border border-[#e3d6c6] bg-white px-4 py-2.5 text-xs font-bold text-[#6e1f3d] transition hover:border-[#6e1f3d] sm:inline-flex"
            >
              My Account
            </Link>
            <button
              onClick={addBundle}
              className="hidden rounded-full bg-[#6e1f3d] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#3b1023] sm:inline-flex items-center"
            >
              Get Complete Kit (₹159) <ArrowUpRight size={14} className="ml-1.5" />
            </button>
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e3d6c6] bg-white lg:hidden"
            >
              {mobileMenu ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-[#e3d6c6] bg-[#fffdf8] px-6 lg:hidden"
            >
              <div className="flex flex-col gap-4 py-5">
                {navLinks.map(([label, href]) => (
                  href.startsWith("#") ? (
                    <a
                      onClick={() => setMobileMenu(false)}
                      key={`${label}-${href}`}
                      href={href}
                      className="text-sm font-semibold text-[#6e1f3d]"
                    >
                      {label}
                    </a>
                  ) : (
                    <Link
                      onClick={() => setMobileMenu(false)}
                      key={`${label}-${href}`}
                      href={href}
                      className="text-sm font-semibold text-[#6e1f3d]"
                    >
                      {label}
                    </Link>
                  )
                ))}
                <Link
                  onClick={() => setMobileMenu(false)}
                  href="/account"
                  className="text-sm font-bold text-[#6e1f3d]"
                >
                  My Student Account
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section: Handcrafted Student Study Desk Spread */}
      <section className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20 border-b border-[#e3d6c6]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.1fr_.9fr]">
          <div className="relative z-10">
            {/* Top Washi Tape Tag */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d9bc98] bg-[#fffdf8] px-3.5 py-1 text-[11px] font-bold text-[#6e1f3d] shadow-xs rotate-[-1deg]">
              <Sparkles size={13} /> 100% CBSE CLASS 10 · ASLI JUGAD & SMART REVISION
            </div>

            <h1 className="mt-5 font-serif text-[clamp(2.6rem,5.5vw,5rem)] font-bold leading-[1.05] tracking-tight text-[#351322]">
              Boards are coming.<br />
              <span className="highlighter">Panic is totally optional.</span>
            </h1>
            
            <p className="mt-3 font-hand text-lg text-[#92400e]">
              ⤷ (Seriously, Sharma ji ke bete ki baatein sunke rona band karo 😭)
            </p>

            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#684f5a]">
              NCERT ki 800 pages dekh ke chakkar aa rahe hain? Solution 5 nayi moti reference books khareedna nahi hai! 10 Years Chapter-Wise PYQs, Most Repeated 30% Topics aur Step-by-Step Marking Schemes ko humne ek simple, lightweight student kit mein organize kar diya hai.
            </p>

            {/* Sticky Note Box */}
            <div className="mt-6 max-w-lg rounded-2xl border border-amber-300 bg-amber-50/90 p-4 shadow-sm rotate-[-1deg]">
              <div className="flex items-start gap-3">
                <span className="text-xl">📌</span>
                <div>
                  <b className="text-xs text-[#752038] uppercase tracking-wide">Topper Secret Formula:</b>
                  <p className="mt-1 font-hand text-sm text-[#451a03] leading-snug">
                    CBSE har saal wahi 30% core questions ghuma-fira kar poochti hai. Book ratto mat, repeated patterns master karo!
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={addBundle}
                className="group inline-flex items-center rounded-full bg-[#6e1f3d] px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#3b1023]"
              >
                Get Complete Kit (₹159){" "}
                <ArrowUpRight size={17} className="ml-2 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <a
                href="#inside"
                className="inline-flex items-center rounded-full border border-[#d6c5b4] bg-white px-6 py-4 text-sm font-bold text-[#4a2936] transition hover:border-[#6e1f3d]"
              >
                Explore 4 Books <ArrowDown size={15} className="ml-2" />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#765e68]">
              <span className="flex items-center gap-1.5 text-[#286746]">
                <ShieldCheck size={16} /> Instant Verified PDF Delivery
              </span>
              <span className="flex items-center gap-1.5 text-[#6e1f3d]">
                <FileText size={16} /> All 4 Subjects & Blueprints Included
              </span>
            </div>
          </div>

          {/* Right Column: Hero Photo & Natural Margin Polaroid */}
          <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
            {/* Natural Scroll Meme #1: Pinned like Polaroid to study desk */}
            <div className="mb-5 flex justify-center lg:justify-end">
              <ScrollMarginMeme
                src="/memes/home-1.jpg"
                alt="Jethalal 15 Days Board Countdown Meme"
                handwrittenNote="Me at 3 AM calculating sleep hours needed to survive 😭"
                tag="15 DAYS TO BOARDS"
                rotation={2.5}
                side="right"
              />
            </div>

            {/* Handcrafted Desk Photo Frame with Washi Tape */}
            <div className="relative overflow-hidden rounded-[24px] border-[6px] border-[#fffdf8] bg-white shadow-xl washi-tape-top">
              <div className="relative h-[320px] sm:h-[380px] w-full">
                <Image
                  src="/book-agent/hero-student.jpg"
                  alt="CBSE Class 10 students collaborating and studying with confidence"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#351322]/85 via-transparent to-transparent" />
                
                {/* Desk Sticker */}
                <div className="absolute top-4 left-4 rounded-full bg-[#fef08a] border border-amber-300 px-3.5 py-1 text-[11px] font-bold text-[#752038] shadow-md rotate-[-2deg]">
                  ★ Padhai Sorted. Panic Khatam.
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#f3d8b7]">
                      Complete Class 10 Kit
                    </span>
                    <h3 className="font-serif text-2xl font-bold leading-tight">
                      All 4 Books in One Bundle
                    </h3>
                  </div>
                  <div className="rounded-2xl bg-[#fffdf8] px-4 py-2.5 text-center text-[#3b1023] shadow-lg shrink-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[#8b4560] block">Combo Price</span>
                    <span className="font-serif text-2xl font-bold text-[#6e1f3d]">₹159</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reality Check: Handcrafted Notebook Spread */}
      <section id="reality-vs-jugad" className="scroll-mt-24 py-16 sm:py-20 bg-[#fffdf8] border-b border-[#e3d6c6]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9f1239]">
              Reality Check
            </div>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-bold text-[#351322]">
              Student Desk Reality: <span className="highlighter-pink">2 AM Spiral</span> vs <span className="highlighter">Smart Jugad</span>
            </h2>
            <p className="mt-3 text-sm text-[#765e68]">
              Yeh sabke saath hota hai! Farak sirf itna hai ki smart students time rehte jugad laga lete hain.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2 items-start">
            {/* Left Page: 2 AM Student Panic */}
            <div className="rounded-3xl border-2 border-dashed border-rose-300 bg-rose-50/40 p-6 sm:p-8 relative">
              <div className="flex items-center justify-between border-b border-rose-200 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Side A: Average 2 AM Spiral</span>
                  <h3 className="font-serif text-2xl font-bold text-rose-950 mt-1">NCERT & Coaching Chaos 😵‍💫</h3>
                </div>
                <span className="rounded-full bg-rose-200 px-3 py-1 text-xs font-bold text-rose-900">Guaranteed Stress</span>
              </div>

              <ul className="mt-6 space-y-4 text-xs sm:text-sm text-[#5c2333]">
                <li className="flex items-start gap-3">
                  <span className="text-rose-600 font-bold text-base leading-none">✕</span>
                  <span><b>5 Moti Reference Books:</b> 900-page books khareed kar table par sajayi hui hain par kholi ek bhi nahi.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-rose-600 font-bold text-base leading-none">✕</span>
                  <span><b>WhatsApp Group Chaos:</b> Coaching group mein 400 unread messages aur exam se 2 din pehle zero clarity.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-rose-600 font-bold text-base leading-none">✕</span>
                  <span><b>Late Night Reel Spiral:</b> Raat 2 baje padhne baithe, phone uthaya, 4 baje tak reels dekhi aur subah guilt mein roye.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-rose-600 font-bold text-base leading-none">✕</span>
                  <span><b>Relatives Ka Pressure:</b> Relatives phone karke pooch rahe hain: <i>&ldquo;Beta 10th hai, Sharma ji ke bete ki tarah 98% toh aayenge na?&rdquo;</i></span>
                </li>
              </ul>

              {/* Natural Scroll Margin Meme #2: Pinned here */}
              <div className="mt-8 flex justify-center">
                <ScrollMarginMeme
                  src="/memes/home-2.jpg"
                  alt="Relative Tension Meme"
                  handwrittenNote="Relatives on 10th result day: 'Beta Science loge ya Arts?' 👀"
                  tag="RELATIVE TENSION"
                  rotation={-2}
                  side="left"
                />
              </div>
            </div>

            {/* Right Page: Book Agent Smart Jugad */}
            <div className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/50 p-6 sm:p-8 relative shadow-sm">
              <div className="flex items-center justify-between border-b border-emerald-200 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Side B: The Book Agent Way</span>
                  <h3 className="font-serif text-2xl font-bold text-emerald-950 mt-1">Targeted Smart Prep 😎</h3>
                </div>
                <span className="rounded-full bg-emerald-200 px-3 py-1 text-xs font-bold text-emerald-900">95% Jugad</span>
              </div>

              <ul className="mt-6 space-y-4 text-xs sm:text-sm text-[#144229]">
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                  <span><b>Sirf 1 Structured Kit (₹159):</b> 4 focused digital resources — zero folder hunting, zero unnecessary drama.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                  <span><b>30% Repeated Topics First:</b> CBSE ke 10 saal ke repeated topics pehle master karo taaki 80+ marks pehle hafte mein lock ho jayein.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                  <span><b>Step Marking Hacks:</b> Maths aur Science mein agar final answer thoda gadbad bhi ho, examiner full step marks dega!</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                  <span><b>Result Day Flex:</b> Relatives ka muh band aur doston ke saamne topper wali entry! 🏆</span>
                </li>
              </ul>

              <div className="mt-8 rounded-2xl bg-white border border-emerald-200 p-4 text-center">
                <p className="font-hand text-base text-emerald-900">
                  &ldquo;Ek baar smart kit se padhai shuru karo, syllabus chhota lagne lagega!&rdquo;
                </p>
                <button
                  onClick={addBundle}
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#286746] px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition"
                >
                  Unlock Complete Kit for ₹159 <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Modules Section (Styled as 4 Handcrafted Notebooks) */}
      <section id="inside" className="scroll-mt-24 py-16 sm:py-24 border-b border-[#e3d6c6]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8b4560]">
                Four Study Companions
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#351322] sm:text-4xl">
                Choose Your Study Weapon
              </h2>
              <p className="mt-2 max-w-xl text-xs sm:text-sm text-[#765e68]">
                Individual resources alag se lo, ya charon ko combo kit (₹159) mein unlock karo.
              </p>
            </div>
            
            <button
              onClick={addBundle}
              className="rounded-full border border-[#d2c1ae] bg-white px-5 py-2.5 text-xs font-bold text-[#6e1f3d] hover:bg-[#6e1f3d] hover:text-white transition shadow-xs"
            >
              Get All 4 in Combo Kit (₹159) →
            </button>
          </div>

          {/* Natural Scroll Margin Meme #3: Pinned alongside modules */}
          <div className="mt-8 flex justify-center lg:justify-end">
            <ScrollMarginMeme
              src="/memes/home-3.jpg"
              alt="Baburao Procrastination Meme"
              handwrittenNote="NCERT watching me open Instagram for 'sirf 5 minutes' 🤦‍♂️"
              tag="PROCRASTINATION KING"
              rotation={1.8}
              side="right"
            />
          </div>

          {/* 4 Cards Grid */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCTS.map((product, i) => {
              const Icon = product.icon;
              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: i * 0.05 }}
                  className="group flex flex-col justify-between rounded-3xl border-2 border-[#e7c8a9] bg-white p-5 shadow-sm transition hover:-translate-y-1.5 hover:shadow-xl washi-tape-top"
                >
                  <div>
                    {/* Header Stamp & Category */}
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#f4eade] px-2.5 py-0.5 text-[9px] font-extrabold text-[#6e1f3d] uppercase tracking-wider">
                        {product.label}
                      </span>
                      <span className="font-mono text-[9px] font-bold text-[#b45309]">
                        {product.stamp}
                      </span>
                    </div>

                    {/* Book Mockup Preview */}
                    <div
                      className="mt-4 flex h-[160px] items-center justify-center rounded-2xl p-4 text-center text-white relative overflow-hidden shadow-inner"
                      style={{ background: product.gradient }}
                    >
                      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full border border-white/20" />
                      <div>
                        <Icon size={24} className="mx-auto mb-2 text-[#f3d8b7]" />
                        <h4 className="font-serif text-lg font-bold leading-tight">{product.title}</h4>
                        <span className="mt-1 inline-block text-[9px] uppercase tracking-widest text-white/80">
                          Class 10 CBSE
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-4 font-serif text-xl font-bold text-[#3b1023]">
                      {product.title}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-[#765e68]">
                      {product.description}
                    </p>

                    {/* Handwritten Annotation */}
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 text-xs text-[#78350f]">
                      <span className="font-hand text-sm font-bold text-[#92400e]">✎ Tip: </span>
                      <span className="font-hand text-xs">{product.handwrittenTip}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#eee5d9]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-serif text-2xl font-bold text-[#3b1023]">
                        {money(product.price)}
                      </span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/study-material/${product.id}`}
                          className="text-xs font-bold text-[#6e1f3d] hover:underline"
                        >
                          Guide →
                        </Link>
                        <button
                          onClick={() => setPreview(product)}
                          className="text-xs font-semibold text-[#8b727a] hover:text-[#3b1023]"
                        >
                          Preview
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => add(product.id)}
                      className="w-full flex items-center justify-center gap-2 rounded-full bg-[#6e1f3d] py-3 text-xs font-bold text-white transition hover:bg-[#3b1023]"
                    >
                      <Plus size={14} /> Add to Cart ({money(product.price)})
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Complete Bundle Section: Handcrafted Master Study File */}
      <section id="study-kit" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:py-24 bg-[#fffdf8] border-b border-[#e3d6c6]">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[#3b1023] shadow-2xl text-white relative">
          <div className="grid lg:grid-cols-[1.15fr_.85fr]">
            <div className="p-8 sm:p-12 lg:p-14">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#fde047]">
                <Sparkles size={13} /> The Complete 4-Book Preparation Bundle
              </div>

              <h2 className="mt-5 font-serif text-3xl sm:text-4xl font-bold leading-tight text-[#fff8ed]">
                Puri 10th Board Preparation Ek Hi Folder Mein.
              </h2>

              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#ead9ce]/85 max-w-lg">
                Alag-alag 4 guides lene ke bajaye poora complete bundle unlock karo. Har subject ke PYQs, repeated 30% topics, important questions aur 30-day exam presentation tips sab included hain.
              </p>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {PRODUCTS.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 text-xs text-[#f5e6d7]">
                    <Check size={14} className="text-[#fde047] shrink-0" />
                    <span><b>{p.title}</b> (MRP ₹{p.price})</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 inline-block rounded-xl border border-white/20 bg-white/5 px-4 py-2 font-hand text-sm text-[#fde047]">
                ✦ Zero Miracle Claims. Pure Honest, High-Scoring Preparation.
              </div>
            </div>

            {/* Right Offer Column */}
            <div className="flex flex-col justify-center border-t border-white/10 bg-white/[.04] p-8 sm:p-12 lg:border-l lg:border-t-0 lg:p-14 text-center sm:text-left">
              <span className="text-xs font-bold uppercase tracking-widest text-[#fde047]">
                Limited Time Bundle Price
              </span>

              <div className="mt-2 flex items-baseline justify-center sm:justify-start gap-3">
                <span className="font-serif text-5xl sm:text-6xl font-bold text-white">₹159</span>
                <span className="text-sm text-[#ead9ce]/60 line-through">₹186 total</span>
                <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 text-xs font-bold">
                  Save ₹27
                </span>
              </div>

              <p className="mt-2 text-xs text-[#ead9ce]/75">
                (Ek plate momos se bhi saste mein charon kit aapki!)
              </p>

              <button
                onClick={addBundle}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#fde047] px-6 py-4 text-sm font-bold text-[#3b1023] shadow-lg transition hover:bg-white"
              >
                Get Complete Kit for ₹159 <ArrowRight size={16} />
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#ead9ce]/70">
                <ShieldCheck size={14} className="text-emerald-400" /> Instant verified PDF download in My Account
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works: 3 Simple Steps */}
      <section className="py-16 sm:py-20 border-b border-[#e3d6c6]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8b4560]">
              Simple 60-Second Process
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#351322]">
              PDFs Download Kaise Karni Hain?
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#765e68]">
              Koi lamba form nahi, koi PAN card nahi. 60 second mein study material aapke haath mein.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-3 max-w-4xl mx-auto">
            {[
              ["1", "Kit Select Karo", "Complete Kit (₹159) ya koi bhi single guide choose karo aur checkout par jao."],
              ["2", "Instant UPI Scan", "PhonePe, GPay, Paytm ya Cards se 100% secure payment karo bina kisi extra fee ke."],
              ["3", "Instant PDF Download", "Payment hote hi screen par verified PDF download link unlock ho jayegi!"],
            ].map(([step, title, desc]) => (
              <div key={step} className="rounded-2xl border border-[#e3d6c6] bg-white p-6 shadow-sm text-center relative washi-tape-top">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#6e1f3d] text-white font-bold text-base mb-3">
                  {step}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#3b1023]">{title}</h3>
                <p className="mt-2 text-xs text-[#765e68] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs: Gen-Z Tone & Honest Answers with Mr. Bean Meme */}
      <section id="faq" className="scroll-mt-24 py-16 sm:py-20 bg-[#fffdf8]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid gap-12 lg:grid-cols-[.85fr_1.15fr]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8b4560]">
              Frequently Asked Doubts
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#351322]">
              Doubt Hai? Pooch Lo.<br />
              <span className="highlighter">Guesswork Ki Zaroorat Nahi.</span>
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#765e68] max-w-sm">
              Padosi aur coaching wale confusion badha dete hain. Hum directly clear batein karte hain.
            </p>

            {/* Natural Scroll Margin Meme #4: Pinned beside FAQs */}
            <div className="mt-8">
              <ScrollMarginMeme
                src="/memes/home-4.jpg"
                alt="Mr. Bean Exam Hall Shock Meme"
                handwrittenNote="When 5-mark question is from a topic I skipped 💀"
                tag="EXAM HALL SHOCK"
                rotation={-2.2}
                side="left"
              />
            </div>
          </div>

          <div className="divide-y divide-[#e3d6c6] border-y border-[#e3d6c6]">
            {FAQS.map((faq, i) => (
              <div key={faq.q} className="py-4">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-bold text-[#3b1023]">{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-[#6e1f3d] transition-transform ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 text-xs sm:text-sm leading-relaxed text-[#765e68]">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#2a1520] px-5 pb-8 pt-12 text-[#f7f2ea] sm:px-8 border-t-4 border-[#6e1f3d]">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_.8fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d9bc98] text-[#3b1023]">
                <BookOpen size={18} />
              </span>
              <span className="font-serif text-2xl font-bold">book agent.</span>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-6 text-[#e7d7d0]/75">
              CBSE Class 10th board preparation ki smart, lightweight aur honest student guide. Less panic, more marks.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#d9bc98]">Study Links</h3>
            <div className="mt-4 flex flex-col gap-2.5 text-xs text-[#f7f2ea]/75">
              <Link href="/study-material" className="hover:text-white">Complete Kit (₹159)</Link>
              <Link href="/free-resources" className="hover:text-white">Free CBSE Blueprints & Notes</Link>
              <Link href="/about" className="hover:text-white">About Us</Link>
              <Link href="/account" className="hover:text-white">My Student Account</Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#d9bc98]">Trust & Support</h3>
            <div className="mt-4 flex flex-col gap-2.5 text-xs text-[#f7f2ea]/75">
              <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white">Terms & Conditions</Link>
              <Link href="/refunds" className="hover:text-white">Refund Policy</Link>
              <Link href="/contact" className="hover:text-white">Contact & WhatsApp Support</Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl flex-wrap justify-between gap-3 border-t border-white/10 pt-5 text-[10px] text-[#f7f2ea]/50">
          <span>© 2026 Book Agent. Made with care for CBSE Class 10 students.</span>
          <span>Boards are coming. Panic is optional! 🎯</span>
        </div>
      </footer>

      {/* Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-50 bg-[#1b0b12]/55 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              role="dialog"
              aria-modal="true"
              aria-label="Shopping cart"
              className="fixed right-0 top-0 z-[51] flex h-full w-full max-w-md flex-col bg-[#fffdf8] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#e3d6c6] px-6 py-5">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#3b1023]">Your Study Cart</h2>
                  <p className="text-[10px] text-[#8b727a]">{cartCount} item{cartCount === 1 ? "" : "s"} · 95% Marks Loading...</p>
                </div>
                <button
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3d6c6]"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                {cartItems.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <span className="text-5xl">🛒</span>
                    <h3 className="mt-4 font-serif text-2xl text-[#3b1023]">Cart khaali hai!</h3>
                    <p className="mt-2 max-w-[240px] text-xs leading-5 text-[#765e68]">
                      Board syllabus pending hai dost! Chalo, ek study guide se start karte hain.
                    </p>
                    <button
                      onClick={() => setCartOpen(false)}
                      className="mt-5 rounded-full bg-[#6e1f3d] px-6 py-3 text-xs font-bold text-white hover:bg-[#3b1023]"
                    >
                      Explore Study Kit
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cartItems.map((p) => (
                      <div key={p.id} className="flex gap-4 border-b border-[#eee5d9] pb-4">
                        <div
                          className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg p-1.5 text-center font-serif text-xs text-white"
                          style={{ background: p.gradient }}
                        >
                          {p.title.split(" ")[0]}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-[#3b1023]">{p.title}</h3>
                          <p className="mt-0.5 text-xs text-[#765e68]">{money(p.price)}</p>
                          <div className="mt-2 inline-flex items-center gap-2.5 rounded-full border border-[#e3d6c6] px-2 py-0.5">
                            <button onClick={() => changeQty(p.id, -1)} aria-label={`Remove one ${p.title}`}>
                              <Minus size={12} />
                            </button>
                            <span className="min-w-4 text-center text-xs font-bold">{cart[p.id]}</span>
                            <button onClick={() => changeQty(p.id, 1)} aria-label={`Add one ${p.title}`}>
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#3b1023]">{money(p.price * cart[p.id])}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cartItems.length > 0 && (
                <div className="border-t border-[#e3d6c6] bg-[#fbf7ee] p-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#765e68]">Subtotal</span>
                    <b className="text-[#3b1023]">{money(cartTotal)}</b>
                  </div>
                  {bundleSavings > 0 && (
                    <p className="mt-1.5 text-[11px] font-semibold text-[#286746]">
                      Combo savings applied · You save {money(bundleSavings)}
                    </p>
                  )}
                  <p className="mt-2 text-[10px] leading-5 text-[#8b727a]">
                    Server-verified 256-bit secure checkout.
                  </p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      setPaymentModalOpen(true);
                    }}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#6e1f3d] px-6 py-4 text-sm font-bold text-white hover:bg-[#54152e] cursor-pointer shadow-lg"
                  >
                    Proceed to Payment (UPI / QR / Cards) <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Product Preview Modal */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1b0b12]/65 p-4 backdrop-blur-sm"
            onClick={() => setPreview(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`${preview.title} preview`}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#fffdf8] p-6 shadow-2xl sm:p-8 border border-[#e3d6c6]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#a17b58]">
                    Sample Preview · {preview.number}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#3b1023] sm:text-3xl">
                    {preview.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#765e68]">{preview.short}</p>
                </div>
                <button
                  onClick={() => setPreview(null)}
                  aria-label="Close preview"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e3d6c6]"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mt-5 rounded-2xl p-5 text-white" style={{ background: preview.gradient }}>
                <span className="text-[9px] font-bold tracking-widest text-white/70">
                  BOOK AGENT · DIGITAL STUDY RESOURCE
                </span>
                <h3 className="mt-3 font-serif text-2xl font-bold">{preview.title}</h3>
                <p className="mt-2 text-xs leading-5 text-white/85">{preview.description}</p>
              </div>

              <h3 className="mt-5 text-xs font-bold text-[#3b1023] uppercase tracking-wider">
                What&apos;s Included Inside
              </h3>
              <ul className="mt-2.5 space-y-2">
                {preview.details.map((d) => (
                  <li key={d} className="flex gap-2 text-xs text-[#765e68]">
                    <Check size={14} className="shrink-0 text-[#286746]" />
                    {d}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-center justify-between border-t border-[#eee5d9] pt-4">
                <b className="font-serif text-2xl text-[#3b1023]">{money(preview.price)}</b>
                <button
                  onClick={() => {
                    add(preview.id);
                    setPreview(null);
                  }}
                  className="rounded-full bg-[#6e1f3d] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#3b1023]"
                >
                  Add to Cart <ArrowRight size={14} className="ml-1.5 inline" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        items={modalItems}
        amount={cartTotal}
      />
    </main>
  );
}
