"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter, AlignLeft, AlignRight, Bold, FileText,
  Image as ImageIcon, Italic, List, ListOrdered, Palette, Plus, Redo2,
  Save, Search, Shapes, Sparkles, Table, Type, Underline, Undo2, ZoomIn, ZoomOut, Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type EditorMode = "document" | "pdf" | "image";
type RibbonTab = "Home" | "Insert" | "Layout" | "References" | "Review" | "View";

interface PageBlock {
  id: string;
  type: "image" | "table" | "shape" | "qr";
  label: string;
}

interface PageItem {
  id: number;
  title: string;
  content: string;
  hasHeader: boolean;
  hasFooter: boolean;
  hasPageNumber: boolean;
  blocks: PageBlock[];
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

interface Step5EditingProps {
  articleTitle: string;
  uploadedImages?: string[];
  coverData?: CoverData | null;
  onContinue: () => void;
}

const tabs: RibbonTab[] = ["Home", "Insert", "Layout", "References", "Review", "View"];

function buildCoverPage(coverData: CoverData, articleTitle: string, uploadedImages: string[]): PageItem {
  const coverImage = coverData.customImage || uploadedImages[0] || "";
  const coverHtml = `[COVER PAGE]
Title: ${coverData.title || articleTitle || "Untitled"}
Subtitle: ${coverData.subtitle || ""}
Author: ${coverData.author || ""}
Institution: ${coverData.institution || ""}
Style: ${coverData.style || "magazine"} | Color: ${coverData.color || "blue"} | Font: ${coverData.font || "elegant"}
${coverImage ? `Cover Image: embedded` : "No cover image"}`;

  return {
    id: 1,
    title: "Cover Page",
    content: coverHtml,
    hasHeader: false,
    hasFooter: false,
    hasPageNumber: false,
    blocks: coverImage
      ? [{ id: "cover-image-block", type: "image" as const, label: "Cover artwork" }]
      : [],
  };
}

export default function Step5Editing({ articleTitle, uploadedImages = [], coverData, onContinue }: Step5EditingProps) {
  const [mode, setMode] = useState<EditorMode>("document");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const hasInitialized = useRef(false);
  const [pages, setPages] = useState<PageItem[]>(() => {
    if (coverData) {
      hasInitialized.current = true;
      return [buildCoverPage(coverData, articleTitle, uploadedImages)];
    }
    return [
      { id: 1, title: "Page 1", content: "Start typing here to edit your document like Microsoft Word. This space is intentionally clean, focused, and ready for polished writing.", hasHeader: false, hasFooter: false, hasPageNumber: false, blocks: [] },
    ];
  });
  const [selectedPageId, setSelectedPageId] = useState(1);
  const [activeTab, setActiveTab] = useState<RibbonTab>("Home");
  const [zoom, setZoom] = useState(100);
  const [showRuler, setShowRuler] = useState(true);
  const [showGuides, setShowGuides] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [spellCheck, setSpellCheck] = useState(true);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (uploadedImages.length > 0) setMode("image");
  }, [uploadedImages]);

  useEffect(() => {
    if (coverData && hasInitialized.current) {
      setIsTransitioning(true);
      const timer = setTimeout(() => {
        setPages((prev) => {
          const cover = buildCoverPage(coverData, articleTitle, uploadedImages);
          const rest = prev.filter((p) => p.id !== 1);
          return [cover, ...rest];
        });
        setSelectedPageId(1);
        setIsTransitioning(false);
      }, 600);
      return () => clearTimeout(timer);
    }
    hasInitialized.current = true;
  }, [coverData, articleTitle, uploadedImages]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const selectedPage = useMemo(() => pages.find((page) => page.id === selectedPageId) ?? pages[0], [pages, selectedPageId]);

  const updatePage = (pageId: number, updates: Partial<PageItem>) => {
    setPages((prev) => prev.map((page) => (page.id === pageId ? { ...page, ...updates } : page)));
  };

  const addPage = () => {
    const nextId = Date.now();
    setPages((prev) => [...prev, { id: nextId, title: `Page ${prev.length + 1}`, content: "New page ready for editing.", hasHeader: false, hasFooter: false, hasPageNumber: false, blocks: [] }]);
    setSelectedPageId(nextId);
  };

  const addBlock = (type: PageBlock["type"]) => {
    if (!selectedPage) return;
    updatePage(selectedPage.id, {
      blocks: [...selectedPage.blocks, { id: `${Date.now()}-${type}`, type, label: type === "image" ? "Inserted image" : type === "table" ? "Inserted table" : type === "shape" ? "Inserted shape" : "Inserted QR code" }],
    });
  };

  return (
    <div className="w-full max-w-7xl mx-auto select-none">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 pb-2 dark:border-slate-800">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-3 py-1.5 typo-caption font-semibold transition ${activeTab === tab ? "text-primary" : "text-slate-600 hover:text-primary dark:text-slate-300"}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1">
        <div className="flex items-center gap-0.5 p-1">
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300" title="Undo"><Undo2 className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300" title="Redo"><Redo2 className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300" title="Save"><Save className="h-4 w-4" /></button>
          <button onClick={() => setAutoSave((prev) => !prev)} className={`rounded-lg px-2.5 py-1.5 typo-caption font-semibold ${autoSave ? "text-emerald-700 dark:text-emerald-300" : "text-slate-600 dark:text-slate-300"}`}>Auto Save</button>
        </div>

        <div className="flex items-center gap-0.5 p-1">
          <select className="rounded-lg bg-transparent px-2 py-1 typo-caption font-semibold text-slate-700 outline-none dark:text-slate-200"><option>Inter</option></select>
          <select className="rounded-lg bg-transparent px-2 py-1 typo-caption font-semibold text-slate-700 outline-none dark:text-slate-200"><option>11</option><option>12</option><option>14</option></select>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300" title="Bold"><Bold className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300" title="Italic"><Italic className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300" title="Underline"><Underline className="h-4 w-4" /></button>
        </div>

        <div className="flex items-center gap-0.5 p-1">
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><AlignLeft className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><AlignCenter className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><AlignRight className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><List className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><ListOrdered className="h-4 w-4" /></button>
        </div>

        <div className="flex items-center gap-0.5 p-1">
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><Type className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><Palette className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><Sparkles className="h-4 w-4" /></button>
          <button onClick={() => addBlock("image")} className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><ImageIcon className="h-4 w-4" /></button>
          <button onClick={() => addBlock("table")} className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><Table className="h-4 w-4" /></button>
          <button onClick={() => addBlock("shape")} className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><Shapes className="h-4 w-4" /></button>
        </div>

        <div className="ml-auto flex items-center gap-1 px-2 py-1">
          <button className="rounded-lg p-1.5 text-slate-600 hover:text-primary dark:text-slate-300"><Search className="h-4 w-4" /></button>
          <button onClick={() => setSpellCheck((prev) => !prev)} className={`rounded-lg px-2.5 py-1 typo-caption font-semibold ${spellCheck ? "text-orange-700 dark:text-orange-300" : "text-slate-600 dark:text-slate-300"}`}>Spell Check</button>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 typo-section-title text-slate-400">
            <FileText className="h-4 w-4 text-primary" />
            {articleTitle || "Untitled Document"}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <button onClick={() => setMode("document")} className={`rounded-lg px-2.5 py-1 typo-caption font-semibold ${mode === "document" ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}>Document</button>
            <button onClick={() => setMode("pdf")} className={`rounded-lg px-2.5 py-1 typo-caption font-semibold ${mode === "pdf" ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}>PDF</button>
            <button onClick={() => setMode("image")} className={`rounded-lg px-2.5 py-1 typo-caption font-semibold ${mode === "image" ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}>Image</button>
            <button onClick={() => setShowRuler((prev) => !prev)} className={`rounded-lg px-2.5 py-1 typo-caption font-semibold ${showRuler ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}>Ruler</button>
            <button onClick={() => setShowGuides((prev) => !prev)} className={`rounded-lg px-2.5 py-1 typo-caption font-semibold ${showGuides ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}>Guides</button>
            <button onClick={() => setZoom((prev) => Math.max(70, prev - 10))} className="rounded-lg p-1.5 text-slate-600"><ZoomOut className="h-3.5 w-3.5" /></button>
            <span className="min-w-12 text-center typo-caption font-semibold text-slate-600 dark:text-slate-300">{zoom}%</span>
            <button onClick={() => setZoom((prev) => Math.min(160, prev + 10))} className="rounded-lg p-1.5 text-slate-600"><ZoomIn className="h-3.5 w-3.5" /></button>
            <button onClick={onContinue} className="rounded-lg bg-emerald-600 px-3 py-1.5 typo-caption font-semibold text-white shadow-sm transition hover:bg-emerald-500">Continue</button>
          </div>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: "78vh" }}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="typo-section-title text-slate-400">Pages</span>
              {pages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => setSelectedPageId(page.id)}
                  className={`rounded-lg px-2.5 py-1 typo-caption font-semibold ${selectedPageId === page.id ? "text-primary" : "text-slate-600 dark:text-slate-300"}`}
                >
                  {page.title}
                </button>
              ))}
            </div>
            <button onClick={addPage} className="rounded-lg p-1.5 text-slate-600 transition hover:text-primary"><Plus className="h-4 w-4" /></button>
          </div>

          <AnimatePresence>
            {isTransitioning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm"
              >
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="typo-small font-semibold text-slate-500">Loading cover into editor...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mx-auto flex flex-col items-center gap-8 px-2 py-3" style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}>
            {pages.map((page, index) => {
              const isCoverPage = coverData && page.id === 1;
              return (
              <div key={page.id} className={`w-[816px] max-w-full border ${isCoverPage ? 'border-primary/20' : 'border-slate-300'} bg-white p-4 dark:border-slate-700 dark:bg-slate-950`}>
                <div className="mb-2 flex items-center justify-between">
                  <span className={`typo-section-title ${isCoverPage ? 'text-primary' : 'text-slate-400'}`}>
                    {isCoverPage && <ImageIcon className="inline-block h-3.5 w-3.5 mr-1" />}
                    {page.title}
                  </span>
                  <span className="typo-section-title text-slate-400">Page {index + 1}</span>
                </div>

                <div className="relative border border-slate-200 bg-white dark:border-slate-800">
                  {isCoverPage ? (
                    <div className="relative p-8" style={{ minHeight: "1056px" }}>
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-50/30 via-amber-50/20 to-white pointer-events-none" />
                      <div className="relative z-10 flex flex-col items-center justify-center h-full min-h-[960px]">
                        {coverData?.customImage ? (
                          <div className="relative w-full max-w-md aspect-[3/4] rounded-xl overflow-hidden shadow-lg border border-slate-200">
                            <img src={coverData.customImage} alt="Cover" className="absolute inset-0 w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                              <h1 className="typo-h2 font-bold leading-tight" style={{ color: coverData.customTextColor || '#ffffff' }}>{coverData.title || articleTitle}</h1>
                              {coverData.subtitle && <p className="typo-body-sm mt-2 text-white/80">{coverData.subtitle}</p>}
                              <div className="flex items-center justify-between mt-4 text-[11px] text-white/60 font-mono uppercase">
                                <span>{coverData.author}</span>
                                <span>{coverData.institution}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-4 text-center max-w-md">
                            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                              <ImageIcon className="h-8 w-8 text-primary/60" />
                            </div>
                            <h2 className="typo-h3 text-slate-800">{coverData?.title || articleTitle || "Magazine Cover"}</h2>
                            {coverData?.subtitle && <p className="typo-body-sm text-slate-500">{coverData.subtitle}</p>}
                            <div className="flex gap-4 text-[11px] text-slate-400 font-mono uppercase">
                              <span>{coverData?.author || "Author"}</span>
                              <span>{coverData?.institution || "Publication"}</span>
                            </div>
                            <div className="mt-4 px-4 py-2 rounded-full bg-primary/10 text-primary typo-caption font-bold uppercase tracking-wider">
                              Cover Page
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <React.Fragment>
                  {showRuler && (
                    <div className="flex h-6 items-center border-b border-slate-200 px-3 typo-caption text-slate-400 dark:border-slate-800">
                      Ruler
                    </div>
                  )}

                  <div className="relative p-8" style={{ minHeight: "1056px" }}>
                    {showGuides && <div className="pointer-events-none absolute inset-x-5 top-5 bottom-5 rounded-[10px] border border-dashed border-slate-200 dark:border-slate-800" />}
                    <div className="relative z-10">
                      {page.hasHeader && <div className="mb-4 border-b border-slate-200 pb-2 typo-section-title text-slate-400 dark:border-slate-800">Header</div>}

                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onInput={(event) => updatePage(page.id, { content: event.currentTarget.textContent ?? "" })}
                        className="min-h-[240px] typo-body-sm text-slate-700 outline-none dark:text-slate-300"
                      >
                        {page.content}
                      </div>

                      {page.blocks.map((block) => (
                          <div key={block.id} className="mt-4 typo-body text-slate-600 dark:text-slate-300">
                          {block.type === "image" && (
                            <div className="space-y-2">
          <div className="flex items-center gap-2 typo-section-title text-slate-400">
                                <ImageIcon className="h-4 w-4 text-primary" />
                                Inserted image
                              </div>
                              <div className="flex min-h-[180px] items-center justify-center border border-dashed border-slate-300 bg-white p-4 dark:border-slate-700 dark:bg-slate-950">
                                {uploadedImages[0] ? <img src={uploadedImages[0]} alt={block.label} className="max-h-[180px] rounded-lg object-contain" /> : <span className="text-center text-slate-500">Drop or replace an image here.</span>}
                              </div>
                            </div>
                          )}
                          {block.type === "table" && (
                            <div className="border border-slate-200 dark:border-slate-800">
                              <table className="min-w-full text-left text-sm text-slate-700 dark:text-slate-300">
                                <thead className="bg-slate-50 dark:bg-slate-900">
                                  <tr>
                                    <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">Item</th>
                                    <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">Value</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr>
                                    <td className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">Title</td>
                                    <td className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">{articleTitle}</td>
                                  </tr>
                                  <tr>
                                    <td className="px-3 py-2">Status</td>
                                    <td className="px-3 py-2">Ready for review</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          )}
                          {block.type === "shape" && (
                            <div className="flex min-h-[140px] items-center justify-center rounded-[16px] border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/80">
                              <div className="h-20 w-28 rounded-xl bg-primary/15" />
                            </div>
                          )}
                          {block.type === "qr" && (
                            <div className="flex min-h-[140px] items-center justify-center border border-slate-200 dark:border-slate-800">
                              <div className="flex h-24 w-24 items-center justify-center border border-slate-300 bg-white typo-section-title text-slate-500 dark:border-slate-700 dark:bg-slate-950">
                                QR Code
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      {page.hasFooter && <div className="mt-8 border-t border-slate-200 pt-2 typo-section-title text-slate-400 dark:border-slate-800">Footer</div>}
                      {page.hasPageNumber && <div className="mt-4 text-right typo-section-title text-slate-400">Page {index + 1}</div>}
                    </div>
                  </div>
                    </React.Fragment>
                </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
