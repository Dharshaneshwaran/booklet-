"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  Loader2, MoreHorizontal, Sparkles,
} from "lucide-react";
import { MagazinePage } from "./LayoutRenderer";
import type { LayoutDoc } from "@/lib/api";

interface FlipbookViewerProps {
  layout: LayoutDoc;
  images: string[];
  isGenerating?: boolean;
  brandTitle?: string;
  brandSubtitle?: string;
  thumbnails?: Array<{ title: string; imageSrc?: string; accent?: string }>;
}

export default function FlipbookViewer({
  layout, images, isGenerating,
  brandTitle: _brandTitle = "Scratch Magazine",
  brandSubtitle = "Masters\u2019 Union\u2019s official magazine, capturing insights, ideas, & industry trends.",
  thumbnails,
}: FlipbookViewerProps) {
  const pages = layout.pages;
  const totalPages = pages.length;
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
  }, [spread, spreadCount]);

  const visibleLabel = useMemo(() => {
    if (spread === 0) return `1/${totalPages}`;
    if (leftIndex !== null && rightIndex !== null) return `${leftIndex + 1}-${rightIndex + 1}/${totalPages}`;
    if (leftIndex !== null) return `${leftIndex + 1}/${totalPages}`;
    return `${(rightIndex ?? 0) + 1}/${totalPages}`;
  }, [spread, leftIndex, rightIndex, totalPages]);

  const progressPct = spreadCount <= 1 ? 100 : (spread / (spreadCount - 1)) * 100;

  return (
    <div ref={containerRef} tabIndex={0}
      className="relative w-full rounded-xl overflow-hidden bg-white text-slate-900 border border-slate-200 shadow-sm outline-none select-none">
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-orange-500/10 blur-3xl" />
        <div className="absolute top-1/3 right-0 w-[420px] h-[420px] rounded-full bg-yellow-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 pt-8 pb-5 text-center px-6">
        <h2 className="typo-h1 font-serif italic">
          <span className="not-italic font-black">Scratch</span>{" "}
          <span className="font-light">Magazine</span>
        </h2>
        <p className="mt-2 typo-body text-slate-500 max-w-2xl mx-auto">
          {brandSubtitle}
        </p>
        {isGenerating && (
          <div className="mt-3 inline-flex items-center gap-2 bg-slate-100 text-slate-700 typo-small font-bold px-3 py-1.5 rounded-lg border border-slate-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>AI is arranging your layout...</span>
          </div>
        )}
          <div className="mt-3 inline-flex items-center gap-2 typo-section-title text-slate-400">
          <Sparkles className="w-3 h-3 text-orange-400" />
          <span>AI Layout &middot; {layout.generatedBy || "auto"} &middot; {totalPages} pages</span>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-12 gap-6 px-4 md:px-6 pb-6 items-center">
        <div className="hidden md:flex col-span-2 flex-col gap-3 items-center">
          {(thumbnails ?? defaultThumbnails(pages, images)).slice(0, 3).map((t, i) => (
            <div key={i}
              className="w-full rounded-lg overflow-hidden aspect-[3/4] shadow-sm border border-white/10"
              style={{ background: t.imageSrc ? `center/cover no-repeat url(${JSON.stringify(t.imageSrc)})` : `linear-gradient(180deg, ${t.accent ?? "#f97316"}, #0f172a)` }}>
              <div className="w-full h-full flex flex-col justify-end p-2 bg-gradient-to-t from-black/60 to-transparent">
                <span className="typo-small font-headline font-black uppercase tracking-tight leading-tight text-white">{t.title}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="col-span-12 md:col-span-8 relative">
          <div className="relative mx-auto w-full max-w-4xl">
            <button onClick={prev} disabled={spread === 0} aria-label="Previous page"
              className="absolute left-[-14px] md:left-[-30px] top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/60 border border-white/15 hover:bg-black/80 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-250">
              <ChevronLeft className="w-4 h-4 text-white" />
            </button>
            <button onClick={next} disabled={spread >= spreadCount - 1} aria-label="Next page"
              className="absolute right-[-14px] md:right-[-30px] top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/60 border border-white/15 hover:bg-black/80 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-250">
              <ChevronRight className="w-4 h-4 text-white" />
            </button>

            <div className={`relative bg-transparent rounded-lg p-3 md:p-4 flex justify-center gap-0 book-flip-${flipping}`} style={{ perspective: 2200 }}>
              <div className="w-1/2 aspect-[1/1.414] bg-white rounded-l-lg overflow-hidden relative border-r border-black/10">
                {spread === 0 ? (
                  <div className="w-full h-full bg-white" />
                ) : leftIndex !== null ? (
                  <MagazinePage page={pages[leftIndex]} pageNumber={leftIndex + 1} totalPages={totalPages}
                    images={images} theme={layout.theme} articleTitle={layout.articleTitle} forceSingleColumn />
                ) : (
                  <div className="w-full h-full bg-neutral-900" />
                )}
                <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-black/20 to-transparent" />
              </div>

              <div className="w-1/2 aspect-[1/1.414] bg-white rounded-r-lg overflow-hidden relative">
                {rightIndex !== null ? (
                  <MagazinePage page={pages[rightIndex]} pageNumber={rightIndex + 1} totalPages={totalPages}
                    images={images} theme={layout.theme} articleTitle={layout.articleTitle} forceSingleColumn />
                ) : (
                  <div className="w-full h-full bg-white" />
                )}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/20 to-transparent" />
              </div>

              <div className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 flex-col items-center gap-1 typo-caption uppercase tracking-widest font-bold text-white/80 bg-orange-500/90 rounded-l-md px-1 py-2">
                <span className="rotate-180" style={{ writingMode: "vertical-rl" }}>See more</span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 text-slate-500 typo-small">
              <button onClick={first} disabled={spread === 0} aria-label="First page"
                className="w-7 h-7 rounded-full hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors">
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono min-w-[64px]">{visibleLabel}</span>

              <div className="flex-1 h-[3px] bg-slate-200 rounded-full relative cursor-pointer"
                onMouseDown={(e) => {
                  const track = e.currentTarget;
                  const onMove = (ev: MouseEvent) => {
                    const rect = track.getBoundingClientRect();
                    const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
                    goto(Math.round(ratio * (spreadCount - 1)));
                  };
                  const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
                  window.addEventListener("mousemove", onMove);
                  window.addEventListener("mouseup", onUp);
                }}>
                <div className="absolute inset-y-0 left-0 bg-slate-800 rounded-full" style={{ width: `${progressPct}%` }} />
                <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-slate-800 shadow-sm" style={{ left: `calc(${progressPct}% - 6px)` }} />
              </div>

              <button onClick={last} disabled={spread >= spreadCount - 1} aria-label="Last page"
                className="w-7 h-7 rounded-full hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors">
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
              <button aria-label="More" className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors">
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="hidden md:block col-span-2" />
      </div>

      <style jsx>{`
        .book-flip-next { animation: flipNext 450ms ease-out; }
        .book-flip-prev { animation: flipPrev 450ms ease-out; }
        @keyframes flipNext {
          0% { transform: perspective(2200px) rotateY(0deg); }
          50% { transform: perspective(2200px) rotateY(-4deg); }
          100% { transform: perspective(2200px) rotateY(0deg); }
        }
        @keyframes flipPrev {
          0% { transform: perspective(2200px) rotateY(0deg); }
          50% { transform: perspective(2200px) rotateY(4deg); }
          100% { transform: perspective(2200px) rotateY(0deg); }
        }
      `}</style>
    </div>
  );
}

function defaultThumbnails(pages: LayoutDoc["pages"], images: string[]): Array<{ title: string; imageSrc?: string; accent?: string }> {
  const results: Array<{ title: string; imageSrc?: string; accent?: string }> = [];
  const titles = pages.flatMap((p) => p.blocks.filter((b) => b.type === "title" || b.type === "heading")).map((b) => b.text ?? "");
  const accents = ["#f97316", "#0ea5e9", "#a855f7"];
  images.slice(0, 3).forEach((img, i) => {
    results.push({ title: titles[i] || `Issue ${i + 1}`, imageSrc: img, accent: accents[i] });
  });
  while (results.length < 3) {
    results.push({ title: `Issue ${results.length + 1}`, accent: accents[results.length % accents.length] });
  }
  return results;
}
