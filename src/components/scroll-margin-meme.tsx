"use client";

import Image from "next/image";

interface ScrollMarginMemeProps {
  src: string;
  alt: string;
  handwrittenNote: string;
  side?: "left" | "right";
  rotation?: number;
  tag?: string;
  className?: string;
}

export default function ScrollMarginMeme({
  src,
  alt,
  handwrittenNote,
  side = "right",
  rotation = 2,
  tag,
  className = "",
}: ScrollMarginMemeProps) {
  const rotStyle = { transform: `rotate(${rotation}deg)` };

  return (
    <div
      className={`relative z-10 transition-transform duration-300 hover:scale-105 ${className}`}
      style={rotStyle}
    >
      {/* Handcrafted Polaroid Card */}
      <div className="polaroid-card washi-tape-top max-w-[270px] sm:max-w-[290px] mx-auto">
        {/* Top Tag Stamp */}
        {tag && (
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="font-mono text-[9px] font-extrabold uppercase tracking-widest text-[#752038]">
              ★ {tag}
            </span>
            <span className="font-hand text-xs text-[#a16207]">100% Relatable</span>
          </div>
        )}

        {/* Real Photo Meme */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xs border border-[#e2d5c3] bg-[#1a0f14]">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="290px"
            className="object-contain"
            loading="lazy"
          />
        </div>

        {/* Handwritten Student Note / Doodle underneath */}
        <div className="mt-2.5 px-1">
          <p className="font-hand text-sm font-bold leading-snug text-[#3b1023] sm:text-base">
            {side === "left" ? "⤷ " : ""}
            {handwrittenNote}
            {side === "right" ? " ⤶" : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
