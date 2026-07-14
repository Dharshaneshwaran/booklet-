"use client";

import React from "react";
import { Zap } from "lucide-react";

export default function PresetRanveerShow() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-slate-200/60 shadow-sm bg-white select-none">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-fuchsia-50/40 to-white" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(168,85,247,0.06),transparent_50%),radial-gradient(circle_at_70%_80%,rgba(236,72,153,0.04),transparent_50%)]" />
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400" />
      <div className="relative z-10 p-[3cqw] flex flex-col h-full">
        <div className="flex items-center gap-1.5">
          <Zap className="w-[3cqw] h-[3cqw] text-orange-500" />
          <span className="text-[2cqw] font-bold text-slate-400 uppercase font-section">volume 01, issue 04</span>
        </div>
        <div className="flex-1 flex flex-col justify-center items-center text-center gap-[1.5cqw]">
          <span className="text-slate-400 font-semibold uppercase tracking-wider font-section" style={{ fontSize: "2cqw" }}>featured podcast</span>
          <h2 className="font-black leading-[1.05] tracking-tight text-slate-900 font-headline" style={{ fontSize: "7cqw" }}>
            The Ranveer<br />Show
          </h2>
          <div className="h-[0.3cqw] w-[25%] rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400" />
          <p className="text-slate-500 leading-snug" style={{ fontSize: "2.2cqw", maxWidth: "80%" }}>
            Hosts Dr. Nandini Seth to Decode AI
          </p>
          <div className="mt-auto rounded-lg bg-slate-100/80 border border-slate-200/50 w-full p-[2cqw] text-left">
            <div className="flex items-center gap-[1.5cqw]" style={{ fontSize: "1.8cqw" }}>
              <div className="w-[4cqw] h-[4cqw] rounded-full bg-gradient-to-br from-violet-400 to-pink-400 flex items-center justify-center text-white font-bold text-[2cqw]">TR</div>
              <div>
                <div className="font-bold text-slate-800">The Ranveer Show</div>
                <div className="text-slate-400">Masters&rsquo; Union Podcast</div>
              </div>
            </div>
          </div>
        </div>
        <div className="pt-[1.5cqw] border-t border-slate-200/70 text-center text-slate-400 font-semibold" style={{ fontSize: "1.6cqw" }}>
          Scratch Magazine
        </div>
      </div>
    </div>
  );
}
