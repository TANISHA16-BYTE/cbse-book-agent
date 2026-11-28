import Link from "next/link";
import ScrollMarginMeme from "@/components/scroll-margin-meme";

import { ArrowLeft, Download, Sparkles } from "lucide-react";

export const metadata = {
  title: "Free CBSE Class 10 Resources & Sample PDFs · Book Agent",
  description: "Download free CBSE Class 10 chapter weightage blueprints, syllabus breakdowns, and sample PDF materials from Book Agent.",
};

const FREE_SAMPLES = [
  {
    title: "10 Years of PYQs (Sample Edition)",
    subject: "Class 10 All Subjects",
    description: "Sample chapter-wise previous years questions with authentic CBSE step-wise solution marking hints.",
    fileUrl: "/demo-materials/pyq-demo.pdf",
    fileName: "pyq-demo.pdf",
    size: "4.3 KB",
    badge: "Sample PDF",
  },
  {
    title: "Most Repeated Topics (Sample Edition)",
    subject: "High-Frequency Concepts",
    description: "Curated recurrence map of the most frequently tested topics across Mathematics and Science.",
    fileUrl: "/demo-materials/repeated-topics-demo.pdf",
    fileName: "repeated-topics-demo.pdf",
    size: "3.7 KB",
    badge: "Sample PDF",
  },
  {
    title: "Important Questions (Sample Edition)",
    subject: "Concept Practice Bank",
    description: "Targeted 3-mark and 5-mark board pattern problems designed for daily speed-and-accuracy drills.",
    fileUrl: "/demo-materials/important-questions-demo.pdf",
    fileName: "important-questions-demo.pdf",
    size: "3.9 KB",
    badge: "Sample PDF",
  },
  {
    title: "Board Exam Guide (Sample Edition)",
    subject: "Revision & Strategy",
    description: "30-day countdown timetable blueprint, answer sheet presentation tactics, and exam hall strategy.",
    fileUrl: "/demo-materials/board-exam-guide-demo.pdf",
    fileName: "board-exam-guide-demo.pdf",
    size: "3.6 KB",
    badge: "Sample PDF",
  },
];

const WEIGHTAGE_DATA = [
  {
    subject: "Mathematics (Standard / Basic)",
    units: [
      { unit: "Unit I: Number Systems (Real Numbers)", marks: "06" },
      { unit: "Unit II: Algebra (Polynomials, Linear Eq, Quadratic Eq, AP)", marks: "20" },
      { unit: "Unit III: Coordinate Geometry", marks: "06" },
      { unit: "Unit IV: Geometry (Triangles, Circles)", marks: "15" },
      { unit: "Unit V: Trigonometry & Heights and Distances", marks: "12" },
      { unit: "Unit VI: Mensuration (Areas & Surface Volumes)", marks: "10" },
      { unit: "Unit VII: Statistics & Probability", marks: "11" },
    ],
    total: "80 Marks (Theory) + 20 Marks (Internal)",
  },
  {
    subject: "Science",
    units: [
      { unit: "Unit I: Chemical Substances — Nature & Behaviour", marks: "25" },
      { unit: "Unit II: World of Living (Life Processes, Reproduction, Heredity)", marks: "25" },
      { unit: "Unit III: Natural Phenomena (Light Reflection & Refraction, Human Eye)", marks: "12" },
      { unit: "Unit IV: Effects of Current (Electricity & Magnetic Effects)", marks: "13" },
      { unit: "Unit V: Natural Resources (Our Environment)", marks: "05" },
    ],
    total: "80 Marks (Theory) + 20 Marks (Internal)",
  },
  {
    subject: "Social Science",
    units: [
      { unit: "India and the Contemporary World – II (History)", marks: "20" },
      { unit: "Contemporary India – II (Geography)", marks: "20" },
      { unit: "Democratic Politics – II (Political Science)", marks: "20" },
      { unit: "Understanding Economic Development (Economics)", marks: "20" },
    ],
    total: "80 Marks (Theory) + 20 Marks (Internal)",
  },
];

