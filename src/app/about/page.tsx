import Link from "next/link";
import { ArrowLeft, Heart, Shield, Sparkles, Target } from "lucide-react";

export const metadata = {
  title: "About Us · Book Agent | CBSE Class 10 Study Material",
  description: "Learn about the mission behind Book Agent — simplifying CBSE Class 10 board preparation with high-yield, authentic digital study guides.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f7f2ea] text-[#24131b]">
      {/* Header */}
      <header className="border-b border-[#e3d6c6] bg-[#fbf5ee]/90 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#6e1f3d] hover:text-[#3b1023]">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/study-material" className="rounded-full bg-[#6e1f3d] px-4 py-2 text-xs font-bold text-white hover:bg-[#53172e] transition">
              Explore Study Kit
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="mx-auto max-w-4xl px-6 py-12 md:py-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#d9bc98] bg-[#f2e6d6] px-4 py-1 text-[11px] font-bold tracking-widest text-[#6e1f3d] uppercase">
          <Sparkles size={13} /> The Book Agent Story
        </div>
        <h1 className="mt-4 font-serif text-3xl md:text-5xl font-bold tracking-tight text-[#3b1023] leading-tight">
          Boards are coming. <br className="hidden sm:inline" />
          <span className="italic font-normal">Panic is optional.</span>
        </h1>
        <p className="mt-4 text-base md:text-lg leading-relaxed text-[#5c3f4e]">
          We built Book Agent out of a simple observation: CBSE Class 10 students don&apos;t need another 800-page heavy reference book that collects dust on the study table. They need razor-sharp clarity on what examiners actually reward.
        </p>

        {/* Core Principles */}
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6e1f3d] text-white mb-4">
              <Target size={20} />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#3b1023]">Zero Fluff</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#765e68]">
              Every page is designed to earn marks. We focus on recurring question formats, step-wise marking schemes, and high-frequency topics.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#286746] text-white mb-4">
              <Shield size={20} />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#3b1023]">CBSE Aligned</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#765e68]">
              Updated strictly for the latest CBSE Class 10 syllabus, rationalized NCERT chapters, and recent board sample paper blueprints.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fffdf8] p-6 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8a6544] text-white mb-4">
              <Heart size={20} />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#3b1023]">Affordable & Digital</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#765e68]">
              No ₹5,000 coaching package lock-in. Premium, verified PDF study guides starting at just ₹39, accessible instantly anywhere.
            </p>
          </div>
        </div>

        {/* Narrative Section */}
        <section className="mt-14 rounded-3xl border border-[#e3d6c6] bg-[#fffdf8] p-8 md:p-10 shadow-sm">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#3b1023]">
            Why 10 Years of Board Analysis Matters
          </h2>
          <div className="mt-4 space-y-4 text-xs md:text-sm leading-relaxed text-[#4b2635]">
            <p>
              When analyzing over a decade of CBSE Class 10 board examination papers, a striking pattern emerges: nearly <strong>70% of exam marks</strong> revolve around a core set of fundamental concepts tested with varying numerical values or contextual framing.
            </p>
            <p>
              Students often spend weeks memorizing obscure footnotes while missing the predictable 5-mark proofs in Triangles, the balancing of redox reactions in Science, or the map-work hotspots in Social Science.
            </p>
            <p>
              Book Agent strips away the overwhelm. We catalogued every past year question, categorized them by recurrence frequency, and paired them with the official CBSE step marking criteria so students know exactly how to structure answers for maximum credit.
            </p>
          </div>

          <div className="mt-8 border-t border-[#e3d6c6] pt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#6e1f3d] text-white font-bold text-xs">BA</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#3b1023] text-white font-bold text-xs">10</span>
              </div>
              <div>
                <p className="text-xs font-bold text-[#3b1023]">Book Agent Editorial Board</p>
                <p className="text-[11px] text-[#765e68]">Class 10 CBSE Subject Specialists</p>
              </div>
            </div>

            <Link href="/study-material" className="inline-flex items-center gap-2 text-xs font-bold text-[#6e1f3d] hover:underline">
              Browse All Resources →
            </Link>
          </div>
        </section>

        {/* Trust Badges */}
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 text-center">
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fbf5ee] p-4">
            <p className="font-serif text-2xl font-bold text-[#6e1f3d]">100%</p>
            <p className="mt-1 text-[11px] text-[#765e68]">CBSE Aligned</p>
          </div>
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fbf5ee] p-4">
            <p className="font-serif text-2xl font-bold text-[#6e1f3d]">Instant</p>
            <p className="mt-1 text-[11px] text-[#765e68]">PDF Delivery</p>
          </div>
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fbf5ee] p-4">
            <p className="font-serif text-2xl font-bold text-[#6e1f3d]">Permanent</p>
            <p className="mt-1 text-[11px] text-[#765e68]">Account Access</p>
          </div>
          <div className="rounded-2xl border border-[#e3d6c6] bg-[#fbf5ee] p-4">
            <p className="font-serif text-2xl font-bold text-[#6e1f3d]">15k+ Stress</p>
            <p className="mt-1 text-[11px] text-[#765e68]">Tested Infrastructure</p>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="mt-14 rounded-3xl bg-[#3b1023] p-8 md:p-10 text-white text-center">
          <h2 className="font-serif text-2xl md:text-3xl font-bold">Ready to streamline your board prep?</h2>
          <p className="mt-2 text-xs md:text-sm text-[#ead9ce]/80 max-w-md mx-auto">
            Get instant access to our curated chapter-wise materials or download a free demo sample to experience the clarity yourself.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/study-material" className="rounded-full bg-[#d9bc98] px-6 py-3 text-xs font-bold text-[#3b1023] hover:bg-white transition">
              Get the Complete Kit (₹159)
            </Link>
            <Link href="/free-resources" className="rounded-full border border-white/30 px-6 py-3 text-xs font-bold text-white hover:bg-white/10 transition">
              View Free Resources
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
