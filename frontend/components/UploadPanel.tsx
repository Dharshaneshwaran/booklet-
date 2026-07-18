"use client";

import React, { useRef, useState, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileImage, AlertCircle, CheckCircle2, ImagePlus, Trash2 } from "lucide-react";

interface UploadPanelProps {
  onImageUpload: (dataUrl: string) => void;
  currentImage: string | null;
  onClear: () => void;
}

const SUPPORTED_FORMATS = ["PNG", "JPG", "WebP"];
const MAX_SIZE_MB = 10;

function UploadPanel({ onImageUpload, currentImage, onClear }: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback((file: File) => {
    setError(null);
    if (!file.type.startsWith("image/")) { setError("Please upload a valid image file."); return; }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) { setError(`File exceeds ${MAX_SIZE_MB}MB limit.`); return; }
    setIsProcessing(true);
    setUploadProgress(0);
    const reader = new FileReader();
    reader.onprogress = (e: ProgressEvent<FileReader>) => {
      if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100));
    };
    reader.onload = (e: ProgressEvent<FileReader>) => {
      if (e.target?.result && typeof e.target.result === "string") {
        setUploadProgress(100);
        setTimeout(() => { onImageUpload(e.target!.result as string); setIsProcessing(false); }, 300);
      }
    };
    reader.onerror = () => { setError("Failed to read file."); setIsProcessing(false); setUploadProgress(0); };
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleRemove = useCallback(() => { onClear(); setError(null); setUploadProgress(0); }, [onClear]);
  const handleReplaceClick = useCallback(() => { inputRef.current?.click(); }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="typo-section-title text-slate-400 flex items-center gap-1.5">
          <Upload className="w-4 h-4 text-primary" />
          <span>Upload Reference Image</span>
        </h3>
      </div>

      <AnimatePresence mode="wait">
        {currentImage ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative group rounded-xl overflow-hidden border-2 border-primary/30 bg-gradient-to-br from-slate-900/5 to-slate-800/5"
          >
            <img src={currentImage} alt="Uploaded reference" className="w-full h-40 object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 drop-shadow-md" />
              <span className="typo-small font-bold text-white/90 drop-shadow-md">Image Ready</span>
            </div>
            <div className="absolute top-2.5 right-2.5 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-250">
              <motion.button onClick={handleReplaceClick}
                className="bg-white/90 hover:bg-white text-slate-800 typo-caption font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg backdrop-blur-sm transition-all"
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Replace</span>
              </motion.button>
              <motion.button onClick={handleRemove}
                className="bg-red-500/90 hover:bg-red-600 text-white typo-caption font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg backdrop-blur-sm transition-all"
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
            onClick={() => !isProcessing && inputRef.current?.click()}
            className={`relative border-2 rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-250 min-h-[120px] overflow-hidden ${
              isDragging ? "border-primary bg-primary/10 scale-[1.02]" : "border-slate-300 hover:border-primary/40 hover:bg-slate-50/50"
            } ${isProcessing ? "pointer-events-none" : ""}`}
          >
            <input ref={inputRef} type="file" onChange={handleFileChange} accept="image/png,image/jpeg,image/webp" className="hidden" />
            <motion.div animate={isDragging ? { y: -5, scale: 1.05 } : { y: 0, scale: 1 }} className="relative z-10 flex flex-col items-center gap-2">
              {isProcessing ? (
                <div className="flex flex-col items-center gap-2 w-full">
                  <div className="w-10 h-10 rounded-full border-3 border-primary border-t-transparent animate-spin" />
                  <div className="w-full max-w-[160px] h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-primary to-amber-400 rounded-full" initial={{ width: "0%" }} animate={{ width: `${uploadProgress}%` }} transition={{ duration: 0.3 }} />
                  </div>
                  <span className="typo-caption font-bold text-primary">{uploadProgress}%</span>
                </div>
              ) : (
                <>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-250 ${isDragging ? "bg-primary/20 scale-110" : "bg-slate-100"}`}>
                    {isDragging ? <FileImage className="w-5 h-5 text-primary" /> : <ImagePlus className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className={`typo-h5 font-bold transition-colors ${isDragging ? "text-primary" : "text-slate-600"}`}>
                      {isDragging ? "Drop image here" : "Drag & drop or browse"}
                    </span>
                    <span className="typo-caption text-slate-400">PNG, JPG, WebP up to {MAX_SIZE_MB}MB</span>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-1.5 typo-caption font-semibold text-red-500 bg-red-50 px-3 py-2 rounded-lg border border-red-200">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap gap-1.5">
        {SUPPORTED_FORMATS.map((fmt) => (
          <span key={fmt} className="typo-tiny font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{fmt}</span>
        ))}
        <span className="typo-tiny font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Max {MAX_SIZE_MB}MB</span>
      </div>
    </div>
  );
}

export default memo(UploadPanel);
