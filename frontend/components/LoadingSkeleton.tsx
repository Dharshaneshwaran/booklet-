"use client";

import React, { memo } from "react";

function LoadingSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="aspect-[3/4] rounded-xl overflow-hidden relative bg-slate-100" style={{ animationDelay: `${i * 120}ms` }}>
          <div className="absolute inset-0 bg-slate-200/60 animate-pulse" />
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
          <div className="flex flex-col p-4 gap-2 relative z-10">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-slate-300 animate-pulse" />
              <div className="h-2.5 w-20 rounded-full bg-slate-200 animate-pulse" />
            </div>
            <div className="h-3.5 w-28 rounded-full bg-slate-200 animate-pulse mt-1" />
            <div className="flex-1" />
            <div className="h-2 w-full rounded-full bg-slate-200 animate-pulse" />
            <div className="h-2 w-3/4 rounded-full bg-slate-200 animate-pulse" />
            <div className="h-2 w-1/2 rounded-full bg-slate-200 animate-pulse" />
            <div className="h-8 w-full rounded-lg bg-slate-200 animate-pulse mt-2" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        </div>
      ))}
    </div>
  );
}

export default memo(LoadingSkeleton);
