export const instant = false;
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Check, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import ScrollMarginMeme from "@/components/scroll-margin-meme";
import ProductDetailClient from "./product-detail-client";

type ProductMeta = {
  slug: string;
  title: string;
  subtitle: string;
  price: number;
  compareAtPrice: number;
  category: string;
  pages: string;
  description: string;
  keyFeatures: string[];
  syllabusChapters: string[];
  sampleQuestion: { question: string; answerHint: string };
  gradient: string;
};

const PRODUCTS_MAP: Record<string, ProductMeta> = {
  pyq: {
    slug: "pyq",
    title: "10 Years of PYQs",
    subtitle: "Past papers. Present confidence.",
    price: 59,
    compareAtPrice: 99,
    category: "CBSE Class 10 · Practice",
    pages: "Chapter-Wise Collection",
    description: "Chapter-wise collection of previous 10 years of CBSE Class 10 board questions with authentic step marking schemes and conceptual hints.",
    keyFeatures: [
      "Authentic question patterns across Mathematics, Science & Social Science",
      "Chapter-by-chapter arrangement for focused daily revision",
      "Step-wise solution hints to maximize examiner credit",
      "Year-by-year board paper references",
    ],
    syllabusChapters: [
      "Mathematics: Real Numbers, Polynomials, Linear Equations, Triangles, Trigonometry, Statistics",
      "Science: Chemical Reactions, Acids & Bases, Life Processes, Light Reflection/Refraction, Electricity",
      "Social Science: Rise of Nationalism, Resources, Power Sharing, Money & Credit",
    ],
    sampleQuestion: {
      question: "Prove that √5 is an irrational number. [CBSE 3 Marks Standard Pattern]",
      answerHint: "Assume √5 = a/b where a, b are coprime. 5b² = a² => 5 divides a. Put a = 5c => 5 divides b. Contradiction established.",
    },
    gradient: "linear-gradient(145deg,#3b1023,#742b4b)",
  },
  repeated: {
    slug: "repeated",
    title: "Most Repeated Topics",
    subtitle: "Spot the patterns. Study smarter.",
    price: 49,
    compareAtPrice: 79,
    category: "CBSE Class 10 · High Yield",
    pages: "Priority Revision Map",
    description: "An analytical frequency breakdown highlighting concepts and theorems that repeatedly appear on Class 10 board examinations.",
    keyFeatures: [
      "High-probability chapter concept indicators",
      "Priority 1, 2, and 3 revision tier badges",
      "Clear ray diagrams, chemical equations, and algebraic proofs",
      "Quick-check concept summaries before moving to sample papers",
    ],
    syllabusChapters: [
      "High-Yield Math: Basic Proportionality Theorem, Mode of Grouped Data, AP nth term & sum",
      "High-Yield Science: Myopia & Hypermetropia, Mendel's Monohybrid/Dihybrid Cross, Reactivity Series",
      "High-Yield SST: Salt Satyagraha, Rainwater Harvesting, Federalism Features",
    ],
    sampleQuestion: {
      question: "State and prove Basic Proportionality Theorem (Thales Theorem). [CBSE 5 Marks]",
      answerHint: "Draw line parallel to one side intersecting other two sides. Use area ratios of triangles having common height.",
    },
    gradient: "linear-gradient(145deg,#334b48,#56766b)",
  },
  important: {
    slug: "important",
    title: "Important Questions",
    subtitle: "Practice with a purpose.",
    price: 39,
    compareAtPrice: 69,
    category: "CBSE Class 10 · Problem Bank",
    pages: "Focused Question Bank",
    description: "A hand-curated question bank covering standard 3-mark and 5-mark long-answer formats that test conceptual application.",
    keyFeatures: [
      "Curated 2-mark, 3-mark, and 5-mark board style questions",
      "Common student trap warnings & error alerts",
      "Structured numerical problem workflows for Physics & Math",
      "Ideal for self-timed 45-minute revision sprints",
    ],
    syllabusChapters: [
      "Application of Trigonometry (Heights & Distances)",
      "Quadratic Equations & Arithmetic Progressions",
      "Magnetic Effects of Electric Current & Heredity",
      "Democratic Politics & Economic Development Sectors",
    ],
    sampleQuestion: {
      question: "From the top of a 7m building, the angle of elevation of a cable tower is 60° and depression of its foot is 45°. Find tower height.",
      answerHint: "Height = 7(√3 + 1) meters ≈ 19.12 meters. Clearly sketch right triangles ABD and AEC.",
    },
    gradient: "linear-gradient(145deg,#34456b,#526c9b)",
  },
  guide: {
    slug: "guide",
    title: "Board Exam Guide",
    subtitle: "A plan for the final stretch.",
    price: 39,
    compareAtPrice: 59,
    category: "CBSE Class 10 · Strategy",
    pages: "Strategy & Revision Planner",
    description: "The ultimate 30-day preparation handbook, answer-sheet presentation tactics, timetable templates, and exam day routines.",
    keyFeatures: [
      "Realistic 30-day revision timetable framework",
      "Examiner-tested answer sheet presentation tactics",
      "Stress management & 15-minute question reading strategy",
      "Subject-wise time allocation checklist for the 3-hour paper",
    ],
    syllabusChapters: [
      "Phase 1: Fast NCERT Summary Consolidation (Days 1–7)",
      "Phase 2: Chapter-Wise PYQ & Formula Mastery (Days 8–18)",
      "Phase 3: 3-Hour Timed Full Sample Papers (Days 19–26)",
      "Phase 4: Error Flashcard Analysis & Calming (Days 27–30)",
    ],
    sampleQuestion: {
      question: "How should you utilize the mandatory 15-minute reading period?",
      answerHint: "Do NOT begin solving mentally immediately. Skim elective questions (OR choices), mark preferred options, and plan section order.",
    },
    gradient: "linear-gradient(145deg,#8a6544,#b18b63)",
  },
};



