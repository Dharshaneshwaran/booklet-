"use client";

import React, { useState } from "react";
import {
  CheckCircle, Download, FileText, ArrowLeft, RotateCcw, Check, Link as LinkIcon,
  Award, Clock, FileCode, Sparkles, Info, Presentation,
} from "lucide-react";

interface CoverData {
  title?: string; subtitle?: string; author?: string; institution?: string;
  style?: string; color?: string; font?: string; align?: string;
  glow?: boolean; blur?: boolean; overlay?: boolean; shadow?: boolean;
  bgEnhance?: boolean; bgGrad?: string; customImage?: string;
  customTextColor?: string; titleFontSize?: number; titleYPos?: number;
  blurIntensity?: number; overlayOpacity?: number;
}

interface Step6ExportProps {
  articleText: string; articleTitle: string;
  uploadedImages: string[]; coverData: CoverData | null;
  onReset: () => void; onBackToPreview: () => void;
}

export default function Step6Export({
  articleText, articleTitle, uploadedImages, coverData, onReset, onBackToPreview,
}: Step6ExportProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const wordCount = articleText.split(/\s+/).filter(Boolean).length;
  const charCount = articleText.length;
  const pageCount = coverData ? Math.max(2, Math.ceil(Math.max(1, wordCount) / 280) + 1) : Math.max(1, Math.ceil(Math.max(1, wordCount) / 280));
  const imageCount = uploadedImages.length + (coverData?.customImage ? 1 : 0);
  const fileSizeKb = ((charCount + (coverData ? JSON.stringify(coverData).length : 0)) / 1024).toFixed(1);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrintPdf = () => { window.print(); };

  const handleDownloadDocx = () => {
    const blob = new Blob(['\ufeff' + `<!DOCTYPE html><html><body>${articleText}</body></html>`], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${(coverData?.title || articleTitle || "publication").toLowerCase().replace(/\s+/g, '_')}_sns_magazine.doc`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  const handleDownloadPpt = () => {
    const paragraphs = articleText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const slides = [
      { title: coverData?.title || articleTitle || "SNS AI Article Studio", subtitle: coverData?.subtitle || "AI generated article presentation", body: `By ${coverData?.author || "SNS Member"}` },
      { title: "Article Summary", subtitle: "Key idea", body: paragraphs[0] || "The article has been formatted into a presentation-ready outline." },
      { title: "Core Findings", subtitle: "AI extracted talking points", body: paragraphs.slice(1, 3).join(" ") || "Grammar, clarity, readability, and visual presentation have been improved." },
      { title: "Export Ready", subtitle: "SNS AI Article Studio", body: `${wordCount} words, ${pageCount} pages, ${imageCount} embedded visual asset(s).` },
    ];
    const deckHtml = `<!DOCTYPE html><html><body>${slides.map(s => `<section>${s.title}</section>`).join("")}</body></html>`;
    const blob = new Blob([deckHtml], { type: "application/vnd.ms-powerpoint" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${(coverData?.title || articleTitle || "sns_deck").toLowerCase().replace(/\s+/g, "_")}_presentation.ppt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto select-none">
      <div className="flex items-center justify-between">
        <button onClick={onBackToPreview} className="flex items-center gap-2 typo-small font-semibold text-slate-500 hover:text-slate-900 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Preview</span>
        </button>
        <span className="typo-section-title tracking-wider font-mono text-slate-400">
          Final Compile Successful
        </span>
      </div>

      <div className="flex flex-col items-center text-center gap-4 py-4">
        <div className="relative w-16 h-16 rounded-full bg-green-50 text-green-500 flex items-center justify-center border border-green-200/55 shadow-sm">
          <CheckCircle className="w-8 h-8 animate-scale" style={{ color: "#00a859" }} />
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-orange-100 border border-orange-200 text-orange-600 flex items-center justify-center animate-bounce">
            <Sparkles className="w-3 h-3" style={{ color: "#f15a24" }} />
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="typo-h3 font-extrabold tracking-tight text-slate-900">Your Magazine is Ready!</h2>
          <p className="typo-body text-slate-500 max-w-md mx-auto">
            The publication document has been formatted and is ready for local downloading, publishing, or sharing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-50/50 border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 hover:border-slate-300 transition-all">
          <span className="typo-section-title text-slate-400 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-primary" />
            <span>Document Details</span>
          </span>
          <span className="typo-h5 font-extrabold text-slate-800 line-clamp-1 mt-1">{coverData?.title || articleTitle}</span>
          <span className="typo-caption text-slate-500 truncate">Author: {coverData?.author || "SNS Member"}</span>
        </div>

        <div className="bg-slate-50/50 border border-slate-200 p-4 rounded-xl flex flex-col gap-1 hover:border-slate-300 transition-all">
          <span className="typo-section-title text-slate-400 flex items-center gap-1.5">
            <FileCode className="w-4 h-4" style={{ color: "#00a859" }} />
            <span>Layout Metrics</span>
          </span>
          <div className="grid grid-cols-3 gap-2 mt-2 text-center">
            <div><span className="typo-tiny uppercase font-semibold text-slate-400 block">Pages</span><span className="typo-h5 font-bold text-slate-800">{pageCount}</span></div>
            <div><span className="typo-tiny uppercase font-semibold text-slate-400 block">Words</span><span className="typo-h5 font-bold text-slate-800">{wordCount}</span></div>
            <div><span className="typo-tiny uppercase font-semibold text-slate-400 block">Images</span><span className="typo-h5 font-bold text-slate-800">{imageCount}</span></div>
          </div>
        </div>

        <div className="bg-slate-50/50 border border-slate-200 p-4 rounded-xl flex flex-col gap-2 hover:border-slate-300 transition-all">
          <span className="typo-section-title text-slate-400 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Export Metadata</span>
          </span>
          <div className="space-y-1 typo-caption text-slate-600">
            <div className="flex justify-between"><span>Approx. Size:</span><span className="font-bold text-slate-800">{fileSizeKb} KB</span></div>
            <div className="flex justify-between"><span>Theme Color:</span><span className="font-bold uppercase" style={{ color: "#f15a24" }}>SNS Orange</span></div>
            <div className="flex justify-between"><span>Timestamp:</span><span className="font-bold text-slate-800">{new Date().toLocaleTimeString()}</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border border-slate-200 rounded-xl p-5 flex flex-col justify-between items-start gap-4 hover:shadow-sm transition-all">
          <div className="space-y-1.5">
            <span className="typo-tiny font-bold uppercase tracking-wider bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full" style={{ color: "#f15a24" }}>Recommended</span>
            <h3 className="typo-h5 font-extrabold text-slate-900">Download PDF</h3>
            <p className="typo-body text-slate-500">Generates a vector-sharp, high-resolution magazine document.</p>
          </div>
          <button onClick={handlePrintPdf}
            className="w-full text-white font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all"
            style={{ backgroundColor: "#f15a24" }}>
            <Download className="w-4 h-4" />
            <span>Export & Print PDF</span>
          </button>
        </div>

        <div className="border border-slate-200 rounded-xl p-5 flex flex-col justify-between items-start gap-4 hover:shadow-sm transition-all">
          <div className="space-y-1.5">
            <span className="typo-tiny font-bold uppercase tracking-wider bg-green-50 border border-green-200 px-2 py-0.5 rounded-full" style={{ color: "#00a859" }}>Editable</span>
            <h3 className="typo-h5 font-extrabold text-slate-900">Download DOCX</h3>
            <p className="typo-body text-slate-500">Downloads a standard document with all text and formatting.</p>
          </div>
          <button onClick={handleDownloadDocx}
            className="w-full text-white font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all"
            style={{ backgroundColor: "#00a859" }}>
            <FileText className="w-4 h-4" />
            <span>Download DOCX</span>
          </button>
        </div>

        <div className="border border-slate-200 rounded-xl p-5 flex flex-col justify-between items-start gap-4 hover:shadow-sm transition-all">
          <div className="space-y-1.5">
            <span className="typo-tiny font-bold uppercase tracking-wider bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full" style={{ color: "#f39200" }}>Presentation</span>
            <h3 className="typo-h5 font-extrabold text-slate-900">Download PPT</h3>
            <p className="typo-body text-slate-500">Creates a presentation outline with key talking points and metrics.</p>
          </div>
          <button onClick={handleDownloadPpt}
            className="w-full text-white font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all"
            style={{ backgroundColor: "#f39200" }}>
            <Presentation className="w-4 h-4" />
            <span>Download PPT</span>
          </button>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button onClick={handleCopyLink}
          className="px-4 py-2.5 rounded-lg border border-slate-200 typo-small font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5">
          {copiedLink ? <Check className="w-4 h-4 text-green-600" /> : <LinkIcon className="w-4 h-4" />}
          <span>{copiedLink ? "Link Copied!" : "Copy Share Link"}</span>
        </button>

        <div className="flex gap-2">
          <button onClick={onBackToPreview} className="px-4 py-2.5 typo-small font-bold text-slate-500 hover:text-slate-800 transition-colors">
            Back to Editor
          </button>
          <button onClick={onReset}
            className="px-4 py-2.5 rounded-lg border border-dashed typo-small font-bold transition-all flex items-center gap-1 hover:bg-orange-50/30"
            style={{ color: "#f15a24", borderColor: "#f15a24" }}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Create New</span>
          </button>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-orange-50 border border-orange-200/20 typo-caption text-slate-500 leading-relaxed flex gap-2.5 items-start">
        <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "#f15a24" }} />
        <div>
          <span className="font-extrabold text-slate-700">Printing Hint:</span> When saving as a PDF, toggle on <span className="font-semibold text-slate-700">&quot;Background graphics&quot;</span> in the browser print settings to render the premium gradients and design layouts.
        </div>
      </div>
    </div>
  );
}
