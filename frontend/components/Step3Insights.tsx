"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart2,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Lightbulb,
  HelpCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { aiApi, type InsightsResult } from "@/lib/api";

interface Step3InsightsProps {
  articleText: string;
  onContinue: () => void;
}

function scoreColor(score: number): { stroke: string; text: string; glow: string } {
  if (score >= 85) return { stroke: "stroke-emerald-500", text: "text-emerald-500", glow: "rgba(16,185,129,0.2)" };
  if (score >= 65) return { stroke: "stroke-primary", text: "text-primary", glow: "rgba(241,90,36,0.2)" };
  if (score >= 40) return { stroke: "stroke-amber-500", text: "text-amber-500", glow: "rgba(245,158,11,0.2)" };
  return { stroke: "stroke-red-500", text: "text-red-500", glow: "rgba(239,68,68,0.2)" };
}

function ScoreCard({ name, score, summary, explanation }: { name: string; score: number; summary: string; explanation: string }) {
  const { stroke, text, glow } = scoreColor(score);
  const radius = 32;
  const strokeWidth = 5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="glass-panel rounded-xl p-5 flex flex-col justify-between hover:shadow-elevated transition-all duration-250 relative overflow-hidden group">
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 50%, ${glow} 0%, transparent 70%)` }}
      />
      <div className="flex items-start justify-between relative z-10">
        <span className="typo-small font-bold text-slate-500 dark:text-slate-400 leading-tight">
          {name}
        </span>
        <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" width={72} height={72}>
            <circle cx="36" cy="36" r={radius} className="stroke-slate-100 dark:stroke-slate-800" strokeWidth={strokeWidth} fill="transparent" />
            <circle cx="36" cy="36" r={radius} className={`transition-all duration-1000 ease-out ${stroke}`} strokeWidth={strokeWidth} fill="transparent" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
          </svg>
          <span className={`absolute text-sm font-bold ${text}`}>{score}%</span>
        </div>
      </div>
      <div className="mt-3 relative z-10">
        <p className="typo-caption font-bold text-slate-700 dark:text-slate-300 truncate">
          {summary}
        </p>
        <p className="typo-caption text-slate-400 mt-1 line-clamp-3">
          {explanation}
        </p>
      </div>
    </div>
  );
}

export default function Step3Insights({ articleText, onContinue }: Step3InsightsProps) {
  const [insights, setInsights] = useState<InsightsResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!articleText.trim()) {
        setInsights(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const r = await aiApi.insights(articleText);
        if (!cancelled) setInsights(r);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [articleText]);

  const overall = insights
    ? Math.round((insights.readabilityScore + insights.grammarScore + insights.academicScore + insights.seoScore) / 4)
    : 0;

  const risk = (v: number) =>
    v < 25 ? { label: "Low", color: "text-emerald-500 bg-emerald-500" } :
    v < 55 ? { label: "Moderate", color: "text-amber-500 bg-amber-500" } :
    { label: "High", color: "text-red-500 bg-red-500" };

  const aiRisk = insights ? risk(insights.aiAuthorshipRiskPct) : null;
  const plagRisk = insights ? risk(insights.plagiarismRiskPct) : null;

  return (
    <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="typo-h4 font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-primary" />
          <span>AI Content Insights</span>
        </h2>
        <span className="typo-small font-semibold text-slate-400 bg-slate-100 dark:bg-slate-900 border border-card-border px-3 py-1 rounded-full">
          {loading ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" /> Analyzing&hellip;
            </span>
          ) : insights ? (
            `Overall quality: ${overall}%`
          ) : (
            "No content yet"
          )}
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800 px-4 py-2 typo-small">
          Insights service error: {error}
        </div>
      )}

      {loading && !insights && (
        <div className="glass-panel rounded-xl p-8 flex items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span>Running readability, grammar and SEO analysis on your article&hellip;</span>
        </div>
      )}

      {!loading && !insights && (
        <div className="glass-panel rounded-xl p-8 text-center text-slate-500 typo-body">
          Add article text in Step 1 to see real insights here.
        </div>
      )}

      {insights && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <ScoreCard name="Readability" score={insights.readabilityScore} summary={`Gunning Fog: ${insights.gunningFog}`} explanation={
              insights.gunningFog < 10
                ? "Comfortable for a broad audience. Sentence structure is clear."
                : insights.gunningFog < 15
                ? "Suits college-level readers. Some sentences can be shortened."
                : "Reads as technical/academic. Consider splitting long sentences."
            } />
            <ScoreCard name="Grammar & style" score={insights.grammarScore} summary={`${insights.grammarIssueCount} issue${insights.grammarIssueCount === 1 ? "" : "s"} detected`} explanation={
              insights.grammarIssueCount === 0
                ? "No grammar or style issues detected in the current draft."
                : "Open Step 2 to review and accept the individual corrections."
            } />
            <ScoreCard name="Academic style" score={insights.academicScore} summary={insights.academicScore >= 70 ? "Formal tone" : "Casual tone"} explanation={
              insights.academicScore >= 70
                ? "Vocabulary and structure match academic writing conventions."
                : "Add citations, replace contractions, and prefer formal connectors like 'therefore' and 'moreover'."
            } />
            <ScoreCard name="SEO optimization" score={insights.seoScore} summary={`Top phrase: ${insights.keywords[0]?.phrase ?? "n/a"}`} explanation={
              insights.seoScore >= 65
                ? "Solid keyword density and structural cues for search engines."
                : "Consider adding headings and repeating a core keyword 3-5 times for better discoverability."
            } />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="glass-panel rounded-xl p-5 flex flex-col justify-between">
              <h3 className="typo-h5 font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span>Risk diagnostics</span>
              </h3>
              <div className="flex flex-col gap-5">
                <div>
                  <div className="flex justify-between typo-small font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    <span>AI authorship risk</span>
                    <span className={aiRisk!.color.split(" ")[0] + " font-bold"}>{insights.aiAuthorshipRiskPct}% ({aiRisk!.label})</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                    <div className={aiRisk!.color.split(" ")[1] + " h-full rounded-full transition-all duration-700"} style={{ width: `${insights.aiAuthorshipRiskPct}%` }} />
                  </div>
                  <p className="typo-caption text-slate-400 mt-1">Based on sentence-length variance and type-token ratio.</p>
                </div>
                <div>
                  <div className="flex justify-between typo-small font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    <span>Self-similarity (repetition)</span>
                    <span className={plagRisk!.color.split(" ")[0] + " font-bold"}>{insights.plagiarismRiskPct}% ({plagRisk!.label})</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                    <div className={plagRisk!.color.split(" ")[1] + " h-full rounded-full transition-all duration-700"} style={{ width: `${insights.plagiarismRiskPct}%` }} />
                  </div>
                  <p className="typo-caption text-slate-400 mt-1">Percentage of 6-word phrases that repeat within the article.</p>
                </div>
              </div>
              <div className="mt-5 p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 typo-small font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                <span>{insights.wordCount} words &middot; {insights.sentenceCount} sentences &middot; {insights.readingTimeMin} min read</span>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
              <h3 className="typo-h5 font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-1">
                <Lightbulb className="w-4 h-4 text-primary" />
                <span>Suggested titles</span>
              </h3>
              {insights.titles.length === 0 ? (
                <p className="typo-caption text-slate-400">No headline candidates yet &mdash; add a short title line at the top of your article.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {insights.titles.map((t, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-card-border rounded-xl typo-small text-slate-700 dark:text-slate-300 leading-tight">
                      {t}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
              <h3 className="typo-h5 font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span>Keyword density</span>
              </h3>
              {insights.keywords.length === 0 ? (
                <p className="typo-caption text-slate-400">Not enough distinct vocabulary to compute keyword density.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {insights.keywords.slice(0, 7).map((kw) => (
                    <div key={kw.phrase} className="flex items-center justify-between typo-small py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 truncate mr-2">{kw.phrase}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-slate-400 typo-caption font-semibold">{kw.count}&times;</span>
                        <span className="text-primary font-bold typo-caption">{kw.densityPct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-1 p-3 bg-orange-50/50 dark:bg-orange-950/10 border border-primary/10 rounded-xl typo-caption text-slate-500">
                <HelpCircle className="w-3.5 h-3.5 text-primary inline mr-1" />
                Aim for a top-keyword density between 1% and 3% for search visibility.
              </div>
            </div>
          </div>

          {insights.citations.length > 0 && (
            <div className="glass-panel rounded-xl p-5">
              <h3 className="typo-h5 font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>Detected citations</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 typo-caption font-mono text-slate-600 dark:text-slate-300">
                {insights.citations.map((c, i) => (
                  <div key={i} className="p-2 bg-slate-50 dark:bg-slate-900/40 rounded-lg border border-card-border">{c}</div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="flex justify-end mt-4">
        <button
          onClick={onContinue}
          disabled={!insights}
          className="bg-primary hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] text-white font-bold typo-small px-8 py-3.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm shadow-primary/10"
        >
          <span>Proceed to cover generator</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
