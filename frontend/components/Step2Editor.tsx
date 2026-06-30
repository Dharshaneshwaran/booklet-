"use client";

import React, { useMemo, useState } from "react";
import { 
  Check, 
  X, 
  RotateCcw, 
  RotateCw, 
  Sparkles, 
  ChevronRight,
  BookOpen
} from "lucide-react";

interface Suggestion {
  id: number;
  line: number;
  original: string;
  suggested: string;
  type: "grammar" | "style" | "vocabulary" | "flow";
  reason: string;
  explanation: string;
}

interface Step2EditorProps {
  initialText: string;
  onCorrectionsFinished: (correctedText: string) => void;
}

const correctionRules: Omit<Suggestion, "id" | "line">[] = [
  {
    original: "we needs",
    suggested: "we need",
    type: "grammar",
    reason: "Subject-Verb Agreement",
    explanation: "The plural subject 'we' requires the base verb 'need'."
  },
  {
    original: "needs to study",
    suggested: "need to study",
    type: "grammar",
    reason: "Subject-Verb Agreement",
    explanation: "Use the base verb form after a plural subject."
  },
  {
    original: "experts believes",
    suggested: "experts believe",
    type: "grammar",
    reason: "Plural Agreement",
    explanation: "Plural subject 'experts' matches with plural verb form 'believe'."
  },
  {
    original: "students is",
    suggested: "students are",
    type: "grammar",
    reason: "Plural Agreement",
    explanation: "Plural nouns usually take 'are' instead of 'is'."
  },
  {
    original: "cryptography are",
    suggested: "cryptography is",
    type: "grammar",
    reason: "Singular Noun",
    explanation: "'Cryptography' is singular; use 'is' instead of 'are'."
  },
  {
    original: "this systems",
    suggested: "these systems",
    type: "grammar",
    reason: "Demonstrative Agreement",
    explanation: "'Systems' is plural, so it requires the plural determiner 'these'."
  },
  {
    original: "this methods",
    suggested: "these methods",
    type: "grammar",
    reason: "Demonstrative Agreement",
    explanation: "Use 'these' before plural nouns."
  },
  {
    original: "a lot of research",
    suggested: "substantial research",
    type: "vocabulary",
    reason: "Academic Vocabulary",
    explanation: "'Substantial research' sounds more formal and publication-ready."
  },
  {
    original: "very complicated",
    suggested: "highly complex",
    type: "style",
    reason: "Formal Phrasing",
    explanation: "Academic writing benefits from precise, formal wording."
  },
  {
    original: "make it faster",
    suggested: "improve its performance",
    type: "style",
    reason: "Professional Tone",
    explanation: "The suggested phrase is clearer and more suitable for technical writing."
  },
  {
    original: "We should make it faster. Also, we will explain the math.",
    suggested: "Optimizing throughput is critical; we demonstrate the mathematical formulation below.",
    type: "flow",
    reason: "Sentence Integration",
    explanation: "Combining short sentences improves flow and scientific clarity."
  },
  {
    original: "It is a very complicated topic, but we try to simplify it.",
    suggested: "Although the paradigm is theoretically complex, we synthesize the foundations for accessibility.",
    type: "style",
    reason: "Scholarly Rewrite",
    explanation: "This revision replaces casual phrasing with a more professional academic sentence."
  }
];

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const findLineNumber = (text: string, search: string) => {
  const index = text.toLowerCase().indexOf(search.toLowerCase());
  if (index < 0) return 1;
  return text.slice(0, index).split("\n").length;
};

const buildSuggestions = (text: string): Suggestion[] => {
  const lowerText = text.toLowerCase();
  const matches = correctionRules
    .filter((rule) => lowerText.includes(rule.original.toLowerCase()))
    .map((rule, index) => ({
      ...rule,
      id: index + 1,
      line: findLineNumber(text, rule.original)
    }));

  if (matches.length > 0) return matches;

  const firstLongSentence = text
    .split(/(?<=[.!?])\s+/)
    .find((sentence) => sentence.trim().split(/\s+/).length > 24);

  if (!firstLongSentence) return [];

  return [
    {
      id: 1,
      line: findLineNumber(text, firstLongSentence),
      original: firstLongSentence.trim(),
      suggested: firstLongSentence.trim().replace(/,\s*and\s*/i, ". This also "),
      type: "flow",
      reason: "Long Sentence",
      explanation: "This sentence is long. Splitting it can improve readability for reviewers."
    }
  ];
};

