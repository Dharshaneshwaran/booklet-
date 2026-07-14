"use client";

import React from "react";
import { GraduationCap, Zap } from "lucide-react";

export default function PresetVpConvocation() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-slate-200/60 shadow-sm bg-white select-none">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-yellow-50/50 to-white" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(251,191,36,0.06),transparent_60%)]" />
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-300" />
      <div className="relative z-10 p-[3cqw] flex flex-col h-full">
        <div className="flex items-center gap-1.5">
          <Zap className="w-[2.5cqw] h-[2.5cqw] text-orange-500" />
          <span className="text-[1.8cqw] font-bold text-slate-400 uppercase font-section">masters&rsquo; union</span>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-[1.5cqw]">
          <div className="inline-flex items-baseline font-black tracking-tight leading-[0.85] text-slate-900 font-headline" style={{ fontSize: "16cqw" }}>
            <span>scr</span>
            <span className="text-orange-500 mx-[0.02em]">a</span>
            <span>tch</span>
          </div>
          <div className="rounded-lg bg-slate-100/80 border border-slate-200/50 flex items-center justify-center p-[2cqw]" style={{ height: "35%" }}>
            <GraduationCap className="text-slate-300" style={{ width: "20%", height: "auto" }} strokeWidth={1.2} />
          </div>
          <h3 className="font-black leading-[1.05] tracking-tight text-slate-900 font-headline" style={{ fontSize: "6cqw" }}>
            Hon&rsquo;ble <span className="text-orange-500">Vice President</span> of India
          </h3>
          <p className="text-slate-500 leading-snug" style={{ fontSize: "2cqw" }}>
            At Masters&rsquo; Union 4th Convocation
          </p>
        </div>
      </div>
    </div>
  );
}