const PRODUCT_MEMES_MAP: Record<string, Array<{ src: string; alt: string; note: string; tag: string; rot: number }>> = {
  pyq: [
    { src: "/memes/pyq-1.jpg", alt: "PYQ Jackpot", note: "Bapuji! Dekha mera dimaag aur luck?! 🎯", tag: "PYQ JACKPOT", rot: 2 },
    { src: "/memes/pyq-2.jpg", alt: "Secret Scheme", note: "Zor zor se bolke sabko scheme mat bata! 🤫", tag: "SECRET WEAPON", rot: -2 },
    { src: "/memes/pyq-3.jpg", alt: "PYQ Reality", note: "Friend: 'PYQ repeat nahi hota'... CBSE: 'Hold my question paper' 👀", tag: "PYQ REALITY", rot: 1.5 },
  ],
  repeated: [
    { src: "/memes/rep-1.jpg", alt: "100% Repeated", note: "Yeh topic toh har saal aayega... bilkul pakka hai! ⚡", tag: "100% REPEATED", rot: 2.2 },
    { src: "/memes/rep-2.jpg", alt: "High Weightage", note: "Inko pata tha... ye hamesha se aane wala tha 👑", tag: "HIGH WEIGHTAGE", rot: -1.8 },
    { src: "/memes/rep-3.jpg", alt: "Smart 30% Hack", note: "Chhota aadmi 85% score karna chahta hai! 🚀", tag: "SMART HACK", rot: 2 },
  ],
  important: [
    { src: "/memes/imp-1.jpg", alt: "Maths Jugad", note: "Last mein LHS = RHS likh diya, examiner ko kya pata! 📐", tag: "MATHS JUGAD", rot: -2 },
    { src: "/memes/imp-2.jpg", alt: "Physics Panic", note: "Hey Maa Mataji! Ye ray diagram kahan nikal gaya?! ⚡", tag: "PHYSICS PANIC", rot: 2.5 },
    { src: "/memes/imp-3.jpg", alt: "Case Study Boss", note: "1-mark MCQ vs 5-mark Case Study boss 🐶", tag: "CASE STUDY BOSS", rot: -1.5 },
  ],
  guide: [
    { src: "/memes/guide-1.jpg", alt: "Timetable Truth", note: "25 din reels scroll, ab 5 din mein 95% ki tayaari! ⏰", tag: "TIMETABLE TRUTH", rot: 2 },
    { src: "/memes/guide-2.jpg", alt: "Exam Hall Panic", note: "Invigilator: '10 mins left!' Rocket ban gayi handwriting 🏃‍♂️", tag: "EXAM HALL PANIC", rot: -2.4 },
    { src: "/memes/guide-3.jpg", alt: "Topper Flex", note: "Finishing the 3-hour exam 15 mins early 🏆", tag: "TOPPER FLEX", rot: 1.8 },
  ],
};

