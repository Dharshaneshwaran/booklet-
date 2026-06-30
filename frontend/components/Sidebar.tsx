"use client";

import React from "react";
import { 
  Folder, 
  FileEdit, 
  File, 
  History, 
  Bookmark, 
  Settings, 
  Sparkles,
  ChevronRight,
  TrendingUp
} from "lucide-react";

interface SidebarProps {
  currentProject: string;
  setCurrentProject: (name: string) => void;
  onSelectTemplate: (templateText: string, title: string) => void;
}

export default function Sidebar({
  currentProject,
  setCurrentProject,
  onSelectTemplate
}: SidebarProps) {
  const projects = [
    { name: "Quantum Computing Paradigm", date: "2 hours ago", size: "12 KB" },
    { name: "Sustainable Cities & AI", date: "Yesterday", size: "24 KB" },
    { name: "Nuclear Fusion Breakthrough", date: "3 days ago", size: "18 KB" },
  ];

  const templates = [
    { 
      title: "Academic Research Abstract", 
      text: "Abstract\nThis paper proposes a novel framework for assessing the impact of quantum computing paradigms on distributed consensus mechanisms. We explore how quantum supremacy could compromise current cryptography, and propose a lattice-based alternative that remains computationally hard for both classical and quantum adversaries. Experimental results demonstrate a 40% reduction in key size compared to traditional post-quantum schemes.\n\nKeywords: Quantum Cryptography, Lattice-Based, Consensus, Distributed Systems",
      desc: "Perfect for science reports"
    },
    { 
      title: "Journalist Tech Review", 
      text: "The Rise of Autonomous AI Agents in Creative Writing\n\nBy Sarah Jenkins\n\nIn the heart of Silicon Valley, a new wave of software is redefining what it means to write. No longer limited to simple templates, modern AI agents are synthesizing research papers, generating editorial pitches, and adjusting vocabulary for target audiences. While critics argue this threatens human creativity, early adopters in journalism report a 3x speedup in compiling complex background reviews. Here, we take an in-depth look at how local newsrooms are embracing the change.",
      desc: "Editorial layout, clean columns"
    },
    { 
      title: "Clean Technology Overview", 
      text: "Sustainable Energy Grid Management using Edge AI\n\nIntroduction\nAs renewable energy sources like wind and solar become dominant, electrical grids face unprecedented volatility. This document presents a deep dive into edge computing nodes running localized neural networks to predict load fluctuations in real-time. By distributing load balancing algorithms directly to smart substations, municipal operators can prevent blackouts while maximizing renewable capture coefficients.\n\nAnalysis & Case Studies\nOur field tests across three metropolitan grids indicate that decentralized edge control loops respond 12x faster than centralized SCADA systems during surge events.",
      desc: "Modern corporate template"
    }
  ];

  return (
    <aside className="w-80 hidden xl:flex flex-col border-r border-card-border bg-white dark:bg-slate-950/20 p-5 shrink-0 select-none overflow-y-auto">
      {/* Recent Projects */}
      <div className="mb-8">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Recent Projects
          </span>
          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
            {projects.length}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          {projects.map((project) => (
            <button
              key={project.name}
              onClick={() => setCurrentProject(project.name)}
              className={`w-full text-left p-2.5 rounded-xl transition-all duration-200 flex items-start gap-3 ${
                currentProject === project.name
                  ? "bg-primary/10 border border-primary/20 text-primary"
                  : "border border-transparent hover:bg-slate-100/70 dark:hover:bg-slate-900/40 text-slate-700 dark:text-slate-300"
              }`}
            >
              <Folder className={`w-4 h-4 mt-0.5 shrink-0 ${currentProject === project.name ? "text-primary" : "text-slate-400"}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate leading-tight">{project.name}</p>
                <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400">
                  <span>{project.date}</span>
                  <span>•</span>
                  <span>{project.size}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Templates */}
      <div className="mb-8 flex-1">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Presets & Templates
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {templates.map((tmpl) => (
            <button
              key={tmpl.title}
              onClick={() => onSelectTemplate(tmpl.text, tmpl.title)}
              className="group w-full text-left p-3 rounded-xl border border-card-border bg-white dark:bg-slate-900/40 hover:bg-orange-50/30 hover:border-primary/20 transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors">
                  {tmpl.title}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary group-hover:transform group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{tmpl.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom status & settings */}
      <div className="border-t border-card-border pt-4 flex flex-col gap-2">
        <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors text-xs font-medium">
          <Bookmark className="w-4 h-4 text-slate-400" />
          <span>Bookmarks</span>
        </div>
        <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors text-xs font-medium">
          <History className="w-4 h-4 text-slate-400" />
          <span>History & Versions</span>
        </div>
        <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors text-xs font-medium">
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Settings</span>
        </div>

        {/* Pro Banner */}
        <div className="mt-2 p-3.5 rounded-2xl bg-gradient-to-br from-orange-500/10 to-green-500/5 border border-orange-500/20 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-orange-500/10 rounded-full blur-xl" />
          <TrendingUp className="w-5 h-5 mx-auto text-orange-500 mb-1" />
          <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100">AI Co-Author Active</p>
          <p className="text-[9px] text-slate-400 mt-0.5">Xiaomi HyperOS & Canva AI features enabled.</p>
        </div>
      </div>
    </aside>
  );
}
