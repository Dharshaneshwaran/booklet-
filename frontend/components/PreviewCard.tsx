"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import CoverRenderer from "./CoverRenderer";

export interface PreviewCardData {
  id: number;
  styleId: number;
  title: string;
  subtitle: string;
  author: string;
  institution: string;
  image: string | null;
  accentColor?: string;
}

interface PreviewCardProps {
  data: PreviewCardData;
  isSelected: boolean;
  onSelect: (id: number) => void;
  index: number;
}

function PreviewCard({ data, isSelected, onSelect, index }: PreviewCardProps) {
  return (
    <motion.button
      onClick={() => onSelect(data.id)}
      className={`group relative text-left flex flex-col gap-3 rounded-[18px] p-2.5 transition-all duration-250 cursor-pointer w-full bg-white ${
        isSelected
          ? "ring-2 ring-orange-500 shadow-lg shadow-orange-500/15"
          : "ring-1 ring-slate-200/80 hover:ring-orange-300/50 hover:shadow-md hover:-translate-y-0.5"
      }`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06, ease: "easeOut" }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      aria-pressed={isSelected}
    >
      <div className="relative overflow-hidden rounded-[16px]">
        <CoverRenderer
          image={data.image}
          title={data.title}
          subtitle={data.subtitle}
          author={data.author}
          institution={data.institution}
          styleId={data.styleId}
          accentColor={data.accentColor}
        />
        {isSelected && (
          <div className="absolute top-2 right-2 z-30">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-md"
            >
              <Check className="w-3 h-3" strokeWidth={3} />
            </motion.span>
          </div>
        )}
      </div>

      <div className="px-1 pb-0.5">
        <span className="block typo-small font-semibold text-slate-800 leading-tight truncate">
          {data.title || "Untitled"}
        </span>
        <span className="block typo-caption text-slate-400 leading-tight mt-0.5 truncate">
          {data.subtitle || "No subtitle"}
        </span>
      </div>
    </motion.button>
  );
}

export default memo(PreviewCard);
