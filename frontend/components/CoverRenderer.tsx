"use client";

import React, { memo } from "react";

export interface CoverRendererProps {
  image: string | null;
  title: string;
  subtitle: string;
  author: string;
  institution: string;
  styleId: number;
  accentColor?: string;
}

const STYLE_CONFIGS = [
  {
    name: "Editorial",
    gradient: "from-orange-50 via-amber-50/50 to-white",
    accent: "from-orange-400 via-amber-400 to-orange-500",
    overlay: "radial-gradient(circle_at_20%_-15%,rgba(249,115,22,0.04),transparent_50%),radial-gradient(circle_at_80%_10%,rgba(220,38,38,0.02),transparent_40%)",
    titleClass: "font-black tracking-tight font-headline",
    titleSize: "text-[11cqw]",
    subtitleClass: "text-slate-500",
    align: "left",
    badge: "FEATURED",
    textColor: "text-slate-900",
    metaColor: "text-slate-400",
    border: "border-slate-200/50",
    topBar: "from-orange-400 via-amber-400 to-orange-300",
  },
  {
    name: "Mono",
    gradient: "from-slate-50 via-zinc-50 to-white",
    accent: "from-blue-400 via-indigo-400 to-violet-500",
    overlay: "radial-gradient(circle_at_50%_45%,rgba(59,130,246,0.03),transparent_60%)",
    titleClass: "font-mono font-bold uppercase tracking-[0.15em]",
    titleSize: "text-[9cqw]",
    subtitleClass: "text-slate-400",
    align: "center",
    badge: "MINIMAL",
    textColor: "text-slate-800",
    metaColor: "text-slate-400",
    border: "border-slate-200/50",
    topBar: "from-blue-400 via-indigo-400 to-violet-400",
  },
  {
    name: "Pulse",
    gradient: "from-fuchsia-50 via-violet-50/40 to-white",
    accent: "from-fuchsia-500 via-orange-500 to-yellow-400",
    overlay: "radial-gradient(circle_at_50%_38%,rgba(168,85,247,0.04),transparent_55%)",
    titleClass: "font-extrabold uppercase tracking-wide",
    titleSize: "text-[10cqw]",
    subtitleClass: "text-slate-500",
    align: "center",
    badge: "TRENDING",
    textColor: "text-slate-900",
    metaColor: "text-slate-400",
    border: "border-slate-200/50",
    topBar: "from-fuchsia-400 via-orange-400 to-yellow-400",
  },
  {
    name: "Ambient",
    gradient: "from-emerald-50 via-teal-50/30 to-white",
    accent: "from-emerald-400 via-teal-400 to-cyan-500",
    overlay: "radial-gradient(circle_at_50%_30%,rgba(52,211,153,0.04),transparent_60%)",
    titleClass: "font-serif italic font-black",
    titleSize: "text-[10cqw]",
    subtitleClass: "text-slate-500",
    align: "center",
    badge: "PREMIUM",
    textColor: "text-slate-900",
    metaColor: "text-slate-400",
    border: "border-slate-200/50",
    topBar: "from-emerald-400 via-teal-400 to-cyan-400",
  },
];

function CoverRenderer({
  image, title, subtitle, author, institution, styleId,
}: CoverRendererProps) {
  const cfg = STYLE_CONFIGS[styleId % STYLE_CONFIGS.length];

  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-slate-200/60 shadow-sm select-none flex flex-col bg-white">
      <div className={`absolute inset-0 bg-gradient-to-br ${cfg.gradient}`} />
      {cfg.overlay && (
        <div className="absolute inset-0" style={{ background: cfg.overlay }} />
      )}
      <div className={`absolute top-0 left-0 w-full h-[0.3cqw] bg-gradient-to-r ${cfg.topBar}`} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,0,0,0.02),transparent_60%)]" />

      {image && (
        <>
          <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60 transition-opacity duration-500" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/60" />
        </>
      )}

      <div className={`relative z-10 flex flex-col flex-1 ${cfg.align === "center" ? "items-center text-center" : cfg.align === "right" ? "items-end text-right" : "items-start text-left"} px-[4cqw] pb-[4cqw] pt-[10cqw] justify-end`}>
        {cfg.badge && (
          <span
            className="text-[1.8cqw] font-semibold uppercase tracking-[0.12em] px-[1.5cqw] py-[0.4cqw] rounded-[4px] mb-[1.5cqw] inline-block text-orange-600 bg-orange-100/70"
          >
            {cfg.badge}
          </span>
        )}

        <h2 className={`${cfg.titleClass} ${cfg.titleSize} leading-[0.95] ${cfg.textColor} [text-wrap:balance]`}>
          {title || "Untitled"}
        </h2>

        <div className={`h-[0.4cqw] w-[30%] rounded-full bg-gradient-to-r ${cfg.accent} mt-[1.2cqw] ${cfg.align === "center" ? "mx-auto" : ""}`} />

        <p className={`${cfg.subtitleClass} text-[2.2cqw] leading-snug mt-[1.5cqw] max-w-[85%] line-clamp-2`}>
          {subtitle || "No subtitle"}
        </p>

        <div className={`border-t ${cfg.border} pt-[1cqw] mt-[2cqw] flex items-center justify-between text-[1.6cqw] ${cfg.metaColor} w-full`}>
          <span>{author || "SNS AI"}</span>
          <span className="bg-slate-100 px-[1cqw] py-[0.2cqw] rounded-[3px] text-[1.4cqw] text-slate-400">
            {institution || "MU"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(CoverRenderer);