const replaceFirstIgnoreCase = (text: string, original: string, suggested: string) => {
  const escaped = original.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(escaped, "i"), suggested);
};

export default function Step2Editor({ initialText, onCorrectionsFinished }: Step2EditorProps) {
  const [originalText, setOriginalText] = useState(initialText);
  const [history, setHistory] = useState<string[]>([initialText]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [suggestions, setSuggestions] = useState<Suggestion[]>(() => buildSuggestions(initialText));
  const [activeSuggestionId, setActiveSuggestionId] = useState<number | null>(() => buildSuggestions(initialText)[0]?.id ?? null);

  // Generate right corrected version HTML based on active suggestions
  const correctedText = useMemo(() => {
    let result = escapeHtml(originalText);
    
    // We replace the text matches with HTML styling to display in the corrected panel
    suggestions.forEach(s => {
      const escapedOriginal = escapeHtml(s.original);
      const escapedSuggested = escapeHtml(s.suggested);
      const escaped = escapedOriginal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'g');
      
      let badgeColor = "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20";
      if (s.type === "style") badgeColor = "bg-amber-500/10 text-amber-600 border border-amber-500/20";
      if (s.type === "vocabulary") badgeColor = "bg-primary/10 text-primary border border-primary/20";
      if (s.type === "flow") badgeColor = "bg-cyan-500/10 text-cyan-600 border border-cyan-500/20";
      
      const diffMarkup = `<span class="px-1 py-0.5 rounded ${badgeColor} cursor-pointer group relative" data-suggestion-id="${s.id}">
        <del class="text-red-500 line-through mr-1">${escapedOriginal}</del>
        <ins class="text-emerald-600 dark:text-emerald-400 no-underline font-semibold">${escapedSuggested}</ins>
      </span>`;
      
      result = result.replace(regex, diffMarkup);
    });

    // Formatting line breaks for HTML display
    result = result.split("\n").map((line, i) => {
      return `<div class="flex items-start min-h-[24px]">
        <div class="line-num-gutter w-10 shrink-0 text-slate-400 font-mono text-xs select-none pr-3 mr-4 text-right border-r border-slate-200 dark:border-slate-800">${i + 1}</div>
        <div class="flex-1 pl-1 leading-relaxed text-sm">${line || "&nbsp;"}</div>
      </div>`;
    }).join("");

    return result;
  }, [originalText, suggestions]);

  // Apply suggestion handler
  const acceptSuggestion = (id: number) => {
    const sug = suggestions.find(s => s.id === id);
    if (!sug) return;

    // Apply replacement to original text
    const newText = replaceFirstIgnoreCase(originalText, sug.original, sug.suggested);
    
    // Add to history
    const nextHist = history.slice(0, historyIdx + 1);
    setHistory([...nextHist, newText]);
    setHistoryIdx(nextHist.length);
    
    setOriginalText(newText);
    setSuggestions(prev => prev.filter(s => s.id !== id));
    
    // Auto-focus next suggestion if any
    const remaining = suggestions.filter(s => s.id !== id);
    if (remaining.length > 0) {
      setActiveSuggestionId(remaining[0].id);
    } else {
      setActiveSuggestionId(null);
    }
  };

  const rejectSuggestion = (id: number) => {
    setSuggestions(prev => prev.filter(s => s.id !== id));
    const remaining = suggestions.filter(s => s.id !== id);
    if (remaining.length > 0) {
      setActiveSuggestionId(remaining[0].id);
    } else {
      setActiveSuggestionId(null);
    }
  };

  const acceptAllSuggestions = () => {
    let newText = originalText;
    suggestions.forEach(s => {
      newText = replaceFirstIgnoreCase(newText, s.original, s.suggested);
    });
    
    setOriginalText(newText);
    setSuggestions([]);
    setActiveSuggestionId(null);
    
    const nextHist = history.slice(0, historyIdx + 1);
    setHistory([...nextHist, newText]);
    setHistoryIdx(nextHist.length);
  };

  // Undo / Redo
  const handleUndo = () => {
    if (historyIdx > 0) {
      const prevIdx = historyIdx - 1;
      setHistoryIdx(prevIdx);
      setOriginalText(history[prevIdx]);
    }
  };

  const handleRedo = () => {
    if (historyIdx < history.length - 1) {
      const nextIdx = historyIdx + 1;
      setHistoryIdx(nextIdx);
      setOriginalText(history[nextIdx]);
    }
  };

  // Quick AI action overrides
  const applyQuickAction = (mode: string) => {
    let text = originalText;
    if (mode === "academic") {
      text = text.replace("We should make it faster.", "Increasing throughput and latency response figures is of primary importance.");
      text = text.replace("It is a very complicated topic", "While the structural paradigms remain highly complex");
    } else if (mode === "simplify") {
      text = text.replace("existential threat to security infrastructure", "serious safety hazard for modern computers");
    } else if (mode === "active") {
      text = text.replace("it is not implemented very well in distributed nodes", "developers rarely implement these protocols effectively in decentralized networks");
    }
    
    const nextHist = history.slice(0, historyIdx + 1);
    setHistory([...nextHist, text]);
    setHistoryIdx(nextHist.length);
    setOriginalText(text);
    const nextSuggestions = buildSuggestions(text);
    setSuggestions(nextSuggestions);
    setActiveSuggestionId(nextSuggestions[0]?.id ?? null);
  };

  const lines = originalText.split("\n");

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto py-2">
      {/* Editor top action bars */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel rounded-2xl p-4">
        {/* Quick presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-2">Quick Tone:</span>
          <button onClick={() => applyQuickAction("academic")} className="text-xs bg-slate-100 hover:bg-primary/10 hover:text-primary dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg font-semibold transition-all">
            Academic Style
          </button>
          <button onClick={() => applyQuickAction("simplify")} className="text-xs bg-slate-100 hover:bg-primary/10 hover:text-primary dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg font-semibold transition-all">
            Simplify Content
          </button>
          <button onClick={() => applyQuickAction("active")} className="text-xs bg-slate-100 hover:bg-primary/10 hover:text-primary dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg font-semibold transition-all">
            Passive ➔ Active Voice
          </button>
        </div>

        {/* Undo/Redo/Apply All */}
        <div className="flex items-center gap-2">
          <button 
            disabled={historyIdx === 0}
            onClick={handleUndo}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-card-border text-slate-500 dark:text-slate-400 transition-colors disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button 
            disabled={historyIdx === history.length - 1}
            onClick={handleRedo}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-card-border text-slate-500 dark:text-slate-400 transition-colors disabled:opacity-40"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={acceptAllSuggestions}
            disabled={suggestions.length === 0}
            className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-40 disabled:hover:bg-emerald-500 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>Apply All ({suggestions.length})</span>
          </button>
        </div>
      </div>

      {/* Editor Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
        {/* Left Original Editor */}
        <div className="lg:col-span-5 flex flex-col border border-card-border rounded-3xl overflow-hidden bg-white dark:bg-slate-950 shadow-sm">
          <div className="bg-slate-50 dark:bg-slate-900/50 border-b border-card-border px-5 py-3 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Original Document</span>
            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 uppercase font-semibold">Editable</span>
          </div>
          <div className="flex-1 flex font-mono text-sm relative">
            {/* Line numbers panel */}
            <div className="py-4 bg-slate-50/50 dark:bg-slate-900/10 text-right w-11 select-none pr-3 border-r border-slate-100 dark:border-slate-800 text-slate-400 font-medium">
              {lines.map((_, i) => (
                <div key={i} className="leading-6 h-6">{i + 1}</div>
              ))}
            </div>
            {/* Textarea */}
            <textarea
              value={originalText}
              onChange={(e) => {
                const nextText = e.target.value;
                const nextSuggestions = buildSuggestions(nextText);
                setOriginalText(nextText);
                setSuggestions(nextSuggestions);
                setActiveSuggestionId(nextSuggestions[0]?.id ?? null);
                const nextHist = history.slice(0, historyIdx + 1);
                setHistory([...nextHist, nextText]);
                setHistoryIdx(nextHist.length);
              }}
              className="flex-1 p-4 bg-transparent outline-none border-none resize-none leading-6 h-full min-h-[400px] text-slate-800 dark:text-slate-200 font-mono focus:ring-0"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Right AI Corrected Preview */}
        <div className="lg:col-span-4 flex flex-col border border-card-border rounded-3xl overflow-hidden bg-white dark:bg-slate-950 shadow-sm">
          <div className="bg-slate-50 dark:bg-slate-900/50 border-b border-card-border px-5 py-3 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
              <span>AI Corrected Sandbox</span>
            </span>
            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded font-semibold uppercase">Interactive Diff</span>
          </div>
          <div 
            className="flex-1 p-4 overflow-y-auto leading-6 font-mono text-slate-800 dark:text-slate-200 select-text"
            dangerouslySetInnerHTML={{ __html: correctedText }}
          />
        </div>

        {/* Suggestion Floating Cards Column */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Grammar Alerts
            </span>
            <span className="text-xs text-primary font-semibold">{suggestions.length} Issues</span>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto max-h-[520px] pr-1">
            {suggestions.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-center border-dashed border-2 flex flex-col items-center justify-center gap-3">
                <Check className="w-8 h-8 text-emerald-500" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">All Clean!</h4>
                <p className="text-[11px] text-slate-400 max-w-[150px]">No spelling or style grammar issues found.</p>
              </div>
            ) : (
              suggestions.map((sug) => {
                const isActive = activeSuggestionId === sug.id;
                let colorClass = "border-l-emerald-500";
                let textBadge = "Grammar";
                if (sug.type === "style") { colorClass = "border-l-amber-500"; textBadge = "Style"; }
                if (sug.type === "vocabulary") { colorClass = "border-l-primary"; textBadge = "Vocab"; }
                if (sug.type === "flow") { colorClass = "border-l-cyan-500"; textBadge = "Flow"; }

                return (
                  <div
                    key={sug.id}
                    onClick={() => setActiveSuggestionId(sug.id)}
                    className={`text-left p-4 rounded-2xl border bg-white dark:bg-slate-900 border-l-4 ${colorClass} transition-all duration-200 cursor-pointer ${
                      isActive 
                        ? "border-card-border shadow-md ring-1 ring-primary/20 scale-[1.01]" 
                        : "border-card-border hover:shadow-sm opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Line {sug.line}</span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        sug.type === "grammar"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : sug.type === "style"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                            : "bg-orange-100 text-primary dark:bg-orange-950/40 dark:text-primary"
                      }`}>
                        {textBadge}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {sug.reason}
                    </p>

                    <div className="flex items-center gap-1.5 mt-2 font-mono text-xs flex-wrap">
                      <span className="line-through text-red-500">{sug.original}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">{sug.suggested}</span>
                    </div>

                    {isActive && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {sug.explanation}
                        </p>
                        <div className="flex items-center gap-2 mt-3 justify-end">
                          <button
                            onClick={(e) => { e.stopPropagation(); rejectSuggestion(sug.id); }}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); acceptSuggestion(sug.id); }}
                            className="bg-primary hover:bg-primary-hover text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm shadow-primary/10"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Continuation CTA */}
      <div className="flex items-center justify-between glass-panel rounded-2xl p-4 mt-4">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
          <BookOpen className="w-4 h-4 text-primary" />
          <span>Accept all alerts to unlock Step 3 Analytics automatically.</span>
        </div>
        <button
          onClick={() => onCorrectionsFinished(originalText)}
          className="bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-bold text-xs px-6 py-3 rounded-2xl flex items-center gap-1.5 transition-all shadow-md shadow-primary/10"
        >
          <span>Continue to Insights</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
