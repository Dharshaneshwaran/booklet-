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
  ClipboardPenLine
} from "lucide-react";

interface UploadedFile {
  name: string;
  size: string;
  type: "article" | "image" | "chart";
  content?: string;
}

interface Step1UploadProps {
  onAnalysisComplete: (articleText: string, articleTitle: string, images: string[]) => void;
}

export default function Step1Upload({ onAnalysisComplete }: Step1UploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    {
      name: "quantum_computing_consensus.txt",
      size: "12 KB",
      type: "article",
      content: `Post-Quantum Consensus Frameworks

Abstract
This paper proposes a novel framework for assessing the impact of quantum computing paradigms on distributed consensus mechanisms. We explore how quantum supremacy could compromise current cryptography, and propose a lattice-based alternative that remains computationally hard for both classical and quantum adversaries. Experimental results demonstrate a 40% reduction in key size compared to traditional post-quantum schemes.

Introduction
Distributed ledgers and blockchain systems rely heavily on public-key cryptography to secure transactions and enforce state updates. Most widely deployed systems use elliptic curve cryptography (ECDSA) or RSA. However, Shor's algorithm running on a sufficiently large quantum computer can solve the discrete logarithm problem and prime factorization in polynomial time. This represents an existential threat to security infrastructure. 

Grammar Mistakes and Style Inefficiencies:
To resolve this, we needs to study post-quantum algorithms. Many experts believes that lattice-based cryptography are the most promising candidate. There is a lot of research on this, but it is not implemented very well in distributed nodes. The performance of this systems is usually slow. We should make it faster. Also, we will explain the math. In this paper, we show how decentralized networks can adapt. It is a very complicated topic, but we try to simplify it.

References:
1. Shor, P. W. (1994). Algorithms for quantum computation.
2. Ajtai, M. (1996). Generating hard instances of lattice problems.`
    },
    {
      name: "quantum_lattice_mesh.png",
      size: "4 KB",
      type: "image",
      content: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='%231e3a8a'/><stop offset='50%' stop-color='%230f172a'/><stop offset='100%' stop-color='%233b82f6'/></linearGradient></defs><rect width='800' height='500' fill='url(%23g)'/><circle cx='400' cy='250' r='120' fill='none' stroke='%23f97316' stroke-width='4' opacity='0.7'/><line x1='100' y1='100' x2='700' y2='400' stroke='%23475569' stroke-width='2' stroke-dasharray='5,5'/><line x1='100' y1='400' x2='700' y2='100' stroke='%23475569' stroke-width='2' stroke-dasharray='5,5'/><circle cx='400' cy='250' r='10' fill='%23f97316'/><circle cx='280' cy='150' r='8' fill='%2360a5fa'/><circle cx='520' cy='350' r='8' fill='%2360a5fa'/><text x='400' y='50' fill='%23ffffff' font-family='sans-serif' font-size='22' font-weight='bold' text-anchor='middle'>QUANTUM LATTICE SCHEMATIC</text></svg>"
    }
  ]);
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
    "Pre-calculating Xiaomi Cover Generator style hooks...",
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
              content: reader.result as string // Base64 DataURL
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
              content: reader.result as string // File text contents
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
    
    // Simulate log outputs sequentially
    let idx = 1;
    const interval = setInterval(() => {
      if (idx < logs.length) {
        setAnalysisLogs(prev => [...prev, logs[idx]]);
        idx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsAnalyzing(false);
          // Find article content
          const mainArticle = uploadedFiles.find(f => f.type === "article");
          const text = manualText.trim() || mainArticle?.content || "No text uploaded. Please paste or upload article text.";
          const title = mainArticle?.name.replace(/\.[^/.]+$/, "").replace(/_/g, " ") || text.split("\n").find(Boolean)?.slice(0, 80) || "Untitled Document";
          
          // Gather uploaded image contents (base64 DataURLs)
          const images = uploadedFiles
            .filter(f => f.type === "image" || f.type === "chart")
            .map(f => f.content)
            .filter(Boolean) as string[];

          onAnalysisComplete(text, title, images);
        }, 800);
      }
    }, 450);
  };

  // Metadata calculations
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
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto py-4">
      {/* Upload layout and sidebar details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main upload workspace */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              <span>Upload Workspace</span>
            </h2>
            <span className="text-xs text-slate-400 font-medium">Supports TXT, PDF, DOCX & Images</span>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
            className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[300px] ${
              isDragging 
                ? "border-primary bg-primary/5 shadow-inner scale-[0.99]" 
                : "border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              multiple 
              className="hidden" 
            />
            
            <div className="relative w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Upload className="w-8 h-8 animate-float" />
              <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-md -z-10" />
            </div>
            
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Drag & Drop your files here
            </p>
            <p className="text-xs text-slate-400 mt-1.5">
              or <span className="text-primary underline font-semibold">browse your computer</span>
            </p>
            
            <div className="flex items-center gap-4 mt-6 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> TXT / DOCX / PDF</span>
              <span>•</span>
              <span className="flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Images</span>
              <span>•</span>
              <span className="flex items-center gap-1"><BarChart className="w-3.5 h-3.5" /> Charts</span>
            </div>
          </div>

          {/* Floating uploaded files list */}
          {uploadedFiles.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
                Uploaded Files
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 rounded-2xl border border-card-border bg-white dark:bg-slate-900/40 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        file.type === "article" 
                          ? "bg-orange-100 dark:bg-orange-950/40 text-primary" 
                          : file.type === "image" 
                            ? "bg-purple-100 dark:bg-purple-950/40 text-purple-500"
                            : "bg-amber-100 dark:bg-amber-950/40 text-amber-500"
                      }`}>
                        {file.type === "article" ? <FileText className="w-4 h-4" /> : file.type === "image" ? <ImageIcon className="w-4 h-4" /> : <BarChart className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{file.size} • {file.type.toUpperCase()}</p>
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

          <div className="glass-panel rounded-3xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
                <ClipboardPenLine className="w-4 h-4 text-primary" />
                <span>Paste or write article text</span>
              </h3>
              <span className="text-[10px] font-semibold text-slate-400">
                Manual text overrides uploaded document text
              </span>
            </div>
            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Paste your article content here if your upload is a PDF/DOCX, or write directly before AI analysis..."
              className="min-h-40 w-full resize-y rounded-2xl border border-card-border bg-white/80 p-4 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-primary/50 focus:ring-4 focus:ring-orange-500/10 dark:bg-slate-900/50 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Sidebar details / Analytics display */}
        <div className="flex flex-col gap-6">
          <div className="glass-panel rounded-3xl p-6 flex flex-col gap-6">
            <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Info className="w-4.5 h-4.5 text-primary" />
              <span>Workspace Diagnostics</span>
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-card-border">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Word Count</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {wordCount}
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-card-border">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Reading Time</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {Math.max(1, readingTime)} min
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-card-border">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Language</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  EN (US)
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-card-border">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Total Size</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {totalSize} KB
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-card-border">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Reference Media</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {imageCount} items
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-card-border">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Citations</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-100 mt-1 block">
                  {referencesCount} detected
                </span>
              </div>
            </div>

            {/* AI Onboarding tip */}
            <div className="p-4 rounded-2xl bg-orange-50/50 dark:bg-orange-950/10 border border-primary/10 text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex gap-3" style={{ backgroundColor: "#fff7ed" }}>
              <Sparkles className="w-5 h-5 text-primary shrink-0" />
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200">Onboarding Tip:</span> Use the presets in the left sidebar to quickly load research templates if you do not have an article document ready.
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={runAnalysis}
              disabled={uploadedFiles.length === 0 && !manualText.trim()}
              className={`w-full py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-md ${
                uploadedFiles.length === 0 && !manualText.trim()
                  ? "bg-slate-100 dark:bg-slate-900 text-slate-400 border border-slate-200 dark:border-slate-800 cursor-not-allowed"
                  : "bg-primary hover:bg-primary-hover active:scale-[0.98] text-white shadow-primary/10 hover:shadow-primary/20"
              }`}
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>Analyze with AI</span>
            </button>
          </div>
        </div>
      </div>

      {/* AI Processing Screen Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-6">
          <div className="max-w-xl w-full bg-white dark:bg-slate-950 border border-slate-200/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            {/* Spinning decorative background */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-success/20 rounded-full blur-3xl" />

            <div className="flex flex-col items-center text-center gap-4 relative z-10">
              {/* Pulsing glow emblem */}
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center animate-pulse-glow mb-2">
                <Sparkles className="w-7 h-7 animate-spin" style={{ animationDuration: '3s' }} />
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                AI Semantic Analysis
              </h3>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Reading layout structures, extracting terminology metrics, and compiling editorial spelling rules.
              </p>

              {/* Progress visual bar */}
              <div className="w-full h-1 bg-slate-100 dark:bg-slate-900 rounded-full mt-4 overflow-hidden relative">
                <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-primary to-success rounded-full progress-active-fill" />
              </div>

              {/* Realtime typewriter log output console */}
              <div className="w-full bg-slate-950 dark:bg-black border border-slate-800 rounded-2xl p-4 mt-6 text-left font-mono text-[10px] text-emerald-400 overflow-hidden h-40 flex flex-col gap-1.5 justify-end">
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
