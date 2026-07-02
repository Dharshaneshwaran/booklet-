"use client";

import React from "react";
import { 
  Bell, 
  Moon, 
  Sun, 
  BookOpen, 
  FileText, 
  PenTool, 
  Image as ImageIcon, 
  Layout, 
  Download 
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
  darkMode,
  setDarkMode,
  activeTab,
  setActiveTab,
  setCurrentStep
}: NavbarProps) {
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: BookOpen },
    { id: "editor", label: "Editor", icon: PenTool, minStep: 2 },
    { id: "review", label: "AI Review", icon: FileText, minStep: 3 },
    { id: "cover", label: "Cover Generator", icon: ImageIcon, minStep: 4 },
    { id: "editing", label: "Editing", icon: PenTool, minStep: 5 },
    { id: "preview", label: "Preview & Layout", icon: Layout, minStep: 6 },
    { id: "export", label: "Export", icon: Download, minStep: 7 },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-card-border px-6 py-4 flex items-center justify-between transition-all duration-300">
      {/* Brand logo & title */}
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab("dashboard"); setCurrentStep(1); }}>
        <img 
          src="/sns.png" 
          alt="SNS Logo" 
          className="h-9 w-auto object-contain rounded-lg shadow-sm"
        />
        <div className="flex flex-col border-l border-slate-200/80 dark:border-slate-800/80 pl-2.5">
          <span className="font-bold tracking-tight text-slate-900 dark:text-white text-base leading-none">
            SNS AI
          </span>
          <span className="text-[10px] text-primary font-semibold uppercase tracking-wider mt-0.5">
            Article Studio
          </span>
        </div>
      </div>

      {/* Navigation center links */}
      <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-900/60 p-1.5 rounded-full border border-slate-200/50 dark:border-slate-800/40">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isLocked = false;
          
          return (
            <button
              key={tab.id}
              disabled={isLocked}
              onClick={() => setActiveTab(tab.id as "dashboard" | "editor" | "review" | "cover" | "editing" | "preview" | "export")}
              className={`relative px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all duration-300 ${
                activeTab === tab.id
                  ? "bg-white dark:bg-slate-800 text-primary dark:text-primary shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Dark mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <Sun className="w-5 h-5 text-orange-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-orange-500 animate-ping" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-orange-500" />
          </button>
        </div>

        {/* Environment indicator (no fake user data) */}
        <div className="flex items-center gap-2 border-l border-slate-200/80 dark:border-slate-800/80 pl-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-emerald-500 flex items-center justify-center font-bold text-sm text-white shadow-sm">
            <span>AI</span>
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-semibold leading-none text-slate-900 dark:text-slate-100">
              SNS Studio
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              Connected to Neon
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
