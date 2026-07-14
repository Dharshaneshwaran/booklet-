"use client";

import React from "react";
import { Zap } from "lucide-react";

export default function PresetSportsGaming() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-slate-200/60 shadow-sm bg-white select-none flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50/60 to-white" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(249,115,22,0.06),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(251,191,36,0.04),transparent_50%)]" />
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 via-amber-400 to-orange-300" />
      <div className="relative z-10 flex flex-col h-full p-[4cqw]">
        <div className="flex items-center gap-1.5">
          <Zap className="w-[3cqw] h-[3cqw] text-orange-500" />
          <span className="text-[2cqw] font-bold text-slate-400 uppercase tracking-wider font-section">MU</span>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-[1.5cqw] mt-[2cqw]">
          <span className="text-[2.2cqw] font-semibold text-slate-500">Post Graduate Programme in</span>
          <h2 className="font-black leading-[1.05] tracking-tight text-slate-900 font-headline" style={{ fontSize: "9cqw" }}>
            Sports<br />Management<br />& Gaming
          </h2>
          <div className="h-[0.4cqw] w-[30%] rounded-full bg-gradient-to-r from-orange-400 to-amber-400" />
          <p className="text-slate-500 leading-snug" style={{ fontSize: "2.4cqw", maxWidth: "85%" }}>
            Learn how sports and gaming drive growth for modern businesses.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-[2cqw] pt-[2cqw] border-t border-slate-200/70" style={{ fontSize: "1.8cqw" }}>
          <div>
            <div className="font-bold text-slate-800">16-month full-time</div>
            <div className="text-slate-400">(MBA Equivalent)</div>
          </div>
          <div className="border-l border-slate-200 pl-[2cqw]">
            <div className="font-bold text-slate-800">Industry-Led Sports & Gaming Curriculum</div>
          </div>
          <div className="border-l border-slate-200 pl-[2cqw]">
            <div className="font-bold text-slate-800">Sports Treks, International Immersions</div>
          </div>
        </div>
      </div>
    </div>
  );
}
