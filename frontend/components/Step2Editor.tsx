"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  X,
  RotateCcw,
  RotateCw,
  Sparkles,
  ChevronRight,
  BookOpen,
  Loader2,
} from "lucide-react";
import { aiApi, type GrammarIssue } from "@/lib/api";

interface Step2EditorProps {
  initialText: string;
  onCorrectionsFinished: (correctedText: string) => void;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const replaceFirstIgnoreCase = (text: string, original: string, suggested: string) => {
  const escaped = original.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(escaped, "i"), suggested);
};

// Debounce hook — keeps the API call rate under control while typing.
function useDebounced<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function Step2Editor({ initialText, onCorrectionsFinished }: Step2EditorProps) {
  const [originalText, setOriginalText] = useState(initialText);
  const [history, setHistory] = useState<string[]>([initialText]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [suggestions, setSuggestions] = useState<GrammarIssue[]>([]);
  const [activeSuggestionId, setActiveSuggestionId] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const debouncedText = useDebounced(originalText, 500);
  const reqCounter = useRef(0);

  const runAnalysis = useCallback(async (text: string) => {
    if (!text.trim()) {
      setSuggestions([]);
      setActiveSuggestionId(null);
      return;
    }
    const reqId = ++reqCounter.current;
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const { issues } = await aiApi.grammar(text);
      if (reqId !== reqCounter.current) return; // stale
      setSuggestions(issues);
      setActiveSuggestionId(issues[0]?.id ?? null);
    } catch (err) {
      if (reqId !== reqCounter.current) return;
      setAnalyzeError(err instanceof Error ? err.message : String(err));
      setSuggestions([]);
    } finally {
      if (reqId === reqCounter.current) setAnalyzing(false);
    }
  }, []);

  // Analyze whenever text stabilizes.
  useEffect(() => {
    void runAnalysis(debouncedText);
  }, [debouncedText, runAnalysis]);

  const pushHistory = (next: string) => {
    const nextHist = history.slice(0, historyIdx + 1);
    setHistory([...nextHist, next]);
    setHistoryIdx(nextHist.length);
  };

  // Right-side "corrected" preview with inline diff badges.
  const correctedHtml = useMemo(() => {
    let result = escapeHtml(originalText);
    suggestions.forEach((s) => {
      const escapedOriginal = escapeHtml(s.original);
      const escapedSuggested = escapeHtml(s.suggested);
      const escaped = escapedOriginal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "g");
      let badgeColor = "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20";
      if (s.type === "style")
        badgeColor = "bg-amber-500/10 text-amber-600 border border-amber-500/20";
      if (s.type === "vocabulary")
        badgeColor = "bg-primary/10 text-primary border border-primary/20";
      if (s.type === "flow")
        badgeColor = "bg-cyan-500/10 text-cyan-600 border border-cyan-500/20";

      result = result.replace(
        regex,
        `<span class="px-1 py-0.5 rounded ${badgeColor}" data-suggestion-id="${s.id}">
          <del class="text-red-500 line-through mr-1">${escapedOriginal}</del>
          <ins class="text-emerald-600 dark:text-emerald-400 no-underline font-semibold">${escapedSuggested}</ins>
        </span>`,
      );
    });
    return result
      .split("\n")
      .map(
        (line, i) => `<div class="flex items-start min-h-[24px]">
          <div class="line-num-gutter w-10 shrink-0 text-slate-400 font-mono text-xs select-none pr-3 mr-4 text-right border-r border-slate-200 dark:border-slate-800">${
            i + 1
          }</div>
          <div class="flex-1 pl-1 leading-relaxed text-sm">${line || "&nbsp;"}</div>
        </div>`,
      )
      .join("");
  }, [originalText, suggestions]);

  const acceptSuggestion = (id: string) => {
    const sug = suggestions.find((s) => s.id === id);
    if (!sug) return;
    const next = replaceFirstIgnoreCase(originalText, sug.original, sug.suggested);
    setOriginalText(next);
    pushHistory(next);
    const remaining = suggestions.filter((s) => s.id !== id);
    setSuggestions(remaining);
    setActiveSuggestionId(remaining[0]?.id ?? null);
  };

  const rejectSuggestion = (id: string) => {
    const remaining = suggestions.filter((s) => s.id !== id);
    setSuggestions(remaining);
    setActiveSuggestionId(remaining[0]?.id ?? null);
  };

  const acceptAll = () => {
    let next = originalText;
    suggestions.forEach((s) => {
      next = replaceFirstIgnoreCase(next, s.original, s.suggested);
    });
    setOriginalText(next);
    pushHistory(next);
    setSuggestions([]);
    setActiveSuggestionId(null);
  };

  const handleUndo = () => {
    if (historyIdx > 0) {
      const idx = historyIdx - 1;
      setHistoryIdx(idx);
      setOriginalText(history[idx]);
    }
  };
  const handleRedo = () => {
    if (historyIdx < history.length - 1) {
      const idx = historyIdx + 1;
      setHistoryIdx(idx);
      setOriginalText(history[idx]);
    }
  };

  // Deterministic style transforms — no AI needed, just local rewrites.
  const applyQuickAction = (mode: "academic" | "simplify" | "active") => {
    let t = originalText;
    if (mode === "academic") {
      t = t.replace(/\bin order to\b/gi, "to");
      t = t.replace(/\bvery important\b/gi, "critical");
      t = t.replace(/\ba lot of\b/gi, "substantial");
    } else if (mode === "simplify") {
      t = t.replace(/\butilize\b/gi, "use");
      t = t.replace(/\bcommence\b/gi, "start");
      t = t.replace(/\bterminate\b/gi, "end");
    } else if (mode === "active") {
      // Very lightweight passive → active heuristic
      t = t.replace(/\bis being\s+(\w+ed)\s+by\s+([^.]+?)([.,])/gi, "$2 $1$3");
      t = t.replace(/\bwas\s+(\w+ed)\s+by\s+([^.]+?)([.,])/gi, "$2 $1$3");
    }
    setOriginalText(t);
    pushHistory(t);
  };

  const lines = originalText.split("\n");

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto py-2">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-2">
            Quick tone:
          </span>
          <button
            onClick={() => applyQuickAction("academic")}
            className="text-xs bg-slate-100 hover:bg-primary/10 hover:text-primary dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg font-semibold transition-all"
          >
            Academic style
          </button>
          <button
            onClick={() => applyQuickAction("simplify")}
            className="text-xs bg-slate-100 hover:bg-primary/10 hover:text-primary dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg font-semibold transition-all"
          >
            Simplify content
          </button>
          <button
            onClick={() => applyQuickAction("active")}
            className="text-xs bg-slate-100 hover:bg-primary/10 hover:text-primary dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg font-semibold transition-all"
          >
            Passive ➔ active
          </button>
          {analyzing && (
            <span className="flex items-center gap-1 text-[10px] text-slate-500 ml-2">
              <Loader2 className="w-3 h-3 animate-spin" /> Analyzing…
            </span>
          )}
        </div>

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
            onClick={acceptAll}
            disabled={suggestions.length === 0}
            className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-40 disabled:hover:bg-emerald-500 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>Apply all ({suggestions.length})</span>
          </button>
        </div>
      </div>

      {analyzeError && (
        <div className="rounded-2xl border border-red-300 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800 px-4 py-2 text-xs">
          Grammar service error: {analyzeError}
        </div>
      )}

      {/* Split editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
        {/* Original */}
        <div className="lg:col-span-5 flex flex-col border border-card-border rounded-3xl overflow-hidden bg-white dark:bg-slate-950 shadow-sm">
          <div className="bg-slate-50 dark:bg-slate-900/50 border-b border-card-border px-5 py-3 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Original document
            </span>
            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 uppercase font-semibold">
              Editable
            </span>
          </div>
          <div className="flex-1 flex font-mono text-sm relative">
            <div className="py-4 bg-slate-50/50 dark:bg-slate-900/10 text-right w-11 select-none pr-3 border-r border-slate-100 dark:border-slate-800 text-slate-400 font-medium">
              {lines.map((_, i) => (
                <div key={i} className="leading-6 h-6">
                  {i + 1}
                </div>
              ))}
            </div>
            <textarea
              value={originalText}
              onChange={(e) => {
                const t = e.target.value;
                setOriginalText(t);
                pushHistory(t);
              }}
              className="flex-1 p-4 bg-transparent outline-none border-none resize-none leading-6 h-full min-h-[400px] text-slate-800 dark:text-slate-200 font-mono focus:ring-0"
              spellCheck={false}
              placeholder="Paste or write your article here…"
            />
          </div>
        </div>

        {/* Corrected preview */}
        <div className="lg:col-span-4 flex flex-col border border-card-border rounded-3xl overflow-hidden bg-white dark:bg-slate-950 shadow-sm">
          <div className="bg-slate-50 dark:bg-slate-900/50 border-b border-card-border px-5 py-3 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
              <span>Corrected preview</span>
            </span>
            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded font-semibold uppercase">
              Interactive diff
            </span>
          </div>
          <div
            className="flex-1 p-4 overflow-y-auto leading-6 font-mono text-slate-800 dark:text-slate-200 select-text"
            dangerouslySetInnerHTML={{ __html: correctedHtml }}
          />
        </div>

        {/* Suggestions */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Grammar alerts
            </span>
            <span className="text-xs text-primary font-semibold">
              {suggestions.length} issue{suggestions.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto max-h-[520px] pr-1">
            {suggestions.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-center border-dashed border-2 flex flex-col items-center justify-center gap-3">
                <Check className="w-8 h-8 text-emerald-500" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {originalText.trim() ? "All clean!" : "Nothing to analyze"}
                </h4>
                <p className="text-[11px] text-slate-400 max-w-[180px]">
                  {originalText.trim()
                    ? "No grammar or style issues found in the current draft."
                    : "Paste or type article text to see live suggestions."}
                </p>
              </div>
            ) : (
              suggestions.map((sug) => {
                const isActive = activeSuggestionId === sug.id;
                let colorClass = "border-l-emerald-500";
                let textBadge = "Grammar";
                if (sug.type === "style") {
                  colorClass = "border-l-amber-500";
                  textBadge = "Style";
                }
                if (sug.type === "vocabulary") {
                  colorClass = "border-l-primary";
                  textBadge = "Vocab";
                }
                if (sug.type === "flow") {
                  colorClass = "border-l-cyan-500";
                  textBadge = "Flow";
                }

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
                      <span className="text-[10px] text-slate-400 font-bold uppercase">
                        Line {sug.line}
                      </span>
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          sug.type === "grammar"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : sug.type === "style"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                            : "bg-orange-100 text-primary dark:bg-orange-950/40 dark:text-primary"
                        }`}
                      >
                        {textBadge}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {sug.reason}
                    </p>

                    <div className="flex items-center gap-1.5 mt-2 font-mono text-xs flex-wrap">
                      <span className="line-through text-red-500">{sug.original}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        {sug.suggested}
                      </span>
                    </div>

                    {isActive && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {sug.explanation}
                        </p>
                        <div className="flex items-center gap-2 mt-3 justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              rejectSuggestion(sug.id);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              acceptSuggestion(sug.id);
                            }}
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

      {/* Continue */}
      <div className="flex items-center justify-between glass-panel rounded-2xl p-4 mt-4">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
          <BookOpen className="w-4 h-4 text-primary" />
          <span>Accept the alerts above, then continue to insights.</span>
        </div>
        <button
          onClick={() => onCorrectionsFinished(originalText)}
          disabled={!originalText.trim()}
          className="bg-primary hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] text-white font-bold text-xs px-6 py-3 rounded-2xl flex items-center gap-1.5 transition-all shadow-md shadow-primary/10"
        >
          <span>Continue to insights</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
