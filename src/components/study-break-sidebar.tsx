"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Coffee, Heart, ChevronRight, ChevronLeft, Flame, Sparkles } from "lucide-react";

export type MemeCategory =
  | "home"
  | "catalogue"
  | "pyq"
  | "repeated"
  | "important"
  | "guide"
  | "free-resources";

type Meme = {
  id: string;
  src: string;
  tag: string;
  initialLikes: number;
};

const CATEGORY_MEMES: Record<MemeCategory, Meme[]> = {
  home: [
    {
      id: "home-1",
      src: "/memes/home-1.jpg",
      tag: "BOARD REALITY 🔥",
      initialLikes: 2840,
    },
    {
      id: "home-2",
      src: "/memes/home-2.jpg",
      tag: "RELATIVE TENSION 💀",
      initialLikes: 3410,
    },
    {
      id: "home-3",
      src: "/memes/home-3.jpg",
      tag: "PROCRASTINATION 😂",
      initialLikes: 2950,
    },
    {
      id: "home-4",
      src: "/memes/home-4.jpg",
      tag: "EXAM HALL SHOCK 😳",
      initialLikes: 3120,
    },
  ],
  catalogue: [
    {
      id: "cat-1",
      src: "/memes/cat-1.jpg",
      tag: "SMART PREP 😎",
      initialLikes: 2680,
    },
    {
      id: "cat-2",
      src: "/memes/cat-2.jpg",
      tag: "BOOK OVERLOAD 📚",
      initialLikes: 3340,
    },
    {
      id: "cat-3",
      src: "/memes/cat-3.jpg",
      tag: "KALEEN BHAIYA WISDOM 👑",
      initialLikes: 3890,
    },
    {
      id: "cat-4",
      src: "/memes/cat-4.jpg",
      tag: "STUDY SMARTER 🐶",
      initialLikes: 2470,
    },
  ],
  pyq: [
    {
      id: "pyq-1",
      src: "/memes/pyq-1.jpg",
      tag: "PYQ JACKPOT 🎯",
      initialLikes: 4120,
    },
    {
      id: "pyq-2",
      src: "/memes/pyq-2.jpg",
      tag: "SECRET WEAPON 🤫",
      initialLikes: 3560,
    },
    {
      id: "pyq-3",
      src: "/memes/pyq-3.jpg",
      tag: "PYQ REALITY 👀",
      initialLikes: 2980,
    },
  ],
  repeated: [
    {
      id: "rep-1",
      src: "/memes/rep-1.jpg",
      tag: "100% REPEATED ⚡",
      initialLikes: 3740,
    },
    {
      id: "rep-2",
      src: "/memes/rep-2.jpg",
      tag: "HIGH WEIGHTAGE 🎯",
      initialLikes: 3290,
    },
    {
      id: "rep-3",
      src: "/memes/rep-3.jpg",
      tag: "SMART HACK 🚀",
      initialLikes: 3620,
    },
  ],
  important: [
    {
      id: "imp-1",
      src: "/memes/imp-1.jpg",
      tag: "MATHS JUGAD 📐",
      initialLikes: 4230,
    },
    {
      id: "imp-2",
      src: "/memes/imp-2.jpg",
      tag: "PHYSICS PANIC ⚡",
      initialLikes: 3810,
    },
    {
      id: "imp-3",
      src: "/memes/imp-3.jpg",
      tag: "CASE STUDY BOSS 🐶",
      initialLikes: 3150,
    },
  ],
  guide: [
    {
      id: "guide-1",
      src: "/memes/guide-1.jpg",
      tag: "TIMETABLE TRUTH ⏰",
      initialLikes: 4420,
    },
    {
      id: "guide-2",
      src: "/memes/guide-2.jpg",
      tag: "EXAM HALL PANIC 🏃",
      initialLikes: 3910,
    },
    {
      id: "guide-3",
      src: "/memes/guide-3.jpg",
      tag: "TOPPER FLEX 🏆",
      initialLikes: 3670,
    },
  ],
  "free-resources": [
    {
      id: "free-1",
      src: "/memes/free-1.jpg",
      tag: "TOPPER NOTES 🤝",
      initialLikes: 3890,
    },
    {
      id: "free-2",
      src: "/memes/free-2.jpg",
      tag: "FREE BLUEPRINT 🎁",
      initialLikes: 4560,
    },
    {
      id: "free-3",
      src: "/memes/free-3.jpg",
      tag: "MINDMAP CHILL ✨",
      initialLikes: 3420,
    },
  ],
};

interface StudyBreakSidebarProps {
  category?: MemeCategory;
  inlineOnly?: boolean;
}

