"use client";

import React from "react";
import { Check, Upload, BarChart2, CheckSquare, Lightbulb, Image, PenTool, Eye, Share2 } from "lucide-react";

interface WorkflowProgressProps {
  currentStage: number; // 1: Upload, 2: Analyze, 3: Correct, 4: Suggestions, 5: Cover, 6: Editing, 7: Preview, 8: Export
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
    { id: 8, name: "Export", icon: Share2 }
  ];

  return (
    <div className={isEditingPage ? "w-full p-0 mb-6 select-none transition-all duration-300" : "w-full glass-panel rounded-3xl p-6 mb-6 select-none transition-all duration-300"}>
      <div className="relative flex items-center justify-between max-w-5xl mx-auto">
        {/* Progress track background */}
        <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-[2px] bg-slate-200 dark:bg-slate-800 z-0" />
        
        {/* Active progress track green/blue fill */}
        <div 
          className="absolute left-4 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-success to-primary transition-all duration-700 ease-out z-0"
          style={{ 
            width: `${((Math.max(1, currentStage) - 1) / (stages.length - 1)) * 100}%` 
          }}
        />

        {stages.map((stage, idx) => {
          const StageIcon = stage.icon;
          const isCompleted = currentStage > stage.id;
          const isActive = currentStage === stage.id;
          const isPending = currentStage < stage.id;

          return (
            <div key={stage.id} className="relative z-10 flex flex-col items-center gap-2 group">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  isCompleted 
                    ? "bg-success border-success text-white shadow-md shadow-success/20"
                    : isActive
                      ? "bg-white dark:bg-slate-900 border-primary text-primary shadow-md shadow-primary/20 scale-110 animate-pulse-glow"
                      : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 stroke-[3px] animate-float" />
                ) : (
                  <StageIcon className="w-4 h-5" />
                )}
              </div>
              
              <span 
                className={`text-xs font-semibold tracking-wide transition-all duration-300 ${
                  isCompleted
                    ? "text-success font-bold"
                    : isActive
                      ? "text-primary font-bold"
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
  );
}
