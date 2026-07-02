"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowRight,
  Bold,
  Check,
  Clipboard,
  Copy,
  FileText,
  Image as ImageIcon,
  Italic,
  LayoutPanelLeft,
  List,
  ListOrdered,
  Palette,
  Plus,
  Redo2,
  Ruler,
  Save,
  Scissors,
  Search,
  Shapes,
  Sparkles,
  Square,
  Table,
  Type,
  Underline,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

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

interface Step5EditingProps {
  articleTitle: string;
  uploadedImages?: string[];
  onContinue: () => void;
}

const tabs: RibbonTab[] = ["Home", "Insert", "Layout", "References", "Review", "View"];

export default function Step5Editing({ articleTitle, uploadedImages = [], onContinue }: Step5EditingProps) {
  const [mode, setMode] = useState<EditorMode>("document");
  const [pages, setPages] = useState<PageItem[]>([
    {
      id: 1,
      title: "Page 1",
      content: "Start typing here to edit your document like Microsoft Word. This space is intentionally clean, focused, and ready for polished writing.",
      hasHeader: false,
      hasFooter: false,
      hasPageNumber: false,
      blocks: [],
    },
  ]);
  const [selectedPageId, setSelectedPageId] = useState(1);
  const [activeTab, setActiveTab] = useState<RibbonTab>("Home");
  const [zoom, setZoom] = useState(100);
  const [showRuler, setShowRuler] = useState(true);
  const [showGuides, setShowGuides] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [spellCheck, setSpellCheck] = useState(true);

  useEffect(() => {
    if (uploadedImages.length > 0) {
      setMode("image");
    }
  }, [uploadedImages]);

  const selectedPage = useMemo(() => pages.find((page) => page.id === selectedPageId) ?? pages[0], [pages, selectedPageId]);

  const updatePage = (pageId: number, updates: Partial<PageItem>) => {
    setPages((prev) => prev.map((page) => (page.id === pageId ? { ...page, ...updates } : page)));
  };

  const addPage = () => {
    const nextId = Date.now();
    const nextPage: PageItem = {
      id: nextId,
      title: `Page ${pages.length + 1}`,
      content: "New page ready for editing.",
      hasHeader: false,
      hasFooter: false,
      hasPageNumber: false,
      blocks: [],
    };
    setPages((prev) => [...prev, nextPage]);
    setSelectedPageId(nextId);
  };

  const addBlock = (type: PageBlock["type"]) => {
    if (!selectedPage) return;
    const block: PageBlock = {
      id: `${Date.now()}-${type}`,
      type,
      label: type === "image" ? "Inserted image" : type === "table" ? "Inserted table" : type === "shape" ? "Inserted shape" : "Inserted QR code",
    };
    updatePage(selectedPage.id, { blocks: [...selectedPage.blocks, block] });
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-2 select-none">
      <div className="p-0">
        <div className="border-0 bg-transparent p-0 shadow-none dark:border-0 dark:bg-transparent">
          <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 pb-2 dark:border-slate-800">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${activeTab === tab ? "bg-transparent text-primary" : "text-slate-600 hover:text-primary dark:text-slate-300"}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border-0 bg-transparent p-1">
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Undo"><Undo2 className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Redo"><Redo2 className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Save"><Save className="h-4 w-4" /></button>
              <button onClick={() => setAutoSave((prev) => !prev)} className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold ${autoSave ? "bg-transparent text-emerald-700 dark:text-emerald-300" : "text-slate-600 dark:text-slate-300"}`}>
                Auto Save
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-full border-0 bg-transparent p-1">
              <select className="rounded-full bg-transparent px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none dark:text-slate-200">
                <option>Inter</option>
              </select>
              <select className="rounded-full bg-transparent px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none dark:text-slate-200">
                <option>11</option>
                <option>12</option>
                <option>14</option>
              </select>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Bold"><Bold className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Italic"><Italic className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Underline"><Underline className="h-4 w-4" /></button>
            </div>

            <div className="flex items-center gap-1 rounded-full border-0 bg-transparent p-1">
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Align Left"><AlignLeft className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Center"><AlignCenter className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Align Right"><AlignRight className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Bullets"><List className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Numbering"><ListOrdered className="h-4 w-4" /></button>
            </div>

            <div className="flex items-center gap-1 rounded-full border-0 bg-transparent p-1">
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Line Spacing"><Type className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Text Color"><Palette className="h-4 w-4" /></button>
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Highlight"><Sparkles className="h-4 w-4" /></button>
              <button onClick={() => addBlock("image")} className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Insert Image"><ImageIcon className="h-4 w-4" /></button>
              <button onClick={() => addBlock("table")} className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Insert Table"><Table className="h-4 w-4" /></button>
              <button onClick={() => addBlock("shape")} className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Insert Shapes"><Shapes className="h-4 w-4" /></button>
              <button onClick={() => updatePage(selectedPageId, { hasPageNumber: !selectedPage?.hasPageNumber })} className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Page Number"><LayoutPanelLeft className="h-4 w-4" /></button>
              <button onClick={() => updatePage(selectedPageId, { hasHeader: !selectedPage?.hasHeader })} className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Header"><LayoutPanelLeft className="h-4 w-4" /></button>
              <button onClick={() => updatePage(selectedPageId, { hasFooter: !selectedPage?.hasFooter })} className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Footer"><FileText className="h-4 w-4" /></button>
            </div>

            <div className="ml-auto flex items-center gap-2 rounded-full border-0 bg-transparent px-2 py-1">
              <button className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Find"><Search className="h-4 w-4" /></button>
              <button onClick={() => addBlock("qr")} className="rounded-full p-2 text-slate-600 hover:bg-transparent hover:text-primary dark:text-slate-300" title="Insert QR"><Square className="h-4 w-4" /></button>
              <button onClick={() => setSpellCheck((prev) => !prev)} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${spellCheck ? "bg-transparent text-orange-700 dark:text-orange-300" : "text-slate-600 dark:text-slate-300"}`}>
                Spell Check
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 border-0 bg-transparent p-0 shadow-none backdrop-blur-0 dark:border-0 dark:bg-transparent">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-0 bg-transparent px-0 py-0 shadow-none dark:border-0 dark:bg-transparent">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-400">
            <FileText className="h-4 w-4 text-primary" />
            {articleTitle || "Untitled Document"}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <button onClick={() => setMode("document")} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${mode === "document" ? "bg-transparent text-primary" : "text-slate-600 dark:text-slate-300"}`}>Document</button>
            <button onClick={() => setMode("pdf")} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${mode === "pdf" ? "bg-transparent text-primary" : "text-slate-600 dark:text-slate-300"}`}>PDF</button>
            <button onClick={() => setMode("image")} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${mode === "image" ? "bg-transparent text-primary" : "text-slate-600 dark:text-slate-300"}`}>Image</button>
            <button onClick={() => setShowRuler((prev) => !prev)} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${showRuler ? "bg-transparent text-primary" : "text-slate-600 dark:text-slate-300"}`}>Ruler</button>
            <button onClick={() => setShowGuides((prev) => !prev)} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${showGuides ? "bg-transparent text-primary" : "text-slate-600 dark:text-slate-300"}`}>Guides</button>
            <button onClick={() => setZoom((prev) => Math.max(70, prev - 10))} className="rounded-full border-0 bg-transparent p-1.5 text-slate-600"><ZoomOut className="h-3.5 w-3.5" /></button>
            <span className="min-w-12 text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">{zoom}%</span>
            <button onClick={() => setZoom((prev) => Math.min(160, prev + 10))} className="rounded-full border-0 bg-transparent p-1.5 text-slate-600"><ZoomIn className="h-3.5 w-3.5" /></button>
            <button onClick={onContinue} className="rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-emerald-500">
              Continue
            </button>
          </div>
        </div>

        <div className="overflow-y-auto border-0 bg-transparent p-0 shadow-none dark:border-0 dark:bg-transparent" style={{ maxHeight: "78vh" }}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-400">Pages</span>
              {pages.map((page, index) => (
                <button
                  key={page.id}
                  onClick={() => setSelectedPageId(page.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${selectedPageId === page.id ? "bg-transparent text-primary" : "text-slate-600 dark:text-slate-300"}`}
                >
                  {page.title}
                </button>
              ))}
            </div>
            <button onClick={addPage} className="rounded-full border-0 bg-transparent p-2 text-slate-600 transition hover:text-primary">
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="mx-auto flex flex-col items-center gap-8 px-2 py-3" style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}>
            {pages.map((page, index) => (
              <div key={page.id} className="w-[816px] max-w-full rounded-none border border-slate-300 bg-white p-4 shadow-none dark:border-slate-700 dark:bg-slate-950">
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-400">
                  <span>{page.title}</span>
                  <span>Page {index + 1}</span>
                </div>

                <div className="relative overflow-hidden rounded-none border border-slate-200 bg-white dark:border-slate-800">
                  {showRuler && (
                    <div className="flex h-6 items-center border-b border-slate-200 bg-transparent px-3 text-[10px] text-slate-400 dark:border-slate-800 dark:bg-transparent">
                      <Ruler className="mr-2 h-3.5 w-3.5" />
                      <span>Ruler</span>
                    </div>
                  )}

                  <div className="relative p-8" style={{ minHeight: "1056px" }}>
                    {showGuides && <div className="pointer-events-none absolute inset-x-5 top-5 bottom-5 rounded-[10px] border border-dashed border-slate-200 dark:border-slate-800" />}
                    <div className="relative z-10">
                      {page.hasHeader && (
                        <div className="mb-4 border-b border-slate-200 pb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-400 dark:border-slate-800">
                          Header
                        </div>
                      )}

                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onInput={(event) => updatePage(page.id, { content: event.currentTarget.textContent ?? "" })}
                        className="min-h-[240px] text-[13px] leading-7 text-slate-700 outline-none dark:text-slate-300"
                      >
                        {page.content}
                      </div>

                      {page.blocks.map((block) => (
                        <div key={block.id} className="mt-4 rounded-none border-0 bg-transparent p-0 text-sm text-slate-600 shadow-none dark:border-0 dark:bg-transparent dark:text-slate-300">
                          {block.type === "image" && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-400">
                                <ImageIcon className="h-4 w-4 text-primary" />
                                Inserted image
                              </div>
                              <div className="flex min-h-[180px] items-center justify-center rounded-none border border-dashed border-slate-300 bg-white p-4 dark:border-slate-700 dark:bg-slate-950">
                                {uploadedImages[0] ? <img src={uploadedImages[0]} alt={block.label} className="max-h-[180px] rounded-[10px] object-contain" /> : <span className="text-center text-slate-500">Drop or replace an image here.</span>}
                              </div>
                            </div>
                          )}
                          {block.type === "table" && (
                            <div className="overflow-hidden rounded-none border border-slate-200 dark:border-slate-800">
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
                              <div className="h-20 w-28 rounded-[18px] bg-primary/15" />
                            </div>
                          )}
                          {block.type === "qr" && (
                            <div className="flex min-h-[140px] items-center justify-center rounded-none border border-slate-200 bg-transparent dark:border-slate-800 dark:bg-transparent">
                              <div className="flex h-24 w-24 items-center justify-center rounded-none border border-slate-300 bg-white text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-500 dark:border-slate-700 dark:bg-slate-950">
                                QR Code
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      {mode === "image" && (
                        <div className="mt-4 rounded-none border-0 bg-transparent p-0 text-center text-sm text-slate-600 shadow-none dark:border-0 dark:bg-transparent dark:text-slate-300">
                          <ImageIcon className="mx-auto mb-2 h-6 w-6 text-primary" />
                          Image mode keeps the workspace clean while centered imagery remains editable.
                        </div>
                      )}

                      {page.hasFooter && (
                        <div className="mt-8 border-t border-slate-200 pt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-400 dark:border-slate-800">
                          Footer
                        </div>
                      )}
                      {page.hasPageNumber && (
                        <div className="mt-4 text-right text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-400">
                          Page {index + 1}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