export default function StudyBreakSidebar({
  category = "home",
  inlineOnly = false,
}: StudyBreakSidebarProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const memes = CATEGORY_MEMES[category] || CATEGORY_MEMES.home;
  const safeIndex = currentIndex % memes.length;
  const currentMeme = memes[safeIndex];

  // Auto-cycle memes every 8 seconds unless mouse is hovered
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % memes.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [isPaused, memes.length]);

  const [likes, setLikes] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    Object.values(CATEGORY_MEMES).forEach((list) => {
      list.forEach((m) => {
        map[m.id] = m.initialLikes;
      });
    });
    return map;
  });

  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  function toggleLike(id: string) {
    setLikedMap((prev) => {
      const isLiked = prev[id];
      setLikes((l) => ({ ...l, [id]: (l[id] || 0) + (isLiked ? -1 : 1) }));
      return { ...prev, [id]: !isLiked };
    });
  }

  function nextMeme() {
    setCurrentIndex((prev) => (prev + 1) % memes.length);
  }

  function prevMeme() {
    setCurrentIndex((prev) => (prev - 1 + memes.length) % memes.length);
  }

  // Render the core Meme Card
  const renderMemeCard = (isSidebar: boolean) => (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="overflow-hidden rounded-3xl border-2 border-[#6e1f3d]/25 bg-[#fffdf8] shadow-[0_20px_50px_rgba(59,16,35,.18)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#e3d6c6] bg-[#fbf5ee] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#6e1f3d] text-[#f4d9b7]">
            <Coffee size={14} />
          </span>
          <div>
            <h4 className="font-serif text-xs font-bold text-[#3b1023] leading-none">Class 10 Daily Meme Break</h4>
            <span className="text-[9px] font-semibold text-[#8b4560]">Natural Real Photo Meme ☕</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-900">
            <Sparkles size={10} className="text-amber-600" /> Auto-Rotating
          </span>
        </div>
      </div>

      <div className="p-3.5 space-y-3">
        {/* Tag & Counter */}
        <div className="flex items-center justify-between text-[10px] font-bold">
          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-rose-900 font-extrabold uppercase tracking-wider">
            {currentMeme.tag}
          </span>
          <span className="text-[#a17b58]">
            0{safeIndex + 1} / 0{memes.length}
          </span>
        </div>

        {/* Meme Card Area - Real Photographic Image */}
        <div className="overflow-hidden rounded-2xl border border-[#cbd5e1] bg-black/5 shadow-inner">
          <div className="relative aspect-square w-full bg-[#1b1216]">
            <Image
              src={currentMeme.src}
              alt={currentMeme.tag}
              fill
              sizes={isSidebar ? "320px" : "400px"}
              className="object-contain"
              priority
            />
          </div>
        </div>

        {/* Interactive Like Counter & Relatable Badge */}
        <div className="flex items-center justify-between border-t border-[#f0e6da] pt-2 text-xs">
          <button
            type="button"
            onClick={() => toggleLike(currentMeme.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold transition shadow-xs cursor-pointer ${
              likedMap[currentMeme.id]
                ? "bg-rose-100 text-rose-700"
                : "bg-[#fbf5ee] text-[#765e68] border border-[#e3d6c6] hover:bg-rose-50 hover:text-rose-600"
            }`}
          >
            <Heart
              size={13}
              className={likedMap[currentMeme.id] ? "fill-rose-600 text-rose-600" : ""}
            />
            {likes[currentMeme.id] ?? currentMeme.initialLikes}
          </button>
          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-800">
            <Flame size={12} className="text-amber-600" /> 100% Relatable
          </span>
        </div>

        {/* Next / Previous Controls */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={prevMeme}
            className="flex flex-1 items-center justify-center gap-1 rounded-full border border-[#e3d6c6] bg-white py-1.5 text-xs font-bold text-[#6e1f3d] hover:bg-[#fbf5ee] transition cursor-pointer"
          >
            <ChevronLeft size={13} /> Prev
          </button>
          <button
            type="button"
            onClick={nextMeme}
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#6e1f3d] py-1.5 text-xs font-bold text-white hover:bg-[#54152e] transition cursor-pointer"
          >
            Next Meme <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );

  if (inlineOnly) {
    return <div className="w-full max-w-md mx-auto my-8">{renderMemeCard(false)}</div>;
  }

  return (
    <>
      {/* 1. NATURAL DESKTOP DISPLAY: Permanently Open Right Side Column (No clicking needed!) */}
      <aside
        aria-label="Class 10 Study Memes Side Bar"
        className="fixed top-24 right-5 z-40 hidden xl:block w-[310px] transition-all duration-300"
      >
        {renderMemeCard(true)}
      </aside>

      {/* 2. NATURAL MOBILE/TABLET DISPLAY: Seamlessly Visible In-Page Section (No clicking needed!) */}
      <div className="xl:hidden w-full max-w-sm mx-auto my-10 px-4">
        {renderMemeCard(false)}
      </div>
    </>
  );
}
