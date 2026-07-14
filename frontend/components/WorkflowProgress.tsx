"use client";

import React from "react";
import { Check, Upload, BarChart2, CheckSquare, Lightbulb, Image, PenTool, Eye, Share2 } from "lucide-react";

interface WorkflowProgressProps {
  currentStage: number;
  isEditingPage?: boolean;
}

export default function WorkflowProgress({ currentStage, isEditingPage = false }: WorkflowProgressProps) {
  const stages = [
    { id: 1, name: "Upload", icon: Upload },
    { id: 2, name: "Analyze", icon: BarChart2 },
    { id: 3, name: "Correct", icon: CheckSquare },
    { id: 4, name: "Suggestions", icon: Lightbulb },
    { id: 5, name: "Cover", icon: Image },
    { id: 6, name: "Editing", icon: PenTool },
    { id: 7, name: "Preview", icon: Eye },
    { id: 8, name: "Export", icon: Share2 },
  ];

  return (
    <div className={`w-full mb-5 select-none transition-all duration-250 ${isEditingPage ? "p-0" : "premium-card rounded-2xl p-4"}`}>
      <div className="overflow-x-auto overflow-y-hidden pb-1">
      <div className="relative min-w-[760px] flex items-start justify-between max-w-5xl mx-auto px-4 pt-1">
        <div className="absolute inset-x-8 top-5 h-[3px] rounded-full bg-slate-200 dark:bg-slate-800 z-0" />

        <div
          className="absolute left-8 top-5 h-[3px] rounded-full bg-gradient-to-r from-emerald-400 via-lime-400 to-primary transition-all duration-700 ease-out z-0"
          style={{
            width: `calc(${((Math.max(1, currentStage) - 1) / (stages.length - 1)) * 100}% - 64px)`,
          }}
        />

        {stages.map((stage) => {
          const StageIcon = stage.icon;
          const isCompleted = currentStage > stage.id;
          const isActive = currentStage === stage.id;

          return (
            <div key={stage.id} className="relative z-10 flex w-20 flex-col items-center gap-2 group">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-500 ${
                  isCompleted
                    ? "bg-success border-success text-white shadow-sm shadow-success/20"
                    : isActive
                      ? "bg-white dark:bg-slate-900 border-primary text-primary shadow-[0_8px_20px_rgba(249,115,22,0.16)] scale-105"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 stroke-[3px]" />
                ) : (
                  <StageIcon className="w-3.5 h-4" />
                )}
              </div>

              <span
                className={`text-[10px] font-semibold tracking-wide transition-all duration-250 ${
                  isCompleted
                    ? "text-success"
                    : isActive
                      ? "text-primary"
                      : "text-slate-400"
                }`}
              >
                {stage.name}
              </span>
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
}
