"use client";

import React, { useState } from "react";
import { 
  FileText, 
  Download, 
  Link, 
  Presentation, 
  Compass, 
  Book, 
  Cpu, 
  ChevronRight,
  Award,
  ChevronLeft,
  CheckCircle,
} from "lucide-react";
import LayoutRenderer from "./LayoutRenderer";
import FlipbookViewer from "./FlipbookViewer";
import { aiApi, type InsightsResult, type LayoutDoc } from "@/lib/api";
import { useEffect } from "react";

/** Cheap citation formatter — takes a raw reference line and reflows it into
 *  one of the four common styles. */
function formatCitation(
  raw: string,
  n: number,
  style: "ieee" | "apa" | "mla" | "chicago",
): string {
  const clean = raw.replace(/^\[?\d+[\].)]\s*/, "").trim();
  switch (style) {
    case "ieee":
      return `[${n}] ${clean}`;
    case "apa": {
      const yearMatch = clean.match(/\((\d{4})\)/);
      const year = yearMatch ? yearMatch[1] : "n.d.";
      return `${clean.replace(/\((\d{4})\)/, "").trim()} (${year}).`;
    }
    case "mla":
      return `${clean}.`;
    case "chicago":
      return `${n}. ${clean}.`;
    default:
      return clean;
  }
}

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

interface Step5PreviewProps {
  articleText: string;
  articleTitle: string;
  coverData: CoverData | null;
  uploadedImages: string[];
  layout?: LayoutDoc | null;
  isGeneratingLayout?: boolean;
  onReset: () => void;
  onExportComplete: () => void;
}

