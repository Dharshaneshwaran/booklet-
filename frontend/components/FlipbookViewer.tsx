"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  MoreHorizontal,
  Sparkles,
} from "lucide-react";
import { MagazinePage } from "./LayoutRenderer";
import type { LayoutDoc } from "@/lib/api";

interface FlipbookViewerProps {
  layout: LayoutDoc;
  images: string[];
  isGenerating?: boolean;
  /** Optional title shown above the flipbook. Defaults to "Scratch Magazine". */
  brandTitle?: string;
  /** Optional tagline shown below the title. */
  brandSubtitle?: string;
  /** Thumbnails shown on the left, mimicking "previous issues". */
  thumbnails?: Array<{ title: string; imageSrc?: string; accent?: string }>;
}

export default function FlipbookViewer({
  layout,
  images,
  isGenerating,
  brandTitle = "Scratch Magazine",
  brandSubtitle = "Masters\u2019 Union\u2019s official magazine, capturing insights, ideas, & industry trends. Stay informed on the latest developments on campus.",
  thumbnails,
}: FlipbookViewerProps) {
  const pages = layout.pages;
  const totalPages = pages.length;

  // Which spread we're on. A "spread" shows two pages side by side (left + right).
  // Page 0 is always shown alone (as the cover) — subsequent pairs are (1,2), (3,4)...
  const spreadCount = totalPages <= 1 ? 1 : 1 + Math.ceil((totalPages - 1) / 2);
  const [spread, setSpread] = useState(0);
  const [flipping, setFlipping] = useState<"none" | "next" | "prev">("none");

  const { leftIndex, rightIndex } = useMemo(() => {
    if (spread === 0) return { leftIndex: null as number | null, rightIndex: 0 };
    const left = 1 + (spread - 1) * 2;
    const right = left + 1;
    return {
      leftIndex: left < totalPages ? left : null,
      rightIndex: right < totalPages ? right : null,
    };
  }, [spread, totalPages]);

  const goto = (target: number) => {
    if (target < 0 || target >= spreadCount || target === spread) return;
    setFlipping(target > spread ? "next" : "prev");
    setSpread(target);
    window.setTimeout(() => setFlipping("none"), 450);
  };

  const next = () => goto(spread + 1);
  const prev = () => goto(spread - 1);
  const first = () => goto(0);
  const last = () => goto(spreadCount - 1);

  // Keyboard nav
  const containerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Home") first();
      else if (e.key === "End") last();
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spread, spreadCount]);

  // Pages currently visible (for the "X-Y/N" label)
  const visibleLabel = useMemo(() => {
    if (spread === 0) return `1/${totalPages}`;
    if (leftIndex !== null && rightIndex !== null)
      return `${leftIndex + 1}-${rightIndex + 1}/${totalPages}`;
    if (leftIndex !== null) return `${leftIndex + 1}/${totalPages}`;
    return `${(rightIndex ?? 0) + 1}/${totalPages}`;
  }, [spread, leftIndex, rightIndex, totalPages]);

  const progressPct = spreadCount <= 1 ? 100 : (spread / (spreadCount - 1)) * 100;

  // Ambient decorative shapes (subtle zap-like curves in the bg)
  return (
    <div
      ref={containerRef}
      tabIndex={0}
      className="relative w-full rounded-3xl overflow-hidden bg-white text-slate-900 border border-slate-200 shadow-[0_20px_60px_-25px_rgba(15,23,42,0.2)] outline-none select-none"
    >
      {/* Ambient background flourishes */}
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-orange-500/10 blur-3xl" />
        <div className="absolute top-1/3 right-0 w-[420px] h-[420px] rounded-full bg-yellow-500/10 blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative z-10 pt-10 pb-6 text-center px-8">
        <h2 className="text-3xl md:text-4xl font-serif italic tracking-tight">
          <span className="not-italic font-black">Scratch</span>{" "}
          <span className="font-light">Magazine</span>
        </h2>
        <p className="mt-3 text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {brandSubtitle}
        </p>
        {isGenerating && (
          <div className="mt-4 inline-flex items-center gap-2 bg-slate-100 text-slate-700 text-[11px] font-bold px-3 py-1.5 rounded-full border border-slate-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>AI is arranging your layout…</span>
          </div>
        )}
        <div className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-slate-500">
          <Sparkles className="w-3 h-3 text-orange-400" />
          <span>AI Layout · {layout.generatedBy || "auto"} · {totalPages} pages</span>
        </div>
      </div>

      {/* Main viewer row */}
      <div className="relative z-10 grid grid-cols-12 gap-6 px-4 md:px-8 pb-6 items-center">
        {/* Left thumbnails column */}
        <div className="hidden md:flex col-span-2 flex-col gap-4 items-center">
          {(thumbnails ?? defaultThumbnails(pages, images)).slice(0, 3).map((t, i) => (
            <div
              key={i}
              className="w-full rounded-md overflow-hidden aspect-[3/4] shadow-lg border border-white/10"
              style={{
                background: t.imageSrc
                  ? `center/cover no-repeat url(${JSON.stringify(t.imageSrc)})`
                  : `linear-gradient(180deg, ${t.accent ?? "#f97316"}, #0f172a)`,
              }}
            >
              <div className="w-full h-full flex flex-col justify-end p-2 bg-gradient-to-t from-black/60 to-transparent">
                <span className="text-[10px] font-black uppercase tracking-tight leading-tight">
                  {t.title}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Book */}
        <div className="col-span-12 md:col-span-8 relative">
          <div className="relative mx-auto w-full max-w-4xl">
            {/* Chevron: previous */}
            <button
              onClick={prev}
              disabled={spread === 0}
              aria-label="Previous page"
              className="absolute left-[-14px] md:left-[-38px] top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 border border-white/15 hover:bg-black/80 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
            {/* Chevron: next */}
            <button
              onClick={next}
              disabled={spread >= spreadCount - 1}
              aria-label="Next page"
              className="absolute right-[-14px] md:right-[-38px] top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/60 border border-white/15 hover:bg-black/80 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>

            {/* Book chassis */}
            <div
              className={`relative bg-transparent rounded-lg shadow-none p-3 md:p-4 flex justify-center gap-0 book-flip-${flipping}`}
              style={{ perspective: 2200 }}
            >
              {/* Left page (spread) */}
              <div className="w-1/2 aspect-[1/1.414] bg-white rounded-l-md overflow-hidden relative border-r border-black/10">
                {spread === 0 ? (
                  <div className="w-full h-full bg-white" />
                ) : leftIndex !== null ? (
                  <MagazinePage
                    page={pages[leftIndex]}
                    pageNumber={leftIndex + 1}
                    totalPages={totalPages}
                    images={images}
                    theme={layout.theme}
                    articleTitle={layout.articleTitle}
                    forceSingleColumn
                  />
                ) : (
                  <div className="w-full h-full bg-neutral-900" />
                )}
                {/* Inner shadow toward spine */}
                <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-black/20 to-transparent" />
              </div>

              {/* Right page (spread) */}
              <div className="w-1/2 aspect-[1/1.414] bg-white rounded-r-md overflow-hidden relative">
                {rightIndex !== null ? (
                  <MagazinePage
                    page={pages[rightIndex]}
                    pageNumber={rightIndex + 1}
                    totalPages={totalPages}
                    images={images}
                    theme={layout.theme}
                    articleTitle={layout.articleTitle}
                    forceSingleColumn
                  />
                ) : (
                  <div className="w-full h-full bg-white" />
                )}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/20 to-transparent" />
              </div>

              {/* Vertical "SEE MORE" tab on the right edge (decorative) */}
              <div className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 flex-col items-center gap-1 text-[9px] uppercase tracking-widest font-bold text-white/80 bg-orange-500/90 rounded-l-md px-1 py-2">
                <span className="rotate-180" style={{ writingMode: "vertical-rl" }}>
                  See more
                </span>
              </div>
            </div>

            {/* Bottom control bar: first/last + progress + kebab */}
            <div className="mt-3 flex items-center gap-3 text-slate-600 text-[11px]">
              <button
                onClick={first}
                disabled={spread === 0}
                aria-label="First page"
                className="w-7 h-7 rounded-full hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <span className="font-mono min-w-[64px]">{visibleLabel}</span>

              {/* Progress track */}
              <div className="flex-1 h-[3px] bg-slate-200 rounded-full relative">
                <div
                  className="absolute inset-y-0 left-0 bg-slate-900 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
                <button
                  onMouseDown={(e) => {
                    const track = e.currentTarget.parentElement as HTMLDivElement;
                    const onMove = (ev: MouseEvent) => {
                      const rect = track.getBoundingClientRect();
                      const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
                      goto(Math.round(ratio * (spreadCount - 1)));
                    };
                    const onUp = () => {
                      window.removeEventListener("mousemove", onMove);
                      window.removeEventListener("mouseup", onUp);
                    };
                    window.addEventListener("mousemove", onMove);
                    window.addEventListener("mouseup", onUp);
                  }}
                  aria-label="Scrub"
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-900 shadow"
                  style={{ left: `calc(${progressPct}% - 6px)` }}
                />
              </div>

              <button
                onClick={last}
                disabled={spread >= spreadCount - 1}
                aria-label="Last page"
                className="w-7 h-7 rounded-full hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
              <button
                aria-label="More"
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right filler column keeps the layout symmetrical */}
        <div className="hidden md:block col-span-2" />
      </div>

      {/* Inline styles for flip animation */}
      <style jsx>{`
        .book-flip-next {
          animation: flipNext 450ms ease-out;
        }
        .book-flip-prev {
          animation: flipPrev 450ms ease-out;
        }
        @keyframes flipNext {
          0% {
            transform: perspective(2200px) rotateY(0deg);
          }
          50% {
            transform: perspective(2200px) rotateY(-4deg);
          }
          100% {
            transform: perspective(2200px) rotateY(0deg);
          }
        }
        @keyframes flipPrev {
          0% {
            transform: perspective(2200px) rotateY(0deg);
          }
          50% {
            transform: perspective(2200px) rotateY(4deg);
          }
          100% {
            transform: perspective(2200px) rotateY(0deg);
          }
        }
      `}</style>
    </div>
  );
}

// Fallback thumbnails: derive from any images in the layout (cover images etc.)
function defaultThumbnails(
  pages: LayoutDoc["pages"],
  images: string[],
): Array<{ title: string; imageSrc?: string; accent?: string }> {
  const results: Array<{ title: string; imageSrc?: string; accent?: string }> = [];
  const titles = pages
    .flatMap((p) => p.blocks.filter((b) => b.type === "title" || b.type === "heading"))
    .map((b) => b.text ?? "");

  const primary = "#f97316";
  const secondary = "#0ea5e9";
  const tertiary = "#a855f7";
  const accents = [primary, secondary, tertiary];

  images.slice(0, 3).forEach((img, i) => {
    results.push({
      title: titles[i] || `Issue ${i + 1}`,
      imageSrc: img,
      accent: accents[i],
    });
  });

  while (results.length < 3) {
    results.push({
      title: `Issue ${results.length + 1}`,
      accent: accents[results.length % accents.length],
    });
  }
  return results;
}
