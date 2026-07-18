"use client";

import React from "react";
import {
  Bell, Moon, Sun, BookOpen, FileText, PenTool,
  Image as ImageIcon, Layout, Download,
} from "lucide-react";

interface NavbarProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: "dashboard" | "editor" | "review" | "cover" | "editing" | "preview" | "export") => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
}

export default function Navbar({
  darkMode, setDarkMode, activeTab, setActiveTab, setCurrentStep,
}: NavbarProps) {
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: BookOpen },
    { id: "editor", label: "Editor", icon: PenTool },
    { id: "review", label: "AI Review", icon: FileText },
    { id: "cover", label: "Cover", icon: ImageIcon },
    { id: "editing", label: "Editing", icon: PenTool },
    { id: "preview", label: "Preview", icon: Layout },
    { id: "export", label: "Export", icon: Download },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200/70 dark:border-slate-800/60 px-3 md:px-4 py-2 flex items-center gap-2 transition-all duration-250 select-none">
      <button
        className="flex items-center gap-2 shrink-0 rounded-lg transition-transform duration-250 active:scale-[0.98]"
        onClick={() => { setActiveTab("dashboard"); setCurrentStep(1); }}
        aria-label="Go to dashboard"
      >
        <img src="/sns.png" alt="SNS Logo" className="h-7 w-auto object-contain rounded-md" />
        <div className="flex flex-col border-l border-slate-200/60 dark:border-slate-800/60 pl-2">
          <span className="font-bold tracking-tight text-slate-900 dark:text-white typo-caption leading-none">
            SNS AI
          </span>
          <span className="typo-caption font-semibold uppercase tracking-wider mt-0.5 leading-none">
            Studio
          </span>
        </div>
      </button>

      <nav className="hidden sm:flex items-center justify-center gap-0.5 mx-auto bg-slate-100/80 dark:bg-slate-900/60 p-0.5 rounded-xl border border-slate-200/50 dark:border-slate-800/40">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "dashboard" | "editor" | "review" | "cover" | "editing" | "preview" | "export")}
              className={`relative h-8 px-2.5 rounded-lg typo-small font-medium flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-250 ${
                activeTab === tab.id
                  ? "bg-white dark:bg-slate-800 text-primary shadow-sm ring-1 ring-black/[0.02] dark:ring-white/[0.04]"
                  : "text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="typo-caption hidden lg:inline font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-1.5 shrink-0 ml-auto">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all duration-250 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white active:scale-[0.97]"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <Sun className="w-3.5 h-3.5 text-orange-400" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        <button
          className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all duration-250 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white active:scale-[0.97]"
          aria-label="View notifications"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500" />
        </button>

        <div className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/50 px-2 shadow-sm">
          <div className="w-5 h-5 rounded-md bg-gradient-to-br from-orange-500 to-emerald-500 flex items-center justify-center font-bold typo-tiny text-white">
            AI
          </div>
          <span className="typo-caption font-semibold text-slate-700 dark:text-slate-300 leading-none hidden lg:inline">
            SNS Studio
          </span>
        </div>
      </div>
    </header>
  );
}
