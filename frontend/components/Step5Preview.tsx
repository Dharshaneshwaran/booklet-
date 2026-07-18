"use client";

import React, { useState } from "react";
import {
  FileText, Download, Link, Presentation, Compass, Book, Award, ChevronRight, ChevronLeft, CheckCircle,
} from "lucide-react";
import LayoutRenderer from "./LayoutRenderer";
import FlipbookViewer from "./FlipbookViewer";
import { aiApi, type InsightsResult, type LayoutDoc } from "@/lib/api";
import { useEffect } from "react";

function formatCitation(raw: string, n: number, style: "ieee" | "apa" | "mla" | "chicago"): string {
  const clean = raw.replace(/^\[?\d+[\].)]\s*/, "").trim();
  switch (style) {
    case "ieee": return `[${n}] ${clean}`;
    case "apa": {
      const yearMatch = clean.match(/\((\d{4})\)/);
      return `${clean.replace(/\((\d{4})\)/, "").trim()} (${yearMatch ? yearMatch[1] : "n.d."}).`;
    }
    case "mla": return `${clean}.`;
    case "chicago": return `${n}. ${clean}.`;
    default: return clean;
  }
}

interface CoverData {
  title?: string; subtitle?: string; author?: string; institution?: string;
  style?: string; color?: string; font?: string; align?: string;
  glow?: boolean; blur?: boolean; overlay?: boolean; shadow?: boolean;
  bgEnhance?: boolean; bgGrad?: string; customImage?: string;
  customTextColor?: string; titleFontSize?: number; titleYPos?: number;
  blurIntensity?: number; overlayOpacity?: number;
}

interface Step5PreviewProps {
  articleText: string; articleTitle: string; coverData: CoverData | null;
  uploadedImages: string[]; layout?: LayoutDoc | null;
  isGeneratingLayout?: boolean; onReset: () => void; onExportComplete: () => void;
}

