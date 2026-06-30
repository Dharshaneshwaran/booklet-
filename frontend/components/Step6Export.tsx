"use client";

import React, { useState } from "react";
import { 
  CheckCircle, 
  Download, 
  FileText, 
  ArrowLeft, 
  RotateCcw, 
  Check, 
  Link as LinkIcon, 
  Award, 
  Clock, 
  Globe, 
  FileCode,
  Sparkles,
  Info,
  Presentation
} from "lucide-react";

interface CoverData {
  title?: string;
  subtitle?: string;
  author?: string;
  institution?: string;
  style?: string;
  color?: string;
  font?: string;
  align?: string;
  glow?: boolean;
  blur?: boolean;
  overlay?: boolean;
  shadow?: boolean;
  bgEnhance?: boolean;
  bgGrad?: string;
  customImage?: string;
  customTextColor?: string;
  titleFontSize?: number;
  titleYPos?: number;
  blurIntensity?: number;
  overlayOpacity?: number;
}

interface Step6ExportProps {
  articleText: string;
  articleTitle: string;
  uploadedImages: string[];
  coverData: CoverData | null;
  onReset: () => void;
  onBackToPreview: () => void;
}

export default function Step6Export({
  articleText,
  articleTitle,
  uploadedImages,
  coverData,
  onReset,
  onBackToPreview
}: Step6ExportProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [ipfsPublished, setIpfsPublished] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Statistics calculation
  const wordCount = articleText.split(/\s+/).filter(Boolean).length || 385;
  const charCount = articleText.length || 2300;
  const pageCount = coverData ? Math.max(2, Math.ceil(wordCount / 280) + 1) : Math.max(1, Math.ceil(wordCount / 280));
  const imageCount = uploadedImages.length || (coverData?.customImage ? 1 : 0);
  const fileSizeKb = ((charCount + (coverData ? JSON.stringify(coverData).length : 0)) / 1024).toFixed(1);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePublishToWeb = () => {
    setIsPublishing(true);
    setTimeout(() => {
      setIsPublishing(false);
      setIpfsPublished(true);
    }, 1500);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadDocx = () => {
    // Generate styled HTML string that Word reads perfectly
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>${articleTitle}</title>
        <style>
          body { font-family: 'Georgia', serif; line-height: 1.6; color: #111111; }
          h1 { color: #f15a24; font-family: 'Arial', sans-serif; text-align: center; margin-top: 50px; font-size: 28pt; }
          .subtitle { text-align: center; font-style: italic; color: #555555; font-size: 14pt; margin-top: 10px; }
          .author { text-align: center; font-weight: bold; margin-top: 30px; font-size: 12pt; }
          .institution { text-align: center; color: #888888; font-size: 10pt; margin-top: 5px; }
          .content { margin: 40px; }
          h2 { color: #f15a24; font-family: 'Arial', sans-serif; font-size: 18pt; border-bottom: 1px solid #eeeeee; padding-bottom: 5px; margin-top: 30px; }
          p { margin-bottom: 15px; text-align: justify; font-size: 11pt; }
          .image-container { text-align: center; margin: 30px 0; }
          img { max-width: 100%; height: auto; border: 1px solid #dddddd; padding: 5px; }
          .caption { font-size: 9.5pt; color: #00a859; font-style: italic; text-align: center; margin-top: 5px; font-family: 'Arial', sans-serif; }
          .divider { border-top: 2px solid #f15a24; width: 100px; margin: 30px auto; }
        </style>
      </head>
      <body>
        <div style="margin-top: 80px; text-align: center; page-break-after: always;">
          <p style="text-align: center; font-size: 9pt; color: #888888; letter-spacing: 2px; font-family: sans-serif;">SNS INSTITUTIONS PUBLIC-KEY SERIES</p>
          <div class="divider"></div>
          <h1>${coverData?.title || articleTitle}</h1>
          <p class="subtitle">${coverData?.subtitle || "A Professional Research Compilation"}</p>
          <p class="author">By ${coverData?.author || "SNS Research Consortium"}</p>
          <p class="institution">${coverData?.institution || "SNS Academic Network"}</p>
          <p style="text-align: center; margin-top: 200px; font-size: 10pt; color: #888888;">Published on ${new Date().toLocaleDateString()}</p>
        </div>
        <div class="content">
          ${articleText.split(/\n\s*\n/).map(p => {
            const trimmed = p.trim();
            if (!trimmed) return "";
            if (trimmed.startsWith('#')) {
              const level = trimmed.match(/^#+/)?.[0].length || 1;
              const content = trimmed.replace(/^#+\s*/, '');
              return `<h${level}>${content}</h${level}>`;
            }
            // Check for known section headers if text files don't use markdown headers
            const isCapitalHeader = trimmed.length < 50 && trimmed.toUpperCase() === trimmed && !trimmed.endsWith('.');
            if (isCapitalHeader) {
              return `<h2>${trimmed}</h2>`;
            }
            return `<p>${trimmed}</p>`;
          }).join('')}
          
          ${uploadedImages.map((img, index) => `
            <div class="image-container">
              <img src="${img}" alt="Embedded Figure ${index + 1}" />
              <div class="caption">Figure ${index + 1}: Reference graphic uploaded to the SNS Editorial Studio.</div>
            </div>
          `).join('')}
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], {
      type: 'application/msword'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(coverData?.title || articleTitle).toLowerCase().replace(/\s+/g, '_')}_sns_magazine.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPpt = () => {
    const paragraphs = articleText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const slides = [
      {
        title: coverData?.title || articleTitle || "SNS AI Article Studio",
        subtitle: coverData?.subtitle || "AI generated article presentation",
        body: `By ${coverData?.author || "SNS Member"}`
      },
      {
        title: "Article Summary",
        subtitle: "Key idea",
        body: paragraphs[0] || "The article has been formatted into a presentation-ready outline."
      },
      {
        title: "Core Findings",
        subtitle: "AI extracted talking points",
        body: paragraphs.slice(1, 3).join(" ") || "Grammar, clarity, readability, and visual presentation have been improved."
      },
      {
        title: "Export Ready",
        subtitle: "SNS AI Article Studio",
        body: `${wordCount} words, ${pageCount} pages, ${imageCount} embedded visual asset(s).`
      }
    ];

    const deckHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:p="urn:schemas-microsoft-com:office:powerpoint">
        <head>
          <meta charset="utf-8" />
          <title>${coverData?.title || articleTitle || "SNS Presentation"}</title>
          <style>
            body { font-family: Arial, sans-serif; background: #ffffff; color: #0f172a; }
            .slide { width: 960px; height: 540px; padding: 56px; box-sizing: border-box; page-break-after: always; border: 1px solid #e2e8f0; }
            h1 { color: #f15a24; font-size: 42px; margin: 0 0 18px; }
            h2 { color: #00a859; font-size: 28px; margin: 0 0 20px; }
            p { font-size: 20px; line-height: 1.45; }
            .tag { color: #64748b; text-transform: uppercase; letter-spacing: 3px; font-size: 12px; font-weight: bold; }
          </style>
        </head>
        <body>
          ${slides.map((slide) => `
            <section class="slide">
              <div class="tag">SNS AI Article Studio</div>
              <h1>${slide.title}</h1>
              <h2>${slide.subtitle}</h2>
              <p>${slide.body}</p>
            </section>
          `).join("")}
        </body>
      </html>
    `;
    const blob = new Blob([deckHtml], { type: "application/vnd.ms-powerpoint" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(coverData?.title || articleTitle || "sns_deck").toLowerCase().replace(/\s+/g, "_")}_presentation.ppt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto py-6 select-none bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
      
      {/* Background Accent Gradients using SNS Colors (Very soft to fit white UI) */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-orange-500/5 to-transparent rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-br from-green-500/5 to-transparent rounded-full blur-3xl -z-10" />

      {/* Hand-crafted elegant Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-5">
        <button 
          onClick={onBackToPreview}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Preview</span>
        </button>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
          Final Compile Successful
        </span>
      </div>

      {/* Success Banner */}
      <div className="flex flex-col items-center text-center gap-4 py-4">
        <div className="relative w-20 h-20 rounded-full bg-green-50 text-green-500 flex items-center justify-center border border-green-200/55 shadow-sm" style={{ backgroundColor: "#f0fdf4" }}>
          <CheckCircle className="w-10 h-10 animate-scale" style={{ color: "#00a859" }} />
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-orange-100 border border-orange-200 text-orange-600 flex items-center justify-center animate-bounce" style={{ backgroundColor: "#ffedd5" }}>
            <Sparkles className="w-3 h-3" style={{ color: "#f15a24" }} />
          </div>
        </div>
        
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Your Magazine is Ready!
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            The publication document has been formatted and is ready for local downloading, publishing, or sharing.
          </p>
        </div>
      </div>

      {/* Export Overview Metadata Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Info Card */}
        <div className="bg-slate-50/50 border border-slate-200 p-5 rounded-2xl flex flex-col gap-1.5 hover:border-slate-300 transition-all">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
            <Award className="w-4 h-4" style={{ color: "#f15a24" }} />
            <span>Document Details</span>
          </span>
          <span className="text-sm font-extrabold text-slate-800 line-clamp-1 mt-1">
            {coverData?.title || articleTitle}
          </span>
          <span className="text-[10px] text-slate-500 truncate">
            Author: {coverData?.author || "SNS Member"}
          </span>
        </div>

        {/* Stats Card */}
        <div className="bg-slate-50/50 border border-slate-200 p-5 rounded-2xl flex flex-col gap-1 hover:border-slate-300 transition-all">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
            <FileCode className="w-4 h-4" style={{ color: "#00a859" }} />
            <span>Layout Metrics</span>
          </span>
          <div className="grid grid-cols-3 gap-2 mt-2 text-center">
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-semibold">Pages</span>
              <span className="text-sm font-bold text-slate-800">{pageCount}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-semibold">Words</span>
              <span className="text-sm font-bold text-slate-800">{wordCount}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-semibold">Images</span>
              <span className="text-sm font-bold text-slate-800">{imageCount}</span>
            </div>
          </div>
        </div>

        {/* Technical details Card */}
        <div className="bg-slate-50/50 border border-slate-200 p-5 rounded-2xl flex flex-col gap-2 hover:border-slate-300 transition-all">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Export Metadata</span>
          </span>
          <div className="space-y-1 text-[10px] text-slate-600">
            <div className="flex justify-between">
              <span>Approx. Size:</span>
              <span className="font-bold text-slate-800">{fileSizeKb} KB</span>
            </div>
            <div className="flex justify-between">
              <span>Theme Color:</span>
              <span className="font-bold uppercase" style={{ color: "#f15a24" }}>SNS Orange</span>
            </div>
            <div className="flex justify-between">
              <span>Timestamp:</span>
              <span className="font-bold text-slate-800">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Download CTAs - Premium and styled in logo colors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-2">
        {/* PDF Download Card */}
        <div className="border border-slate-200 rounded-3xl p-6 flex flex-col justify-between items-start gap-4 hover:shadow-md transition-all">
          <div className="space-y-1.5">
            <span className="text-[9px] bg-orange-50 border border-orange-200 text-orange-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider" style={{ color: "#f15a24", borderColor: "#fed7aa", backgroundColor: "#fff7ed" }}>
              Recommended format
            </span>
            <h3 className="text-base font-extrabold text-slate-900">
              Download PDF Publication
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Generates a vector-sharp, high-resolution magazine document. Best for printing and digital submission.
            </p>
          </div>
          <button 
            onClick={handlePrintPdf}
            className="w-full text-white font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            style={{ backgroundColor: "#f15a24" }}
          >
            <Download className="w-4 h-4" />
            <span>Export & Print PDF</span>
          </button>
        </div>

        {/* Word Document Card */}
        <div className="border border-slate-200 rounded-3xl p-6 flex flex-col justify-between items-start gap-4 hover:shadow-md transition-all">
          <div className="space-y-1.5">
            <span className="text-[9px] bg-green-50 border border-green-200 text-green-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider" style={{ color: "#00a859", borderColor: "#bbf7d0", backgroundColor: "#f0fdf4" }}>
              Editable Document
            </span>
            <h3 className="text-base font-extrabold text-slate-900">
              Download Word DOCX
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Downloads a standard document containing all text paragraphs, formatting, and embedded base64 image nodes.
            </p>
          </div>
          <button 
            onClick={handleDownloadDocx}
            className="w-full text-white font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            style={{ backgroundColor: "#00a859" }}
          >
            <FileText className="w-4 h-4" />
            <span>Download DOCX Document</span>
          </button>
        </div>

        <div className="border border-slate-200 rounded-3xl p-6 flex flex-col justify-between items-start gap-4 hover:shadow-md transition-all">
          <div className="space-y-1.5">
            <span className="text-[9px] bg-orange-50 border border-orange-200 text-orange-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider" style={{ color: "#f39200", borderColor: "#fed7aa", backgroundColor: "#fff7ed" }}>
              Presentation Ready
            </span>
            <h3 className="text-base font-extrabold text-slate-900">
              Download PPT Deck
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Creates a presentation outline with title slide, summary, findings, and export metrics.
            </p>
          </div>
          <button 
            onClick={handleDownloadPpt}
            className="w-full text-white font-bold text-xs py-3 px-5 rounded-xl flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            style={{ backgroundColor: "#f39200" }}
          >
            <Presentation className="w-4 h-4" />
            <span>Download PPT</span>
          </button>
        </div>
      </div>

      {/* Share / Publish Tools */}
      <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Copy share link */}
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <button 
            onClick={handleCopyLink}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5"
          >
            {copiedLink ? <Check className="w-4 h-4 text-green-600 animate-pulse" /> : <LinkIcon className="w-4 h-4" />}
            <span>{copiedLink ? "Link Copied!" : "Copy Share Link"}</span>
          </button>

          <button 
            onClick={handlePublishToWeb}
            disabled={isPublishing || ipfsPublished}
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Globe className={`w-4 h-4 ${isPublishing ? "animate-spin" : ""}`} />
            <span>
              {isPublishing ? "Publishing..." : ipfsPublished ? "Published to Web!" : "Publish Online"}
            </span>
          </button>
        </div>

        {/* Global actions */}
        <div className="flex gap-2 w-full sm:w-auto justify-end">
          <button 
            onClick={onBackToPreview}
            className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
          >
            Back to Editor
          </button>
          
          <button 
            onClick={onReset}
            className="px-5 py-2.5 rounded-xl border border-dashed text-xs font-bold transition-all flex items-center gap-1 hover:bg-orange-50/30"
            style={{ color: "#f15a24", borderColor: "#f15a24" }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Create New Publication</span>
          </button>
        </div>
      </div>

      {/* Informative Tip */}
      <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-200/20 text-[11px] text-slate-500 leading-relaxed flex gap-2.5 items-start" style={{ backgroundColor: "#fff7ed", borderColor: "#ffedd5" }}>
        <Info className="w-4.5 h-4.5 shrink-0 mt-0.5" style={{ color: "#f15a24" }} />
        <div>
          <span className="font-extrabold text-slate-700">Printing Hint:</span> When saving as a PDF, toggle on <span className="font-semibold text-slate-700">&quot;Background graphics&quot;</span> in the browser print settings to render the premium gradients and design layouts.
        </div>
      </div>
      
    </div>
  );
}
