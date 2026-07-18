"use client";

import React from "react";
import { Zap } from "lucide-react";

export default function PresetSeedsAi() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-slate-200/60 shadow-sm bg-white select-none">
      <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-blue-50/50 to-white" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.05),transparent_60%)]" />
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-sky-400 to-cyan-400" />
      <div className="relative z-10 p-[3cqw] flex flex-col h-full">
        <div className="flex items-center gap-1.5">
          <Zap className="w-[3cqw] h-[3cqw] text-orange-500" />
          <span className="text-[2cqw] font-bold text-slate-400 uppercase font-section">scratch &bull; issue 1</span>
        </div>
        <div className="flex-1 flex flex-col items-center text-center justify-center gap-[1cqw]">
          <div className="inline-flex items-baseline font-black tracking-tight leading-[0.85] text-slate-900" style={{ fontSize: "16cqw" }}>
            <span>scr</span>
            <span className="text-orange-500 mx-[0.02em]">a</span>
            <span>tch</span>
          </div>
          <div className="h-[0.3cqw] w-[40%] rounded-full bg-gradient-to-r from-orange-400 to-amber-400" />
          <div className="mt-[1cqw] w-full rounded-lg bg-slate-100/80 border border-slate-200/50 flex items-center justify-center p-[3cqw]" style={{ height: "30%" }}>
            <div className="flex flex-col items-center gap-[0.8cqw]">
              <h3 className="font-black tracking-tight text-slate-800 font-headline" style={{ fontSize: "7cqw" }}>
                <span className="text-orange-500">Seeds</span> <span className="text-slate-800">AI</span>
              </h3>
              <p className="text-slate-500 leading-snug" style={{ fontSize: "2cqw", maxWidth: "80%" }}>
                A Campus Startup Transforming Customer Service Through Intelligent Voice Bots
              </p>
            </div>
          </div>
          <div className="w-full flex items-center justify-between text-slate-400" style={{ fontSize: "1.8cqw" }}>
            <span className="font-semibold text-slate-500">PwC x Masters&rsquo; Union</span>
            <span className="font-semibold text-slate-500">2025 India Outlook</span>
          </div>
        </div>
      </div>
    </div>
  );
}