export default function FreeResourcesPage() {
  return (
    <main className="min-h-screen bg-[#f7f2ea] text-[#24131b]">
      {/* Top Header */}
      <header className="border-b border-[#e3d6c6] bg-[#fbf5ee]/90 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#6e1f3d] hover:text-[#3b1023]">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/study-material" className="rounded-full bg-[#6e1f3d] px-4 py-2 text-xs font-bold text-white hover:bg-[#53172e] transition">
              View Complete Kit (₹159)
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
        {/* Intro */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#d9bc98] bg-[#f2e6d6] px-4 py-1 text-[11px] font-bold tracking-widest text-[#6e1f3d] uppercase">
          <Sparkles size={13} /> Free Student Study Vault
        </div>
        <h1 className="mt-4 font-serif text-3xl md:text-5xl font-bold tracking-tight text-[#3b1023]">
          CBSE Class 10 Free Resources & Blueprints
        </h1>
        <div className="grid lg:grid-cols-[1.2fr_.8fr] items-center gap-8 mt-3">
          <div>
            <p className="text-sm md:text-base leading-relaxed text-[#5c3f4e] max-w-2xl">
              Start your preparation with verified official chapter weightage breakdowns, marking structure blueprints, and free sample PDF chapters from the Book Agent study library.
            </p>
            <div className="mt-4 inline-block rotate-[-1.5deg] rounded-lg border border-amber-300 bg-amber-100/80 px-3.5 py-1.5 text-xs text-[#5c2438]">
              <span className="font-hand text-base font-bold text-[#752038]">✎ Free Note: </span>
              In sample PDFs ko print out karke practice table par rakh lo!
            </div>
          </div>

          {/* Natural Scroll Meme #1: Beside free sample headers */}
          <div className="flex justify-center lg:justify-end">
            <ScrollMarginMeme
              src="/memes/free-1.jpg"
              alt="Topper Sharing Notes Meme"
              handwrittenNote="Class topper sharing handwritten notes in group 🤝"
              tag="FREE NOTES"
              rotation={2.2}
              side="right"
            />
          </div>
        </div>

        {/* Free Sample PDFs Grid */}
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-[#3b1023]">
            Download Free Sample Study PDFs
          </h2>
          <p className="mt-1 text-xs text-[#765e68]">
            Instant access — no credit card or account required for demo samples.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {FREE_SAMPLES.map((sample) => (
              <div key={sample.title} className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-6 shadow-sm flex flex-col justify-between hover:border-[#6e1f3d]/40 transition">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6e1f3d] bg-[#f7ebe8] px-2.5 py-1 rounded-full">
                      {sample.subject}
                    </span>
                    <span className="text-xs text-[#765e68]">{sample.size}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-bold text-[#3b1023]">{sample.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5c3f4e]">{sample.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#e3d6c6] flex items-center justify-between">
                  <a
                    href={sample.fileUrl}
                    download={sample.fileName}
                    className="inline-flex items-center gap-2 rounded-full bg-[#6e1f3d] px-4 py-2 text-xs font-bold text-white hover:bg-[#53172e] transition"
                  >
                    <Download size={14} /> Download PDF
                  </a>
                  <Link href="/study-material" className="text-xs font-semibold text-[#6e1f3d] hover:underline">
                    Get Full Version →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Natural Scroll Meme #2: Beside blueprint section */}
        <div className="my-12 flex justify-center">
          <ScrollMarginMeme
            src="/memes/free-2.jpg"
            alt="Free Blueprint Meme"
            handwrittenNote="Getting official CBSE blueprints for ₹0... Paisa hi paisa hoga! 🎁"
            tag="FREE BLUEPRINT"
            rotation={-2}
            side="left"
          />
        </div>

        {/* Official Weightage Breakdown Section */}
        <section className="mt-8">
          <h2 className="font-serif text-2xl font-bold text-[#3b1023]">
            Official CBSE Class 10 Blueprint & Unit Weightage
          </h2>
          <p className="mt-1 text-xs text-[#765e68]">
            Prioritize your study time according to marks distribution. Focus your first 4 weeks on the top-weighted units.
          </p>

          <div className="mt-8 space-y-6">
            {WEIGHTAGE_DATA.map((subjectData) => (
              <div key={subjectData.subject} className="rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-6 sm:p-8 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3d6c6] pb-4">
                  <h3 className="font-serif text-xl font-bold text-[#3b1023]">{subjectData.subject}</h3>
                  <span className="text-xs font-bold text-[#286746] bg-[#eef7f0] px-3 py-1 rounded-full">
                    {subjectData.total}
                  </span>
                </div>

                <div className="mt-4 divide-y divide-[#f0e6da]">
                  {subjectData.units.map((u) => (
                    <div key={u.unit} className="flex items-center justify-between py-3 text-xs">
                      <span className="text-[#3b1023] font-medium">{u.unit}</span>
                      <span className="font-bold text-[#6e1f3d] bg-[#fbf5ee] px-2.5 py-0.5 rounded border border-[#e3d6c6]">
                        {u.marks} Marks
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Natural Scroll Meme #3: Beside golden rules */}
        <div className="my-12 flex justify-center">
          <ScrollMarginMeme
            src="/memes/free-3.jpg"
            alt="Formula Sheets Chill Meme"
            handwrittenNote="Formula sheets download karne ke baad: Vishram kijiye ✨"
            tag="MINDMAP CHILL"
            rotation={1.8}
            side="right"
          />
        </div>

        {/* Top 5 Revision Rules */}
        <section className="washi-tape-top mt-8 rounded-3xl border border-[#e3d6c6] bg-[#fbf5ee] p-8 sm:p-10">
          <h2 className="font-serif text-2xl font-bold text-[#3b1023]">5 Golden Rules for CBSE Class 10 Exam Prep</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs">
              <span className="font-serif text-lg font-bold text-[#6e1f3d]">01</span>
              <h4 className="mt-1 font-bold text-xs text-[#3b1023]">NCERT is Non-Negotiable</h4>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#765e68]">
                Every single board exam question originates from NCERT definitions, in-text exercises, or miscellaneous problems.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs">
              <span className="font-serif text-lg font-bold text-[#6e1f3d]">02</span>
              <h4 className="mt-1 font-bold text-xs text-[#3b1023]">Step-Wise Presentation</h4>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#765e68]">
                CBSE awards partial credit. Even if the final numerical calculation fails, writing the given formula and substitutions secures 70% of marks.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs">
              <span className="font-serif text-lg font-bold text-[#6e1f3d]">03</span>
              <h4 className="mt-1 font-bold text-xs text-[#3b1023]">Diagrams with Clean Labels</h4>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#765e68]">
                Draw neat pencil diagrams with straight ruler label lines for Science and Geography. Examiners reward visual clarity.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs">
              <span className="font-serif text-lg font-bold text-[#6e1f3d]">04</span>
              <h4 className="mt-1 font-bold text-xs text-[#3b1023]">Time 3-Hour Practice Runs</h4>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#765e68]">
                Attempt at least 3 full-length papers strictly between 10:30 AM and 1:30 PM to train your mental stamina for the real board slot.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e3d6c6] bg-white p-5 shadow-xs sm:col-span-2 lg:col-span-1">
              <span className="font-serif text-lg font-bold text-[#6e1f3d]">05</span>
              <h4 className="mt-1 font-bold text-xs text-[#3b1023]">Analyze Your Weak Spots</h4>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#765e68]">
                Maintain an &ldquo;error notebook&rdquo;. Re-attempt every question you lost marks on until you can solve it without hints.
              </p>
            </div>
          </div>
        </section>

        {/* Upgrade Banner */}
        <section className="mt-14 rounded-3xl bg-[#3b1023] p-8 md:p-10 text-white text-center sm:text-left sm:flex sm:items-center sm:justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#f4d9b7]">Unlock Full Access</span>
            <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Want all 4 comprehensive guides?</h3>
            <p className="mt-1 text-xs text-[#ead9ce]/80 max-w-md">
              Full chapter-wise PYQs with step solutions, complete recurrence maps, and comprehensive question banks for only ₹159.
            </p>
          </div>
          <Link
            href="/study-material"
            className="mt-6 sm:mt-0 inline-flex items-center gap-2 rounded-full bg-[#d9bc98] px-7 py-3.5 text-xs font-bold text-[#3b1023] hover:bg-white transition shrink-0"
          >
            Get Complete Kit (₹159)
          </Link>
        </section>
      </div>
      
    </main>
  );
}
