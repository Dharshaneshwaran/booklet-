"use client";

import React, { useState, useEffect } from "react";
import { 
  BarChart2, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Lightbulb, 
  HelpCircle,
  ArrowRight,
  TrendingDown
} from "lucide-react";

interface InsightCard {
  id: string;
  name: string;
  score: number;
  max: number;
  color: string;
  glow: string;
  sparkline: number[];
  summary: string;
  explanation: string;
}

interface Step3InsightsProps {
  onContinue: () => void;
}

export default function Step3Insights({ onContinue }: Step3InsightsProps) {
  const [insightCards, setInsightCards] = useState<InsightCard[]>([
    {
      id: "readability",
      name: "Readability Score",
      score: 72,
      max: 100,
      color: "stroke-primary text-primary",
      glow: "rgba(241, 90, 36, 0.2)",
      sparkline: [60, 65, 62, 70, 72],
      summary: "Gunning Fog: 11.2 (Fairly Complex)",
      explanation: "Suitable for college-educated readers. Vocabulary is balanced, but sentence length can be reduced to increase clarity."
    },
    {
      id: "grammar",
      name: "Grammar & Style",
      score: 95,
      max: 100,
      color: "stroke-emerald-500 text-emerald-500",
      glow: "rgba(16, 185, 129, 0.2)",
      sparkline: [82, 85, 88, 92, 95],
      summary: "0 critical errors remaining",
      explanation: "Pre-analysis corrected subject-verb agreements and pronoun forms. Punctuation index is excellent."
    },
    {
      id: "academic",
      name: "Academic Style Index",
      score: 84,
      max: 100,
      color: "stroke-indigo-500 text-indigo-500",
      glow: "rgba(99, 102, 241, 0.2)",
      sparkline: [75, 78, 80, 82, 84],
      summary: "High formal phrasing correlation",
      explanation: "Lacks passive loopholes. Strong vocabulary (e.g. 'paradigm', 'consensus'). Citation layout conforms to benchmarks."
    },
    {
      id: "seo",
      name: "SEO Optimization",
      score: 68,
      max: 100,
      color: "stroke-amber-500 text-amber-500",
      glow: "rgba(245, 158, 11, 0.2)",
      sparkline: [50, 55, 60, 62, 68],
      summary: "Medium keyword density",
      explanation: "Keywords 'quantum consensus' and 'cryptography' are present. Density is 1.4% (recommended: 1.8% to 2.5%)."
    }
  ]);

  const [aiDetection, setAiDetection] = useState(12); // percent
  const [plagiarism, setPlagiarism] = useState(4); // percent
  const [improvingId, setImprovingId] = useState<string | null>(null);

  // Suggested titles and keywords
  const [suggestedTitles, setSuggestedTitles] = useState([
    { title: "Securing Decentralized Consensus in the Post-Quantum Era", votes: 45 },
    { title: "Lattice-Based Post-Quantum Cryptography in Distributed Systems", votes: 38 },
    { title: "A Study of Quantum Computing Threats to Ledger Networks", votes: 27 },
  ]);

  const [keywords, setKeywords] = useState([
    { phrase: "Lattice Cryptography", density: "1.2%", trend: "up" },
    { phrase: "Shor's Algorithm", density: "0.8%", trend: "up" },
    { phrase: "SCADA Grid", density: "0.2%", trend: "flat" },
    { phrase: "Quantum Supremacy", density: "1.5%", trend: "down" },
  ]);

  const handleImproveCard = (id: string) => {
    setImprovingId(id);
    setTimeout(() => {
      setInsightCards(prev => prev.map(c => {
        if (c.id === id) {
          const newScore = Math.min(c.max, c.score + 8);
          return {
            ...c,
            score: newScore,
            sparkline: [...c.sparkline, newScore],
            summary: "Optimized by AI Copilot",
            explanation: c.id === "seo" 
              ? "We injected terms like 'Lattice-Based Cryptography' and adjusted formatting to increase web index visibility."
              : c.id === "readability"
                ? "Split compound sentences. Readability score improved. Gunning Fog reduced to 9.5."
                : c.explanation
          };
        }
        return c;
      }));
      setImprovingId(null);
    }, 1200);
  };

  // Convert sparkline numbers to SVG path points
  const getSparklinePath = (points: number[]) => {
    const width = 120;
    const height = 30;
    const maxVal = Math.max(...points, 100);
    const minVal = Math.min(...points, 0);
    const range = maxVal - minVal;
    
    return points.map((p, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((p - minVal) / range) * height;
      return `${x},${y}`;
    }).join(" ");
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto py-2">
      {/* Top Header stats */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-primary" />
          <span>AI Content Insights</span>
        </h2>
        <span className="text-xs text-slate-400 font-semibold bg-slate-100 dark:bg-slate-900 border border-card-border px-3 py-1 rounded-full">
          Document Quality: Excellent
        </span>
      </div>

      {/* Main Scores Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {insightCards.map((card) => {
          const radius = 32;
          const strokeWidth = 5;
          const circumference = 2 * Math.PI * radius;
          const offset = circumference - (card.score / card.max) * circumference;
          
          return (
            <div 
              key={card.id}
              className="glass-panel rounded-3xl p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300 relative overflow-hidden group"
            >
              {/* Background glow hover effect */}
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(circle at 50% 50%, ${card.glow} 0%, transparent 70%)` }}
              />

              <div className="flex items-start justify-between relative z-10">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
                  {card.name}
                </span>

                {/* Animated Radial SVG Progress */}
                <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle 
                      cx="36" 
                      cy="36" 
                      r={radius} 
                      className="stroke-slate-100 dark:stroke-slate-800" 
                      strokeWidth={strokeWidth} 
                      fill="transparent" 
                    />
                    <circle 
                      cx="36" 
                      cy="36" 
                      r={radius} 
                      className={`transition-all duration-1000 ease-out ${card.color.split(" ")[0]}`} 
                      strokeWidth={strokeWidth} 
                      fill="transparent" 
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-sm font-bold text-slate-800 dark:text-slate-100">
                    {card.score}%
                  </span>
                </div>
              </div>

              {/* Sparkline & details */}
              <div className="mt-4 relative z-10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">History Trend</span>
                  {/* Miniature SVG line chart */}
                  <svg className="w-24 h-8 overflow-visible" strokeWidth="2" fill="none">
                    <polyline 
                      className={card.color.split(" ")[1]} 
                      points={getSparklinePath(card.sparkline)} 
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                
                <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-3 truncate">{card.summary}</p>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed line-clamp-3">{card.explanation}</p>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleImproveCard(card.id)}
                disabled={card.score >= card.max || improvingId === card.id}
                className={`w-full py-2.5 rounded-xl text-xs font-bold mt-5 border transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  improvingId === card.id
                    ? "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 cursor-wait"
                    : card.score >= card.max
                      ? "bg-slate-100 dark:bg-slate-900 border-transparent text-slate-400 cursor-not-allowed"
                      : "bg-white hover:bg-primary dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:hover:bg-primary hover:text-white hover:border-transparent text-slate-700 dark:text-slate-300 shadow-sm"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{improvingId === card.id ? "Analyzing..." : "Improve with AI"}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Plagiarism and AI Detection risks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Meters */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4.5 h-4.5 text-orange-500" />
            <span>AI Risk & Plagiarism Diagnostics</span>
          </h3>

          <div className="flex flex-col gap-6">
            {/* AI probability bar */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                <span>AI Authorship Risk</span>
                <span className="text-emerald-500 font-bold">{aiDetection}% (Low)</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${aiDetection}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Writing exhibits high sentence length variance, characteristic of organic human prose.
              </p>
            </div>

            {/* Plagiarism matching bar */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                <span>Plagiarism Correlation</span>
                <span className="text-emerald-500 font-bold">{plagiarism}% (Low)</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${plagiarism}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Matches limited to standardized bibliographies. No copied paragraphs found in global databases.
              </p>
            </div>
          </div>

          <div className="mt-6 p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>Document satisfies publication criteria</span>
          </div>
        </div>

        {/* Suggestion Headline generator */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
            <Lightbulb className="w-4.5 h-4.5 text-primary" />
            <span>Suggested Journal Headlines</span>
          </h3>

          <div className="flex flex-col gap-2">
            {suggestedTitles.map((t, idx) => (
              <div 
                key={idx}
                className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-card-border rounded-2xl flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 hover:border-primary/20 hover:bg-orange-50/10 dark:hover:bg-orange-950/10 transition-all duration-200 cursor-pointer"
                onClick={() => {
                  setSuggestedTitles(prev => prev.map((item, i) => i === idx ? { ...item, votes: item.votes + 1 } : item));
                }}
              >
                <span className="font-semibold leading-tight flex-1 pr-4">{t.title}</span>
                <span className="text-[10px] bg-orange-100 dark:bg-orange-950/50 text-primary px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: "#fff7ed", color: "#f15a24" }}>
                  +{t.votes}
                </span>
              </div>
            ))}
          </div>

          <button 
            className="w-full py-2.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary transition-all mt-4"
            onClick={() => {
              setSuggestedTitles(prev => [
                ...prev,
                { title: `Decentralized Networks & Lattice Ciphers: A Post-Quantum Analysis`, votes: 12 }
              ]);
            }}
          >
            Generate More Titles
          </button>
        </div>

        {/* Suggested Keywords / SEO trend tracker */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
            <TrendingUp className="w-4.5 h-4.5 text-primary" />
            <span>Keyword Density & Trends</span>
          </h3>

          <div className="flex flex-col gap-3">
            {keywords.map((kw, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{kw.phrase}</span>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 text-[10px] font-semibold">Density: {kw.density}</span>
                  {kw.trend === "up" ? (
                    <span className="text-emerald-500 font-bold flex items-center gap-0.5 text-[10px]">
                      <TrendingUp className="w-3.5 h-3.5" /> High
                    </span>
                  ) : kw.trend === "down" ? (
                    <span className="text-red-500 font-bold flex items-center gap-0.5 text-[10px]">
                      <TrendingDown className="w-3.5 h-3.5" /> Low
                    </span>
                  ) : (
                    <span className="text-slate-400 font-bold flex items-center gap-0.5 text-[10px]">
                      Stable
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3.5 bg-orange-50/50 dark:bg-orange-950/10 border border-primary/10 rounded-2xl text-[10px] text-slate-500 leading-relaxed" style={{ backgroundColor: "#fff7ed", borderColor: "#ffedd5" }}>
            <HelpCircle className="w-4 h-4 text-primary inline mr-1" />
            Adding 2 more citations from Shor (1994) will optimize overall Academic Index and keyword correlation.
          </div>
        </div>
      </div>

      {/* Continuation CTA */}
      <div className="flex justify-end mt-4">
        <button
          onClick={onContinue}
          className="bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-bold text-xs px-8 py-4 rounded-2xl flex items-center gap-1.5 transition-all shadow-md shadow-primary/10"
        >
          <span>Proceed to Cover Generator</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