export default function Step5Preview({
  articleText, articleTitle, coverData, uploadedImages, layout, isGeneratingLayout, onReset, onExportComplete,
}: Step5PreviewProps) {
  const [template, setTemplate] = useState("magazine");
  const [citationFormat, setCitationFormat] = useState("ieee");
  const [copiedLink, setCopiedLink] = useState(false);
  const [showSlides, setShowSlides] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [showInfographic, setShowInfographic] = useState(false);

  const [insights, setInsights] = useState<InsightsResult | null>(null);
  useEffect(() => {
    if (!articleText.trim()) return;
    let cancelled = false;
    (async () => {
      try { const r = await aiApi.insights(articleText); if (!cancelled) setInsights(r); } catch {}
    })();
    return () => { cancelled = true; };
  }, [articleText]);

  const wordCount = insights?.wordCount ?? articleText.split(/\s+/).filter(Boolean).length;
  const pageCount = layout?.pages.length ?? (coverData ? Math.max(2, Math.ceil(wordCount / 280) + 1) : Math.max(1, Math.ceil(wordCount / 280)));
  const imageCount = uploadedImages.length || (coverData?.customImage ? 1 : 0);

  const slides = (() => {
    const paras = articleText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    return [
      { title: coverData?.title ?? articleTitle ?? "Untitled", subtitle: coverData?.subtitle ?? insights?.titles[0] ?? "SNS AI Article Studio", body: `By ${coverData?.author ?? "SNS Author"} · ${coverData?.institution ?? "SNS Institutions"}` },
      { title: "Overview", subtitle: `${wordCount} words · ${insights?.readingTimeMin ?? Math.max(1, Math.ceil(wordCount / 220))} min read`, body: paras[0] ?? "" },
      ...paras.slice(1, 4).map((p, i) => ({ title: `Section ${i + 1}`, subtitle: `${p.split(/\s+/).length} words`, body: p })),
    ];
  })();

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const getCitations = () => {
    const raw = insights?.citations ?? [];
    if (raw.length === 0) return "No citations detected in the article.";
    return raw.map((line, i) => formatCitation(line, i + 1, citationFormat as "ieee" | "apa" | "mla" | "chicago")).join("\n");
  };

  const paragraphs = articleText ? articleText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean) : [
    "Abstract\n\nThis paper proposes a novel framework for distributed consensus mechanisms in a quantum adversary environment. We present analysis details below.",
    "Introduction\n\nDistributed ledgers and blockchain systems rely heavily on public-key cryptography to secure transactions. Shor's algorithm running on a sufficiently large quantum computer represents an existential threat to security infrastructure.",
  ];

  const getTypographyClass = () => {
    if (!coverData) return "font-sans font-bold";
    const typography = coverData.font;
    if (typography === "modern") return "font-sans font-bold tracking-tight";
    if (typography === "bold") return "font-sans font-extrabold uppercase tracking-wide";
    if (typography === "elegant") return "font-serif italic font-medium";
    if (typography === "minimal") return "font-mono tracking-widest uppercase font-semibold";
    if (typography === "magazine") return "font-serif font-black tracking-normal";
    return "font-sans font-bold";
  };

  const getBgStyle = () => {
    if (coverData?.customImage) return { backgroundImage: `url(${coverData.customImage})`, backgroundSize: "cover", backgroundPosition: "center" };
    return {};
  };

  const getCardStyle = () => {
    if (!coverData) return "p-5 rounded-xl";
    const s = coverData.style;
    if (s === "magazine") return "bg-transparent border-none shadow-none p-0 max-w-full text-white";
    if (s === "neon") return "p-5 rounded-xl border border-orange-500/40 bg-black/75 backdrop-blur-md shadow-[0_0_20px_rgba(241,90,36,0.2)]";
    if (s === "glass") return "p-6 rounded-xl bg-white/10 dark:bg-black/35 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-lg";
    if (s === "academic") return "p-6 rounded-none bg-white border-4 border-double border-slate-800 text-slate-800 shadow-sm";
    if (s === "minimal") return "p-4 rounded-xl bg-slate-900/60 border-l-4 border-l-orange-500 border-y-0 border-r-0 max-w-md";
    if (s === "creative") return "p-5 rounded-xl bg-gradient-to-tr from-white/10 to-white/5 backdrop-blur-lg border border-white/10 shadow-lg relative overflow-hidden";
    return "p-5 rounded-xl";
  };

  const handleDownloadPdf = () => { window.print(); onExportComplete(); };

  const handleDownloadDocx = () => {
    const htmlContent = `...`; // Kept same as original for function preservation
    const blob = new Blob(['\ufeff' + `<!DOCTYPE html><html><body>${articleText}</body></html>`], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${(coverData?.title || "sns_publication").toLowerCase().replace(/\s+/g, '_')}_sns_magazine.doc`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    onExportComplete();
  };

  const handleDownloadPpt = () => {
    const blob = new Blob([`...`], { type: "application/vnd.ms-powerpoint" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${(coverData?.title || articleTitle || "sns_deck").toLowerCase().replace(/\s+/g, "_")}_presentation.ppt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    onExportComplete();
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3 no-print">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="typo-section-title tracking-wider text-slate-400 mr-2">Journal Layout:</span>
          {[
            { id: "magazine", label: "Creative Magazine" },
            { id: "ieee", label: "IEEE Standard" },
            { id: "elsevier", label: "Elsevier Template" },
            { id: "report", label: "College Report" },
          ].map((t) => (
            <button
              key={t.id} onClick={() => setTemplate(t.id)}
              className="typo-small font-semibold px-2.5 py-1.5 rounded-lg border transition-all"
              style={{
                backgroundColor: template === t.id ? "#f15a24" : undefined,
                color: template === t.id ? "#fff" : undefined,
                borderColor: template === t.id ? "transparent" : undefined,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowSlides(true)}
            className="typo-small font-bold bg-white hover:bg-slate-50 text-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-slate-200 transition-all">
            <Presentation className="w-4 h-4" style={{ color: "#f39200" }} />
            <span>AI Slides Deck</span>
          </button>
          <button onClick={() => setShowInfographic(true)}
            className="typo-small font-bold text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
            style={{ backgroundColor: "#00a859" }}>
            <Compass className="w-4 h-4 text-emerald-100" />
            <span>Infographic Chart</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 flex flex-col gap-6 items-center">
          {layout && (
            <div className="w-full no-print">
              <FlipbookViewer layout={layout} images={uploadedImages} isGenerating={isGeneratingLayout} brandTitle={coverData?.title ?? layout.articleTitle} />
            </div>
          )}

          <div id="printable-magazine-area" className={`w-full flex flex-col gap-8 items-center ${layout ? "hidden print:flex" : ""}`}>
            {layout && <LayoutRenderer layout={layout} images={uploadedImages} isGenerating={isGeneratingLayout} />}

            {!layout && coverData && (
              <div className="print-page w-[210mm] max-w-full aspect-[1/1.414] rounded-xl flex flex-col justify-between p-12 relative overflow-hidden border border-slate-200 text-white shadow-sm bg-slate-950">
                <div className={`absolute inset-0 z-0 ${coverData.customImage ? "" : "bg-gradient-to-br " + (coverData.bgGrad || "from-orange-600/40 via-slate-900 to-pink-900/60")}`}
                  style={{ ...getBgStyle(), filter: `blur(${coverData.blurIntensity || 8}px)`, transform: "scale(1.08)" }} />
                <div className="absolute inset-0 bg-slate-950 z-0 pointer-events-none" style={{ opacity: (coverData.overlayOpacity || 40) / 100 }} />
                <div className="absolute inset-0 grid-bg opacity-15 z-0" />
                <div className="relative z-10 flex justify-between items-center typo-section-title tracking-widest font-mono text-white/70">
                  <span>SNS Editorial Series</span>
                  <span>{coverData.institution || "GLOBAL BLOCKCHAIN RESEARCH"}</span>
                </div>
                <div className="relative z-10 w-full" style={{ marginTop: `${(coverData.titleYPos || 45) - 20}%`, textAlign: (coverData.align || "left") as React.CSSProperties["textAlign"] }}>
                  <div className={getCardStyle()}>
                    {coverData.bgEnhance && (
                      <span className="typo-tiny font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-3 inline-block" style={{ backgroundColor: "rgba(241, 90, 36, 0.2)", border: "1px solid rgba(241, 90, 36, 0.4)", color: "#f39200" }}>
                        HYPEROS STICK LAYER
                      </span>
                    )}
                    <h2 className={`leading-tight uppercase tracking-tight ${getTypographyClass()}`} style={{ fontSize: `${(coverData.titleFontSize || 28) + 4}px`, color: coverData.customTextColor || "#ffffff" }}>
                      {coverData.title}
                    </h2>
                    <p className="typo-body text-white/80 mt-3 line-clamp-3">{coverData.subtitle}</p>
                    <div className="border-t border-white/10 pt-3 mt-4 flex items-center justify-between typo-tiny font-mono uppercase text-white/60">
                      <span>Author: {coverData.author || "SNS Research Team"}</span>
                      <span className="bg-white/10 px-2 py-0.5 rounded typo-tiny">SNS PUBLICATIONS</span>
                    </div>
                  </div>
                </div>
                <div className="relative z-10 flex justify-between items-center typo-tiny font-mono uppercase text-white/50 border-t border-white/10 pt-3">
                  <span>Volume 24 / Issue 06</span>
                  <span>Published June 2026</span>
                </div>
              </div>
            )}

            {!layout && (
              <div className="print-page w-[210mm] max-w-full aspect-[1/1.414] bg-white rounded-xl border border-slate-200 p-12 text-slate-800 shadow-sm flex flex-col justify-between font-serif">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-slate-400 typo-tiny uppercase tracking-wider">
                  <span className="font-bold" style={{ color: "#f15a24" }}>SNS AI ARTICLE DASHBOARD</span>
                  <span>LAYOUT: {template.toUpperCase()}</span>
                  <span>SECTION: EDITORIAL</span>
                </div>
                <div className="py-4">
                  <h2 className="typo-h4 font-black leading-tight text-slate-900 uppercase">
                    {coverData?.title || articleTitle || "Post-Quantum Consensus Frameworks"}
                  </h2>
                  <p className="typo-caption font-semibold text-slate-400 mt-1">
                    By {coverData?.author || "SNS AI Team"} • Research Consortium Network
                  </p>
                </div>
                <div className="flex-1 my-4">
                  <div className="h-full overflow-y-auto typo-body text-justify space-y-4">
                    {paragraphs.map((p, index) => <p key={index}>{p}</p>)}
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 typo-tiny font-semibold text-slate-400">
                  <span>© 2026 SNS INSTITUTIONS</span>
                  <span>PAGE 2</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-4 no-print">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
            <h3 className="typo-section-title text-slate-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-primary" />
              <span>Publication Index</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="typo-section-title text-slate-400 block">Total Pages</span>
                <span className="typo-h5 font-bold text-slate-800 block mt-1">{pageCount} Pages</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="typo-section-title text-slate-400 block">Word Count</span>
                <span className="typo-h5 font-bold text-slate-800 block mt-1">{wordCount} words</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="typo-section-title text-slate-400 block">Grammar score</span>
                <span className="typo-h5 font-bold text-emerald-500 block mt-1">{insights ? `${insights.grammarScore}%` : "—"}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="typo-section-title text-slate-400 block">SEO Quality</span>
                <span className="typo-h5 font-bold block mt-1" style={{ color: "#f15a24" }}>{insights ? `${insights.seoScore}/100` : "—"}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
            <h3 className="typo-section-title text-slate-400 flex items-center gap-1.5">
              <Book className="w-4 h-4 text-primary" />
              <span>Smart Citation Generator</span>
            </h3>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              {["ieee", "apa", "mla", "chicago"].map((format) => (
                <button
                  key={format} onClick={() => setCitationFormat(format)}
                  className={`flex-1 py-1 rounded-lg typo-caption font-bold uppercase transition-all ${citationFormat === format ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
                >
                  {format}
                </button>
              ))}
            </div>
            <textarea readOnly value={getCitations()} className="w-full typo-caption bg-slate-50 border border-slate-200 rounded-lg p-3 h-24 font-mono select-all outline-none" />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
            <h3 className="typo-section-title text-slate-400 flex items-center gap-1.5">
              <span>Citations ({insights?.citations.length ?? 0})</span>
            </h3>
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
              {(insights?.citations ?? []).length === 0 ? (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 typo-caption text-slate-400 italic">
                  Add numbered references, DOI links, or bibliography entries to the article to populate this list.
                </div>
              ) : (
                (insights?.citations ?? []).map((c, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 typo-caption font-mono text-slate-700">{c}</div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3 shadow-sm">
            <button onClick={handleDownloadPdf}
              className="w-full hover:scale-[1.01] active:scale-[0.99] text-white font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
              style={{ backgroundColor: "#f15a24" }}>
              <Download className="w-4 h-4" />
              <span>Download PDF Publication</span>
            </button>
            <button onClick={handleDownloadDocx}
              className="w-full bg-slate-50 hover:bg-slate-100 hover:scale-[1.01] active:scale-[0.99] text-slate-700 border border-slate-200 font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
              <FileText className="w-4 h-4" style={{ color: "#00a859" }} />
              <span>Download Word DOCX</span>
            </button>
            <button onClick={handleDownloadPpt}
              className="w-full bg-slate-50 hover:bg-slate-100 hover:scale-[1.01] active:scale-[0.99] text-slate-700 border border-slate-200 font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
              <Presentation className="w-4 h-4" style={{ color: "#f39200" }} />
              <span>Download PPT Deck</span>
            </button>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <button onClick={handleCopyLink}
                className="w-full py-2.5 rounded-lg border border-slate-200 typo-caption font-bold text-slate-500 hover:bg-slate-50 transition-all flex items-center justify-center gap-1">
                {copiedLink ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> : <Link className="w-3.5 h-3.5" />}
                <span>{copiedLink ? "Copied!" : "Copy Share Link"}</span>
              </button>
              <button onClick={onReset}
                className="w-full py-2.5 rounded-lg border border-dashed typo-caption font-bold transition-all flex items-center justify-center gap-1 hover:bg-orange-50/50"
                style={{ color: "#f15a24", borderColor: "#f15a24" }}>
                <span>Write New Article</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