export default function Step5Preview({ 
  articleText, 
  articleTitle,
  coverData, 
  uploadedImages,
  layout,
  isGeneratingLayout,
  onReset, 
  onExportComplete 
}: Step5PreviewProps) {
  const [template, setTemplate] = useState("magazine"); // magazine, ieee, elsevier, report
  const [citationFormat, setCitationFormat] = useState("ieee"); // ieee, apa, mla, chicago
  const [copiedLink, setCopiedLink] = useState(false);
  const [showSlides, setShowSlides] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [showInfographic, setShowInfographic] = useState(false);

  // Live insights from backend — replaces the old hardcoded stats/citations/references.
  const [insights, setInsights] = useState<InsightsResult | null>(null);
  useEffect(() => {
    if (!articleText.trim()) return;
    let cancelled = false;
    (async () => {
      try {
        const r = await aiApi.insights(articleText);
        if (!cancelled) setInsights(r);
      } catch {
        // Non-critical — the preview still renders without insights.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [articleText]);

  const wordCount = insights?.wordCount ?? articleText.split(/\s+/).filter(Boolean).length;
  const pageCount = layout?.pages.length ?? (coverData ? Math.max(2, Math.ceil(wordCount / 280) + 1) : Math.max(1, Math.ceil(wordCount / 280)));
  const imageCount = uploadedImages.length || (coverData?.customImage ? 1 : 0);

  // Derived slides: use actual paragraphs from the article
  const slides = (() => {
    const paras = articleText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    return [
      {
        title: coverData?.title ?? articleTitle ?? "Untitled",
        subtitle: coverData?.subtitle ?? insights?.titles[0] ?? "SNS AI Article Studio",
        body: `By ${coverData?.author ?? "SNS Author"} · ${coverData?.institution ?? "SNS Institutions"}`,
      },
      {
        title: "Overview",
        subtitle: `${wordCount} words · ${insights?.readingTimeMin ?? Math.max(1, Math.ceil(wordCount / 220))} min read`,
        body: paras[0] ?? "",
      },
      ...paras.slice(1, 4).map((p, i) => ({
        title: `Section ${i + 1}`,
        subtitle: `${p.split(/\s+/).length} words`,
        body: p,
      })),
    ];
  })();

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Render citations derived from the article's actual reference lines.
  const getCitations = () => {
    const raw = insights?.citations ?? [];
    if (raw.length === 0) return "No citations detected in the article.";
    return raw
      .map((line, i) => formatCitation(line, i + 1, citationFormat as "ieee" | "apa" | "mla" | "chicago"))
      .join("\n");
  };

  // Split text into paragraphs for dynamic magazine render
  const paragraphs = articleText
    ? articleText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
    : [
        "Abstract\n\nThis paper proposes a novel framework for distributed consensus mechanisms in a quantum adversary environment. We present analysis details below.",
        "Introduction\n\nDistributed ledgers and blockchain systems rely heavily on public-key cryptography to secure transactions. Shor's algorithm running on a sufficiently large quantum computer represents an existential threat to security infrastructure."
      ];

  // Helper functions for cover rendering (matching Cover Generator settings)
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
    if (coverData?.customImage) {
      return {
        backgroundImage: `url(${coverData.customImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      };
    }
    return {};
  };

  const getCardStyle = () => {
    if (!coverData) return "p-5 rounded-2xl";
    const selectedStyle = coverData.style;
    if (selectedStyle === "magazine") {
      return "bg-transparent border-none shadow-none p-0 max-w-full text-white";
    }
    if (selectedStyle === "neon") {
      return "p-5 rounded-2xl border border-orange-500/40 bg-black/75 backdrop-blur-md shadow-[0_0_20px_rgba(241,90,36,0.2)]";
    }
    if (selectedStyle === "glass") {
      return "p-6 rounded-3xl bg-white/10 dark:bg-black/35 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl";
    }
    if (selectedStyle === "academic") {
      return "p-6 rounded-none bg-white border-4 border-double border-slate-800 text-slate-800 shadow-md";
    }
    if (selectedStyle === "minimal") {
      return "p-4 rounded-2xl bg-slate-900/60 border-l-4 border-l-orange-500 border-y-0 border-r-0 max-w-md";
    }
    if (selectedStyle === "creative") {
      return "p-5 rounded-2xl bg-gradient-to-tr from-white/10 to-white/5 backdrop-blur-lg border border-white/10 shadow-lg relative overflow-hidden";
    }
    return "p-5 rounded-2xl";
  };

  // PDF Trigger Action
  const handleDownloadPdf = () => {
    window.print();
    onExportComplete();
  };

  // DOCX Trigger Action
  const handleDownloadDocx = () => {
    // Generate styled HTML string that Word reads perfectly
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>${coverData?.title || "SNS Publication"}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body { font-family: 'Inter', sans-serif; line-height: 1.6; color: #111111; }
          h1 { color: #f15a24; font-family: 'Inter', sans-serif; text-align: center; margin-top: 50px; font-size: 28pt; }
          .subtitle { text-align: center; font-style: italic; color: #555555; font-size: 14pt; margin-top: 10px; }
          .author { text-align: center; font-weight: bold; margin-top: 30px; font-size: 12pt; }
          .institution { text-align: center; color: #888888; font-size: 10pt; margin-top: 5px; }
          .content { margin: 40px; }
          h2 { color: #f15a24; font-family: 'Inter', sans-serif; font-size: 18pt; border-bottom: 1px solid #eeeeee; padding-bottom: 5px; margin-top: 30px; }
          p { margin-bottom: 15px; text-align: justify; font-size: 11pt; }
          .image-container { text-align: center; margin: 30px 0; }
          img { max-width: 100%; height: auto; border: 1px solid #dddddd; padding: 5px; }
          .caption { font-size: 9.5pt; color: #00a859; font-style: italic; text-align: center; margin-top: 5px; font-family: 'Inter', sans-serif; }
          .divider { border-top: 2px solid #f15a24; width: 100px; margin: 30px auto; }
        </style>
      </head>
      <body>
        <div style="margin-top: 80px; text-align: center; page-break-after: always;">
          <p style="text-align: center; font-size: 9pt; color: #888888; letter-spacing: 2px; font-family: 'Inter', sans-serif;">SNS INSTITUTIONS PUBLIC-KEY SERIES</p>
          <div class="divider"></div>
          <h1>${coverData?.title || "Untitled Publication"}</h1>
          <p class="subtitle">${coverData?.subtitle || ""}</p>
          <p class="author">By ${coverData?.author || "SNS Research Consortium"}</p>
          <p class="institution">${coverData?.institution || ""}</p>
          <p style="text-align: center; margin-top: 200px; font-size: 10pt; color: #888888;">Published on ${new Date().toLocaleDateString()}</p>
        </div>
        <div class="content">
          ${paragraphs.map(p => {
            const isHeading = p.startsWith('#') || (p.length < 50 && p.toUpperCase() === p && !p.endsWith('.'));
            let text = p;
            if (p.startsWith('#')) text = p.replace(/^#+\s*/, '');
            if (isHeading) {
              return `<h2>${text}</h2>`;
            }
            return `<p>${text}</p>`;
          }).join('')}
          
          ${uploadedImages.map((img, index) => `
            <div class="image-container">
              <img src="${img}" alt="Reference Image ${index + 1}" />
              <div class="caption">Figure ${index + 1}: Embedded reference asset.</div>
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
    a.download = `${(coverData?.title || "sns_publication").toLowerCase().replace(/\s+/g, '_')}_sns_magazine.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    onExportComplete();
  };

  const handleDownloadPpt = () => {
    const deckHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:p="urn:schemas-microsoft-com:office:powerpoint">
        <head>
          <meta charset="utf-8" />
          <title>${coverData?.title || articleTitle || "SNS Presentation"}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            body { font-family: 'Inter', sans-serif; background: #ffffff; color: #0f172a; }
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
    onExportComplete();
  };

  // Render paragraphs with headings, drop caps, and inline images
  const renderMagazineContent = () => {
    return paragraphs.map((p, index) => {
      // Check if heading
      const isHeading = p.startsWith('#') || (p.length < 50 && p.toUpperCase() === p && !p.endsWith('.'));
      let text = p;
      if (p.startsWith('#')) {
        text = p.replace(/^#+\s*/, '');
      }

      if (isHeading) {
        return (
          <h3 
            key={index} 
            className="text-sm font-extrabold font-sans tracking-tight mt-6 mb-2 pb-1 border-b border-slate-100 flex items-center justify-between"
            style={{ color: "#f15a24" }}
          >
            <span>{text}</span>
            <span className="h-[1px] flex-1 bg-slate-100 ml-4"></span>
          </h3>
        );
      }

      return (
        <div key={index} className="space-y-4">
          <p className="text-[11px] text-slate-700 leading-relaxed text-justify mb-3">
            {index === 0 ? (
              <>
                <span className="float-left text-3xl font-black mr-2 leading-none mt-1 font-sans" style={{ color: "#00a859" }}>
                  {text.charAt(0)}
                </span>
                {text.slice(1)}
              </>
            ) : text}
          </p>

          {/* Insert pull quote after the first body paragraph */}
          {index === 0 && (
            <div className="border-l-4 pl-3 py-1 my-3 bg-orange-500/5 rounded-r-lg font-semibold italic text-slate-800 font-sans text-[10px] leading-normal" style={{ borderLeftColor: "#f15a24" }}>
              &quot;Optimizing decentralized system components and adapting to new post-consensus models is of primary operational importance.&quot;
            </div>
          )}

          {/* Embed first user image after paragraph index 1 */}
          {index === 1 && uploadedImages.length > 0 && (
            <div className="my-3 space-y-1 break-inside-avoid">
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 p-1 flex items-center justify-center">
                <img src={uploadedImages[0]} alt="Uploaded Asset 1" className="w-full h-auto object-cover max-h-52 rounded" />
              </div>
              <p className="text-[8px] text-slate-400 font-bold text-center font-mono uppercase tracking-wider">
                FIGURE 1 - PRIMARY REFERENCED SYSTEM SCHEMA
              </p>
            </div>
          )}

          {/* Embed second user image after paragraph index 3 */}
          {index === 3 && uploadedImages.length > 1 && (
            <div className="my-3 space-y-1 break-inside-avoid">
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 p-1 flex items-center justify-center">
                <img src={uploadedImages[1]} alt="Uploaded Asset 2" className="w-full h-auto object-cover max-h-52 rounded" />
              </div>
              <p className="text-[8px] text-slate-400 font-bold text-center font-mono uppercase tracking-wider">
                FIGURE 2 - SECONDARY DATA REPRESENTATION
              </p>
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-none mx-0 px-0 py-2 relative">
      
      {/* Top action toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4 no-print">
        {/* Template format selector */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-2">Journal Layout:</span>
          {[
            { id: "magazine", label: "Creative Magazine" },
            { id: "ieee", label: "IEEE Standard" },
            { id: "elsevier", label: "Elsevier Template" },
            { id: "report", label: "College Report" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTemplate(t.id)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                template === t.id
                  ? "border-transparent text-white shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
              style={{ backgroundColor: template === t.id ? "#f15a24" : undefined }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Action presets */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowSlides(true)}
            className="text-xs bg-white hover:bg-slate-50 text-slate-800 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer border border-slate-200"
          >
            <Presentation className="w-4 h-4" style={{ color: "#f39200" }} />
            <span>AI Slides Deck</span>
          </button>
          <button 
            onClick={() => setShowInfographic(true)}
            className="text-xs text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            style={{ backgroundColor: "#00a859" }}
          >
            <Compass className="w-4 h-4 text-emerald-100" />
            <span>Infographic Chart</span>
          </button>
        </div>
      </div>

      {/* Main split dashboard view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Layout Preview Booklet (Stacked Portrait Pages) */}
        <div className="lg:col-span-8 flex flex-col gap-6 items-center">
          
          {/* Interactive flipbook viewer (visible on screen, hidden in print) */}
          {layout && (
            <div className="w-full no-print">
              <FlipbookViewer
                layout={layout}
                images={uploadedImages}
                isGenerating={isGeneratingLayout}
                brandTitle={coverData?.title ?? layout.articleTitle}
              />
            </div>
          )}

          {/* Printable stacked pages (hidden from screen when flipbook is shown, but used for print/PDF) */}
          <div
            id="printable-magazine-area"
            className={`w-full flex flex-col gap-8 items-center ${layout ? "hidden print:flex" : ""}`}
          >
            {layout && (
              <LayoutRenderer
                layout={layout}
                images={uploadedImages}
                isGenerating={isGeneratingLayout}
              />
            )}

            {/* Legacy heuristic booklet — shown only when no AI layout yet. */}
            {!layout && coverData && (
              <div 
                className="print-page w-[210mm] max-w-full aspect-[1/1.414] rounded-2xl flex flex-col justify-between p-12 relative overflow-hidden border border-slate-200 text-white shadow-md bg-slate-950"
              >
                {/* Blended / Blurred background */}
                <div 
                  className={`absolute inset-0 z-0 ${coverData.customImage ? "" : "bg-gradient-to-br " + (coverData.bgGrad || "from-orange-600/40 via-slate-900 to-pink-900/60")}`}
                  style={{
                    ...getBgStyle(),
                    filter: `blur(${coverData.blurIntensity || 8}px)`,
                    transform: "scale(1.08)"
                  }}
                />
                
                {/* Vignette Overlay */}
                <div 
                  className="absolute inset-0 bg-slate-950 z-0 pointer-events-none" 
                  style={{ opacity: (coverData.overlayOpacity || 40) / 100 }}
                />

                {/* Fine Grid overlay */}
                <div className="absolute inset-0 grid-bg opacity-15 z-0" />

                {/* Cover Header */}
                <div className="relative z-10 flex justify-between items-center text-[10px] uppercase tracking-widest font-mono font-bold text-white/70">
                  <span>SNS Editorial Series</span>
                  <span>{coverData.institution || "GLOBAL BLOCKCHAIN RESEARCH"}</span>
                </div>

                {/* Title Box */}
                <div 
                  className="relative z-10 w-full"
                  style={{ 
                    marginTop: `${(coverData.titleYPos || 45) - 20}%`,
                    textAlign: (coverData.align || "left") as React.CSSProperties["textAlign"],
                  }}
                >
                  <div className={getCardStyle()}>
                    {coverData.bgEnhance && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider mb-3 inline-block" style={{ backgroundColor: "rgba(241, 90, 36, 0.2)", border: "1px solid rgba(241, 90, 36, 0.4)", color: "#f39200" }}>
                        HYPEROS STICK LAYER
                      </span>
                    )}
                    
                    <h2 
                      className={`leading-tight uppercase tracking-tight ${getTypographyClass()}`}
                      style={{ 
                        fontSize: `${(coverData.titleFontSize || 28) + 4}px`,
                        color: coverData.customTextColor || "#ffffff" 
                      }}
                    >
                      {coverData.title}
                    </h2>
                    
                    <p className="text-xs text-white/80 mt-3 line-clamp-3 leading-relaxed">
                      {coverData.subtitle}
                    </p>
                    
                    <div className="border-t border-white/10 pt-3 mt-4 flex items-center justify-between text-[9px] text-white/60 font-mono uppercase">
                      <span>Author: {coverData.author || "SNS Research Team"}</span>
                      <span className="bg-white/10 px-2 py-0.5 rounded text-[8px]">
                        SNS PUBLICATIONS
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cover Footer */}
                <div className="relative z-10 flex justify-between items-center text-[9px] text-white/50 font-mono uppercase border-t border-white/10 pt-3">
                  <span>Volume 24 / Issue 06</span>
                  <span>Published June 2026</span>
                </div>
              </div>
            )}

            {/* PAGE 2: PORTRAIT CONTENT PAGE (Dynamic text column layout) */}
            {!layout && (
            <div className="print-page w-[210mm] max-w-full aspect-[1/1.414] bg-white rounded-2xl border border-slate-200 p-12 text-slate-800 shadow-md flex flex-col justify-between font-serif">
              {/* Header bar */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-slate-400 font-sans text-[9px] uppercase tracking-wider">
                <span className="font-bold" style={{ color: "#f15a24" }}>SNS AI ARTICLE DASHBOARD</span>
                <span>LAYOUT: {template.toUpperCase()}</span>
                <span>SECTION: EDITORIAL</span>
              </div>

              {/* Title Header */}
              <div className="py-4">
                <h2 className="text-xl font-black font-sans leading-tight text-slate-900 uppercase">
                  {coverData?.title || articleTitle || "Post-Quantum Consensus Frameworks"}
                </h2>
                <p className="text-[10px] font-sans font-semibold text-slate-400 mt-1">
                  By {coverData?.author || "SNS AI Team"} • Research Consortium Network
                </p>
              </div>

              {/* Dynamic Columns layout */}
              <div className="flex-1 overflow-hidden my-4">
                {template === "magazine" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full overflow-y-auto pr-1">
                    {renderMagazineContent()}
                  </div>
                ) : (
                  <div className="space-y-4 h-full overflow-y-auto text-[11px] leading-relaxed text-justify font-sans">
                    {paragraphs.map((p, index) => {
                      const isHeading = p.startsWith('#') || (p.length < 50 && p.toUpperCase() === p && !p.endsWith('.'));
                      let text = p;
                      if (p.startsWith('#')) text = p.replace(/^#+\s*/, '');
                      if (isHeading) {
                        return (
                          <h3 key={index} className="text-xs font-bold uppercase border-b border-slate-200 pb-1 mt-4" style={{ color: "#f15a24" }}>
                            {text}
                          </h3>
                        );
                      }
                      return <p key={index} className="indent-4">{text}</p>;
                    })}
                  </div>
                )}
              </div>

              {/* Footer bar */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[9px] text-slate-400 font-sans font-semibold">
                <span>© 2026 SNS INSTITUTIONS</span>
                <span>PAGE 2</span>
              </div>
            </div>
            )}

            {/* PAGE 3: PORTRAIT REFERENCES & ANALYSIS PAGE */}
            {!layout && (
            <div className="print-page w-[210mm] max-w-full aspect-[1/1.414] bg-white rounded-2xl border border-slate-200 p-12 text-slate-800 shadow-md flex flex-col justify-between font-sans">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-slate-400 text-[9px] uppercase tracking-wider font-semibold">
                <span>SNS ACADEMIC NETWORK</span>
                <span>METADATA & CITATIONS</span>
              </div>

              {/* Body */}
              <div className="flex-1 flex flex-col gap-6 py-6">
                
                {/* Diagnostic metrics table */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: "#f15a24" }}>
                    Publication Index Matrix
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="border border-slate-200 p-3 rounded-xl bg-slate-50/50">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Word Count</span>
                      <span className="text-sm font-black text-slate-800 block mt-0.5">{wordCount} Words</span>
                    </div>
                    <div className="border border-slate-200 p-3 rounded-xl bg-slate-50/50">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Page Count</span>
                      <span className="text-sm font-black text-slate-800 block mt-0.5">{pageCount} Pages</span>
                    </div>
                    <div className="border border-slate-200 p-3 rounded-xl bg-slate-50/50">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Grammar Score</span>
                      <span className="text-sm font-black text-emerald-600 block mt-0.5">
                        {insights ? `${insights.grammarScore}%` : "—"}
                      </span>
                    </div>
                    <div className="border border-slate-200 p-3 rounded-xl bg-slate-50/50">
                      <span className="text-[9px] text-slate-400 uppercase font-bold block">Asset Images</span>
                      <span className="text-sm font-black text-slate-800 block mt-0.5">{imageCount} Embedded</span>
                    </div>
                  </div>
                </div>

                {/* Bibliographies & citations */}
                <div className="space-y-2 text-xs">
                  <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: "#f15a24" }}>
                    Citations bibliography
                  </h4>
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl font-mono text-[10px] whitespace-pre-line text-slate-600 leading-normal">
                    {getCitations()}
                  </div>
                </div>

                {/* Detected references from the article */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: "#f15a24" }}>
                    Detected references
                  </h4>
                  <div className="flex flex-col gap-2">
                    {(insights?.citations ?? []).length === 0 ? (
                      <div className="text-[10px] text-slate-400 italic">
                        No references detected in the article body.
                      </div>
                    ) : (
                      (insights?.citations ?? []).slice(0, 6).map((c, idx) => (
                        <div
                          key={idx}
                          className="p-3 border border-slate-200/60 rounded-xl bg-slate-50/50 text-[10px] font-mono text-slate-700 line-clamp-2"
                        >
                          {c}
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[9px] text-slate-400 font-semibold">
                <span>REPORT: SNS-AI-2026</span>
                <span>PAGE 3</span>
              </div>
            </div>
            )}

          </div>
        </div>

        {/* Right Side: Document Stats & Tools (Dashboard view) */}
        <div className="lg:col-span-4 flex flex-col gap-6 no-print">
          
          {/* Document Statistics */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col gap-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Award className="w-4.5 h-4.5" style={{ color: "#f15a24" }} />
              <span>Publication Index</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Pages</span>
                <span className="text-base font-bold text-slate-800 block mt-1">{pageCount} Pages</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Word Count</span>
                <span className="text-base font-bold text-slate-800 block mt-1">{wordCount} words</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Grammar score</span>
                <span className="text-base font-bold text-emerald-500 block mt-1">
                  {insights ? `${insights.grammarScore}%` : "—"}
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">SEO Quality</span>
                <span className="text-base font-bold block mt-1" style={{ color: "#f15a24" }}>
                  {insights ? `${insights.seoScore}/100` : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Smart Citation Generator */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col gap-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Book className="w-4.5 h-4.5" style={{ color: "#f15a24" }} />
              <span>Smart Citation Generator</span>
            </h3>

            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
              {["ieee", "apa", "mla", "chicago"].map((format) => (
                <button
                  key={format}
                  onClick={() => setCitationFormat(format)}
                  className={`flex-1 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                    citationFormat === format
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {format}
                </button>
              ))}
            </div>

            <textarea
              readOnly
              value={getCitations()}
              className="w-full text-[10px] bg-slate-50 border border-slate-200 rounded-xl p-3 h-24 font-mono select-all outline-none"
            />
          </div>

          {/* Article citations panel */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col gap-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-4.5 h-4.5" style={{ color: "#00a859" }} />
              <span>Article citations ({insights?.citations.length ?? 0})</span>
            </h3>
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
              {(insights?.citations ?? []).length === 0 ? (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[10px] text-slate-400 italic">
                  Add numbered references, DOI links, or bibliography entries to the article to populate this list.
                </div>
              ) : (
                (insights?.citations ?? []).map((c, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[10px] font-mono text-slate-700"
                  >
                    {c}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Download & Export CTA Panel - Uses brand colors */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col gap-3 shadow-sm">
            <button 
              onClick={handleDownloadPdf}
              className="w-full hover:scale-[1.01] active:scale-[0.99] text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              style={{ backgroundColor: "#f15a24" }}
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Publication</span>
            </button>
            
            <button 
              onClick={handleDownloadDocx}
              className="w-full bg-slate-50 hover:bg-slate-100 hover:scale-[1.01] active:scale-[0.99] text-slate-700 border border-slate-200 font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4" style={{ color: "#00a859" }} />
              <span>Download Word DOCX</span>
            </button>

            <button 
              onClick={handleDownloadPpt}
              className="w-full bg-slate-50 hover:bg-slate-100 hover:scale-[1.01] active:scale-[0.99] text-slate-700 border border-slate-200 font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Presentation className="w-4 h-4" style={{ color: "#f39200" }} />
              <span>Download PPT Deck</span>
            </button>

            <div className="grid grid-cols-2 gap-2 mt-1">
              <button 
                onClick={handleCopyLink}
                className="w-full py-2.5 rounded-xl border border-slate-200 text-[11px] font-bold text-slate-500 hover:bg-slate-50 transition-all flex items-center justify-center gap-1"
              >
                {copiedLink ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500 animate-ping" /> : <Link className="w-3.5 h-3.5" />}
                <span>{copiedLink ? "Copied!" : "Copy Share Link"}</span>
              </button>
              
              <button 
                onClick={onReset}
                className="w-full py-2.5 rounded-xl border border-dashed text-[11px] font-bold transition-all flex items-center justify-center gap-1 hover:bg-orange-50/50"
                style={{ color: "#f15a24", borderColor: "#f15a24" }}
              >
                <span>Write New Article</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* AI SLIDE DECK GENERATOR PRESENTATION MODAL */}
      {showSlides && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-6">
          <div className="max-w-3xl w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-2xl relative flex flex-col justify-between min-h-[400px]">
            {/* Design header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 text-slate-400">
              <div className="flex items-center gap-2">
                <Presentation className="w-5 h-5 animate-pulse" style={{ color: "#f39200" }} />
                <span className="text-xs uppercase font-bold tracking-wider font-sans text-slate-800">AI Presentation Slide Deck</span>
              </div>
              <button 
                onClick={() => setShowSlides(false)} 
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Slide Content Card */}
            <div className="my-8 flex flex-col justify-center text-center px-6 transition-all duration-300">
              <span className="text-[10px] px-3 py-1 rounded-full font-bold uppercase max-w-max mx-auto mb-4" style={{ backgroundColor: "#ffedd5", border: "1px solid #fed7aa", color: "#f15a24" }}>
                Slide {slideIndex + 1} of {slides.length}
              </span>
              
              <h3 className="text-2xl font-black text-slate-900 leading-tight">
                {slides[slideIndex].title}
              </h3>
              
              <p className="text-xs font-bold uppercase tracking-wider mt-2.5" style={{ color: "#f39200" }}>
                {slides[slideIndex].subtitle}
              </p>
              
              <p className="text-sm text-slate-600 mt-6 leading-relaxed max-w-lg mx-auto font-sans">
                {slides[slideIndex].body}
              </p>
            </div>

            {/* Slide Navigation footer */}
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <button
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex(prev => prev - 1)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-slate-100 transition-all rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <div className="flex gap-1.5">
                {slides.map((_, idx) => (
                  <div 
                    key={idx} 
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${slideIndex === idx ? "scale-110" : "bg-slate-200"}`} 
                    style={{ backgroundColor: slideIndex === idx ? "#f15a24" : undefined }}
                  />
                ))}
              </div>

              <button
                disabled={slideIndex === slides.length - 1}
                onClick={() => setSlideIndex(prev => prev + 1)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-slate-100 transition-all rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI INFOGRAPHIC GENERATOR MODAL */}
      {showInfographic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-6">
          <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-2xl relative flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 text-slate-400">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 animate-pulse animate-float" style={{ color: "#00a859" }} />
                <span className="text-xs uppercase font-bold tracking-wider font-sans text-slate-800 font-sans">AI Infographic Chart</span>
              </div>
              <button 
                onClick={() => setShowInfographic(false)} 
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Infographic block diagram */}
            <div className="my-8 flex flex-col items-center gap-4 text-slate-800">
              <h4 className="text-base font-bold text-center text-slate-900">Security Analysis Workflow</h4>
              <p className="text-[10px] text-slate-400 text-center max-w-sm">A flow infographic diagram compiled by AI based on extracted text algorithms.</p>
              
              <div className="flex flex-col items-center gap-2.5 mt-4 w-full max-w-md">
                <div className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-bold font-mono" style={{ color: "#f15a24" }}>1. SHOR ANALYSIS</span>
                  <span className="text-[10px] text-slate-500 font-semibold">Identifies discrete log vulnerabilities</span>
                </div>
                
                <div className="w-0.5 h-6 bg-slate-200" />
                
                <div className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-bold font-mono" style={{ color: "#f39200" }}>2. LATTICE MAPPING</span>
                  <span className="text-[10px] text-slate-500 font-semibold">Generates post-quantum cipher sets</span>
                </div>
                
                <div className="w-0.5 h-6 bg-slate-200" />
                
                <div className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center justify-between">
                  <span className="text-xs font-bold font-mono" style={{ color: "#00a859" }}>3. CONSENSUS SYNC</span>
                  <span className="text-[10px] text-slate-500 font-semibold">Deploys 40% reduced lattice keys</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 text-right">
              <button 
                onClick={() => setShowInfographic(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-5 py-2 rounded-xl transition-all cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
