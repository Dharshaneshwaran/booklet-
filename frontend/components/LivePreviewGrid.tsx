"use client";

import React, { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ImageUp } from "lucide-react";
import PreviewCard, { type PreviewCardData } from "./PreviewCard";
import LoadingSkeleton from "./LoadingSkeleton";

interface LivePreviewGridProps {
  image: string | null;
  title: string;
  subtitle: string;
  author: string;
  institution: string;
  selectedCardId: number;
  onSelectCard: (id: number) => void;
  isGenerating: boolean;
}

const STYLE_VARIANTS = [
  { id: 0, styleId: 0, name: "Editorial Signature" },
  { id: 1, styleId: 1, name: "Mono Studio" },
  { id: 2, styleId: 2, name: "Neon Cyberpunk" },
  { id: 3, styleId: 3, name: "Glassmorphic Ambient" },
];

function LivePreviewGrid({
  image,
  title,
  subtitle,
  author,
  institution,
  selectedCardId,
  onSelectCard,
  isGenerating,
}: LivePreviewGridProps) {
  const previews: PreviewCardData[] = useMemo(() => {
    return STYLE_VARIANTS.map((v) => ({
      id: v.id,
      styleId: v.styleId,
      title: title || "Untitled Cover",
      subtitle: subtitle || "Professional magazine cover",
      author: author || "SNS Research",
      institution: institution || "Masters' Union",
      image,
    }));
  }, [image, title, subtitle, author, institution]);

  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-5 flex flex-col gap-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-orange-500" />
          <h2 className="typo-h5 font-bold tracking-tight text-slate-800">
            Live Cover Previews
          </h2>
          {image && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="typo-section-title bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full"
            >
              Auto-generated
            </motion.span>
          )}
        </div>
        {image && !isGenerating && (
          <span className="typo-caption font-medium text-slate-400 hidden sm:block">
            Click any card to customize
          </span>
        )}
      </div>

      <p className="typo-small text-slate-400">
        {image
          ? "Four instant cover concepts generated from your uploaded image. Click any to edit."
          : "Upload an image above to instantly generate four cover concepts."}
      </p>

      <AnimatePresence mode="wait">
        {isGenerating && image ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center gap-2.5 typo-caption text-slate-500 mb-1">
              <div className="relative w-4 h-4">
                <div className="absolute inset-0 rounded-full border-2 border-orange-200" />
                <div className="absolute inset-0 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
              </div>
              <span className="font-semibold">Generating cover concepts...</span>
            </div>
            <LoadingSkeleton count={4} />
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {image || previews.some((p) => p.image) ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {previews.map((preview, index) => (
                  <PreviewCard
                    key={preview.id}
                    data={preview}
                    isSelected={selectedCardId === preview.id}
                    onSelect={onSelectCard}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-10 gap-3 text-slate-400"
              >
                <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center">
                  <ImageUp className="w-6 h-6 text-slate-400" />
                </div>
                <div className="text-center">
                  <p className="typo-small font-bold text-slate-500">No image uploaded yet</p>
                  <p className="typo-caption text-slate-400 mt-0.5">Upload a reference image to see live previews</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default LivePreviewGrid;
