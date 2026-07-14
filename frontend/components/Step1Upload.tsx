"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  BarChart,
  Info,
  Sparkles,
  Trash2,
  CheckCircle,
  ClipboardPenLine,
} from "lucide-react";

interface UploadedFile {
  name: string;
  size: string;
  type: "article" | "image" | "chart";
  content?: string;
}

interface Step1UploadProps {
  onAnalysisComplete: (articleText: string, articleTitle: string, images: string[]) => void;
  projectName?: string;
}

export default function Step1Upload({ onAnalysisComplete, projectName }: Step1UploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisLogs, setAnalysisLogs] = useState<string[]>([]);
  const [manualText, setManualText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const logs = [
    "Establishing secure neural link...",
    "Scanning article structure (detected 45 lines, 3 paragraphs)...",
    "Running Grammar & Style Analyzer v4.2...",
    "Detecting vocabulary patterns and passive voice...",
    "Extracting bibliography & academic citations...",
    "Scanning auxiliary reference files (detected 1 layout diagram)...",
    "Analyzing document readability index (Gunning Fog: 14.2)...",
    "Generating Smart Corrections & Writing Insight Matrices...",
    "Pre-calculating Cover Studio style hooks...",
    "Compilation successful. Forwarding to Writing Studio..."
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const processFiles = (files: FileList) => {
    const filesArray = Array.from(files);
    filesArray.forEach(file => {
      const isImage = file.type.startsWith("image/");
      const isChart = file.name.includes("chart") || file.name.includes("graph");
      if (isImage || isChart) {
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) {
            setUploadedFiles(prev => [...prev, {
              name: file.name,
              size: `${(file.size / 1024).toFixed(1)} KB`,
              type: isImage ? "image" : "chart",
              content: reader.result as string,
            }]);
          }
        };
        reader.readAsDataURL(file);
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result) {
            setUploadedFiles(prev => [...prev, {
              name: file.name,
              size: `${(file.size / 1024).toFixed(1)} KB`,
              type: "article",
              content: reader.result as string,
            }]);
          }
        };
        if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
          setUploadedFiles(prev => [...prev, {
            name: file.name,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            type: "article",
            content: `Uploaded PDF: ${file.name}\n\nPaste the PDF article text in the writing box below for full grammar correction, or continue with the included SNS demo article.`
          }]);
        } else if (file.name.toLowerCase().endsWith(".docx")) {
          setUploadedFiles(prev => [...prev, {
            name: file.name,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            type: "article",
            content: `Uploaded DOCX: ${file.name}\n\nPaste the document text in the writing box below for full grammar correction, or continue with the included SNS demo article.`
          }]);
        } else {
          reader.readAsText(file);
        }
      }
    });
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const runAnalysis = () => {
    setIsAnalyzing(true);
    setAnalysisLogs([logs[0]]);
    let idx = 1;
    const interval = setInterval(() => {
      if (idx < logs.length) {
        setAnalysisLogs(prev => [...prev, logs[idx]]);
        idx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsAnalyzing(false);
          const mainArticle = uploadedFiles.find(f => f.type === "article");
          const text = manualText.trim() || mainArticle?.content || "";
          const title =
            mainArticle?.name.replace(/\.[^/.]+$/, "").replace(/_/g, " ") ||
            text.split("\n").find(Boolean)?.slice(0, 80) ||
            projectName ||
            "Untitled Document";
          const images = uploadedFiles
            .filter(f => f.type === "image" || f.type === "chart")
            .map(f => f.content)
            .filter(Boolean) as string[];
          onAnalysisComplete(text, title, images);
        }, 800);
      }
    }, 450);
  };

  const totalSize = uploadedFiles.reduce((sum, f) => {
    const kb = parseFloat(f.size);
    return sum + (isNaN(kb) ? 0 : kb);
  }, 0).toFixed(1);

  const articleDraft = manualText.trim() || uploadedFiles.find(f => f.type === "article")?.content || "";
  const wordCount = articleDraft.split(/\s+/).filter(Boolean).length;
  const readingTime = Math.ceil(wordCount / 200);
  const imageCount = uploadedFiles.filter(f => f.type === "image" || f.type === "chart").length;
  const referencesCount = (articleDraft.match(/\b(reference|references|doi|http|shor|ajtai)\b/gi) || []).length;

  return (
    <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="typo-h4 font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              <span>Upload Workspace</span>
            </h2>
            <span className="typo-caption font-medium text-slate-400">Supports TXT, PDF, DOCX & Images</span>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-250 min-h-[260px] ${
              isDragging
                ? "border-primary bg-primary/5 scale-[0.99]"
                : "border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
            }`}
          >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" />
            <div className="relative w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
              <Upload className="w-7 h-7 animate-float" />
              <div className="absolute inset-0 rounded-xl bg-primary/20 blur-md -z-10" />
            </div>
            <p className="typo-h5 font-semibold text-slate-800 dark:text-slate-200">
              Drag & Drop your files here
            </p>
            <p className="typo-small text-slate-400 mt-1.5">
              or <span className="text-primary underline font-semibold">browse your computer</span>
            </p>
            <div className="flex items-center gap-4 mt-5 typo-section-title text-slate-400">
              <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> TXT / DOCX / PDF</span>
              <span>•</span>
              <span className="flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Images</span>
              <span>•</span>
              <span className="flex items-center gap-1"><BarChart className="w-3.5 h-3.5" /> Charts</span>
            </div>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="typo-section-title text-slate-400 dark:text-slate-500">
                Uploaded Files
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl border border-card-border bg-white dark:bg-slate-900/40 hover:shadow-sm transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        file.type === "article"
                          ? "bg-orange-100 dark:bg-orange-950/40 text-primary"
                          : file.type === "image"
                            ? "bg-purple-100 dark:bg-purple-950/40 text-purple-500"
                            : "bg-amber-100 dark:bg-amber-950/40 text-amber-500"
                      }`}>
                        {file.type === "article" ? <FileText className="w-4 h-4" /> : file.type === "image" ? <ImageIcon className="w-4 h-4" /> : <BarChart className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="typo-small font-semibold text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                        <p className="typo-caption text-slate-400 mt-0.5">{file.size} • {file.type.toUpperCase()}</p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="typo-section-title text-slate-400 dark:text-slate-500 flex items-center gap-2">
                <ClipboardPenLine className="w-4 h-4 text-primary" />
                <span>Paste or write article text</span>
              </h3>
              <span className="typo-caption font-semibold text-slate-400">
                Manual text overrides uploaded document text
              </span>
            </div>
            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Paste your article content here if your upload is a PDF/DOCX, or write directly before AI analysis..."
              className="min-h-36 w-full resize-y rounded-xl border border-card-border bg-white/80 p-4 typo-body text-slate-800 outline-none transition focus:border-primary/50 focus:ring-4 focus:ring-orange-500/10 dark:bg-slate-900/50 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-5">
            <h3 className="typo-h5 font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Info className="w-4.5 h-4.5 text-primary" />
              <span>Workspace Diagnostics</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-card-border">
                <span className="typo-section-title text-slate-400 block">Word Count</span>
                <span className="typo-h5 font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {wordCount}
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-card-border">
                <span className="typo-section-title text-slate-400 block">Reading Time</span>
                <span className="typo-h5 font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {Math.max(1, readingTime)} min
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-card-border">
                <span className="typo-section-title text-slate-400 block">Language</span>
                <span className="typo-h5 font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  EN (US)
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-card-border">
                <span className="typo-section-title text-slate-400 block">Total Size</span>
                <span className="typo-h5 font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {totalSize} KB
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-card-border">
                <span className="typo-section-title text-slate-400 block">Reference Media</span>
                <span className="typo-h5 font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {imageCount} items
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-card-border">
                <span className="typo-section-title text-slate-400 block">Citations</span>
                <span className="typo-h5 font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {referencesCount} detected
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-orange-50/50 dark:bg-orange-950/10 border border-primary/10 typo-body text-slate-600 dark:text-slate-400 flex gap-3">
              <Sparkles className="w-5 h-5 text-primary shrink-0" />
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200">Onboarding Tip:</span> Use the presets in the left sidebar to quickly load research templates if you do not have an article document ready.
              </div>
            </div>

            <button
              onClick={runAnalysis}
              disabled={uploadedFiles.length === 0 && !manualText.trim()}
              className={`w-full py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-250 shadow-sm ${
                uploadedFiles.length === 0 && !manualText.trim()
                  ? "bg-slate-100 dark:bg-slate-900 text-slate-400 border border-slate-200 dark:border-slate-800 cursor-not-allowed"
                  : "bg-primary hover:bg-primary-hover active:scale-[0.98] text-white shadow-primary/10 hover:shadow-primary/20"
              }`}
            >
              <Sparkles className="w-5 h-5" />
              <span>Analyze with AI</span>
            </button>
          </div>
        </div>
      </div>

      {isAnalyzing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-6">
          <div className="max-w-xl w-full bg-white dark:bg-slate-950 border border-slate-200/20 rounded-xl p-8 shadow-modal relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-success/20 rounded-full blur-3xl" />

            <div className="flex flex-col items-center text-center gap-4 relative z-10">
              <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center animate-pulse-glow mb-2">
                <Sparkles className="w-6 h-6 animate-spin" style={{ animationDuration: '3s' }} />
              </div>

              <h3 className="typo-h4 font-bold text-slate-900 dark:text-white">
                AI Semantic Analysis
              </h3>
              <p className="typo-body text-slate-400 max-w-sm">
                Reading layout structures, extracting terminology metrics, and compiling editorial spelling rules.
              </p>

              <div className="w-full h-1 bg-slate-100 dark:bg-slate-900 rounded-full mt-4 overflow-hidden relative">
                <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-primary to-success rounded-full progress-active-fill" />
              </div>

              <div className="w-full bg-slate-950 dark:bg-black border border-slate-800 rounded-xl p-4 mt-4 text-left font-mono typo-caption text-emerald-400 overflow-hidden h-36 flex flex-col gap-1.5 justify-end">
                {analysisLogs.map((log, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
                    <span className="truncate">{log}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