export function generateStaticParams() {
  return [
    { slug: "pyq" },
    { slug: "repeated" },
    { slug: "important" },
    { slug: "guide" },
  ];
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = PRODUCTS_MAP[slug];
  const slugMemes = PRODUCT_MEMES_MAP[slug] || PRODUCT_MEMES_MAP.pyq;

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f2ea] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between border-b border-[#e3d6c6] pb-6">
          <Link href="/study-material" className="inline-flex items-center gap-2 text-xs font-bold text-[#6e1f3d] hover:underline">
            <ArrowLeft size={14} /> Back to Catalogue
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="font-serif text-2xl font-bold text-[#3b1023]">book agent.</Link>
          </div>
        </header>

        {/* Product Hero */}
        <section className="py-10 grid gap-10 lg:grid-cols-[1.1fr_.9fr] items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9bc98] bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6e1f3d]">
              <Sparkles size={13} /> {product.category}
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-[#3b1023] sm:text-5xl">
              {product.title}
            </h1>
            <p className="mt-2 text-base italic text-[#8b4560]">{product.subtitle}</p>
            <p className="mt-4 text-sm leading-7 text-[#765e68]">{product.description}</p>

            <div className="mt-6 flex items-center gap-4">
              <span className="font-serif text-3xl font-bold text-[#3b1023]">₹{product.price}</span>
              <span className="text-sm text-[#8b727a] line-through">₹{product.compareAtPrice}</span>
              <span className="rounded-full bg-green-100 px-3 py-0.5 text-xs font-bold text-green-800">
                Save {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}%
              </span>
            </div>

            <ProductDetailClient slug={product.slug} title={product.title} price={product.price} />

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#765e68]">
              <span className="flex items-center gap-1.5"><ShieldCheck size={16} className="text-[#286746]" /> Instant verified PDF download</span>
              <span className="flex items-center gap-1.5"><BookOpen size={16} className="text-[#6e1f3d]" /> Permanent account access</span>
            </div>
          </div>

          {/* Book Mockup Card */}
          <div className="flex justify-center">
            <div className="relative h-[360px] w-[260px] rounded-2xl p-6 text-white shadow-2xl transition hover:scale-105" style={{ background: product.gradient }}>
              <div className="absolute top-4 right-4 rounded-full bg-white/20 px-2.5 py-0.5 text-[8px] font-bold tracking-widest text-white backdrop-blur">
                CLASS 10
              </div>
              <span className="text-[9px] font-bold tracking-[.15em] text-white/75">BOOK AGENT DIGITAL KIT</span>
              <h2 className="mt-8 font-serif text-3xl leading-tight font-bold">{product.title}</h2>
              <p className="mt-3 text-xs leading-5 text-white/80">{product.subtitle}</p>
              <div className="absolute bottom-6 left-6 right-6 border-t border-white/20 pt-4 flex items-center justify-between text-xs">
                <span>CBSE Syllabus</span>
                <span>PDF Download</span>
              </div>
            </div>
          </div>
        </section>

        {/* Natural Scroll Meme #2: Placed naturally along scroll path */}
        {slugMemes[1] && (
          <div className="my-10 flex justify-center">
            <ScrollMarginMeme
              src={slugMemes[1].src}
              alt={slugMemes[1].alt}
              handwrittenNote={slugMemes[1].note}
              tag={slugMemes[1].tag}
              rotation={slugMemes[1].rot}
              side="left"
            />
          </div>
        )}

        {/* In-depth syllabus and sample questions */}
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {/* Syllabus Coverage */}
          <section className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 shadow-sm">
            <h3 className="font-serif text-2xl font-bold text-[#3b1023]">Syllabus Coverage</h3>
            <p className="mt-1 text-xs text-[#765e68]">Aligned with the official CBSE Class 10 curriculum</p>
            <ul className="mt-5 space-y-3">
              {product.syllabusChapters.map((ch, i) => (
                <li key={i} className="flex gap-2.5 text-xs leading-5 text-[#4b2635]">
                  <Check size={16} className="shrink-0 text-[#286746]" /> {ch}
                </li>
              ))}
            </ul>
          </section>

          {/* Sample Question Preview */}
          <section className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-7 shadow-sm">
            <h3 className="font-serif text-2xl font-bold text-[#3b1023]">Sample Question & Marking Hint</h3>
            <p className="mt-1 text-xs text-[#765e68]">How Book Agent structures answers for maximum marks</p>
            <div className="mt-5 rounded-2xl border border-[#e3d6c6] bg-[#fbf5ee] p-5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8b4560]">Sample Board Problem</span>
              <p className="mt-2 text-xs font-bold leading-5 text-[#3b1023]">{product.sampleQuestion.question}</p>
              <div className="mt-3 border-t border-[#e3d6c6] pt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#286746]">Solution Strategy</span>
                <p className="mt-1 text-xs leading-5 text-[#765e68]">{product.sampleQuestion.answerHint}</p>
              </div>
            </div>
          </section>
        </div>

        {/* Natural Scroll Meme #3: Beside Bundle Offer */}
        {slugMemes[2] && (
          <div className="my-10 flex justify-center">
            <ScrollMarginMeme
              src={slugMemes[2].src}
              alt={slugMemes[2].alt}
              handwrittenNote={slugMemes[2].note}
              tag={slugMemes[2].tag}
              rotation={slugMemes[2].rot}
              side="right"
            />
          </div>
        )}

        {/* Bundle Upsell Banner */}
        <section className="washi-tape-top mt-12 rounded-3xl bg-[#3b1023] p-8 text-white text-center sm:text-left sm:flex sm:items-center sm:justify-between sm:p-10">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#f4d9b7]">Best Value Offer</span>
            <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Want all four resources together?</h3>
            <p className="mt-1 text-xs text-[#ead9ce]/80 max-w-md">
              Get 10 Years of PYQs, Most Repeated Topics, Important Questions, and Board Exam Guide in one bundle for ₹159.
            </p>
          </div>
          <Link href="/study-material" className="mt-6 sm:mt-0 inline-flex items-center gap-2 rounded-full bg-[#d9bc98] px-7 py-3.5 text-xs font-bold text-[#3b1023] hover:bg-white transition">
            <ShoppingBag size={15} /> View Complete Kit (₹159)
          </Link>
        </section>
      </div>
      
    </main>
  );
}
