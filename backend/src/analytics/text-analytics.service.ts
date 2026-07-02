import { Injectable } from '@nestjs/common';

/**
 * Deterministic text analysis. Computes real metrics from the article text
 * without needing an AI model — used as-is by /ai/insights and as a fallback
 * for endpoints that can be enhanced by the LLM.
 */

export interface GrammarIssue {
  id: string;
  line: number;
  offset: number; // char offset from start of doc
  original: string;
  suggested: string;
  type: 'grammar' | 'style' | 'vocabulary' | 'flow';
  reason: string;
  explanation: string;
}

export interface KeywordStat {
  phrase: string;
  count: number;
  densityPct: number;
}

export interface InsightsResult {
  wordCount: number;
  charCount: number;
  sentenceCount: number;
  paragraphCount: number;
  readingTimeMin: number;
  readabilityScore: number; // 0..100 (higher = more readable)
  gunningFog: number;
  grammarScore: number; // 0..100
  grammarIssueCount: number;
  academicScore: number; // 0..100
  seoScore: number; // 0..100
  aiAuthorshipRiskPct: number; // 0..100
  plagiarismRiskPct: number; // deterministic n-gram overlap heuristic
  keywords: KeywordStat[];
  titles: string[];
  citations: string[];
}

const STOPWORDS = new Set([
  'the','a','an','and','or','but','if','then','else','for','of','in','on','at','by','to',
  'from','with','as','is','are','was','were','be','been','being','it','its','this','that',
  'these','those','we','our','you','your','they','their','them','he','she','his','her',
  'i','me','my','so','not','no','do','does','did','done','have','has','had','will','would',
  'can','could','should','may','might','shall','than','which','who','whom','what','when',
  'where','why','how','also','such','into','out','over','under','up','down','more','most',
  'less','few','some','any','each','all','both','either','neither','one','two','three',
]);

// Simple canonical grammar patterns that don't need AI. These match plain
// English mistakes independent of any specific article topic.
const GRAMMAR_PATTERNS: Array<{
  pattern: RegExp;
  replace: (match: RegExpExecArray) => string;
  type: GrammarIssue['type'];
  reason: string;
  explanation: string;
}> = [
  {
    pattern: /\bwe\s+needs\b/gi,
    replace: () => 'we need',
    type: 'grammar',
    reason: 'Subject-verb agreement',
    explanation: "The plural subject 'we' should be followed by the base verb 'need'.",
  },
  {
    pattern: /\bthey\s+needs\b/gi,
    replace: () => 'they need',
    type: 'grammar',
    reason: 'Subject-verb agreement',
    explanation: "The plural subject 'they' should be followed by the base verb 'need'.",
  },
  {
    pattern: /\b([a-z]+s)\s+believes\b/gi,
    replace: (m) => `${m[1]} believe`,
    type: 'grammar',
    reason: 'Plural subject agreement',
    explanation: 'A plural subject requires the base verb form (believe, not believes).',
  },
  {
    pattern: /\bthis\s+([a-z]+s)\b/gi,
    replace: (m) => `these ${m[1]}`,
    type: 'grammar',
    reason: 'Demonstrative agreement',
    explanation: "Use 'these' before plural nouns.",
  },
  {
    pattern: /\bthat\s+([a-z]+s)\b/gi,
    replace: (m) => `those ${m[1]}`,
    type: 'grammar',
    reason: 'Demonstrative agreement',
    explanation: "Use 'those' before plural nouns.",
  },
  {
    pattern: /\ba\s+lot\s+of\b/gi,
    replace: () => 'substantial',
    type: 'vocabulary',
    reason: 'Academic vocabulary',
    explanation: "'Substantial' or 'considerable' reads better in formal writing than 'a lot of'.",
  },
  {
    pattern: /\bvery\s+([a-z]+)\b/gi,
    replace: (m) => strongerAdjective(m[1]),
    type: 'style',
    reason: 'Weak intensifier',
    explanation: "Prefer a stronger single adjective over 'very + adjective'.",
  },
  {
    pattern: /\bin\s+order\s+to\b/gi,
    replace: () => 'to',
    type: 'style',
    reason: 'Wordiness',
    explanation: "'To' is usually enough; 'in order to' adds nothing.",
  },
  {
    pattern: /\bdue\s+to\s+the\s+fact\s+that\b/gi,
    replace: () => 'because',
    type: 'style',
    reason: 'Wordiness',
    explanation: "'Because' communicates the same meaning more directly.",
  },
];

function strongerAdjective(adj: string): string {
  const map: Record<string, string> = {
    good: 'excellent',
    bad: 'poor',
    big: 'substantial',
    small: 'minimal',
    important: 'critical',
    fast: 'rapid',
    slow: 'sluggish',
    hard: 'difficult',
    easy: 'straightforward',
    happy: 'delighted',
    sad: 'somber',
    complicated: 'complex',
    complex: 'intricate',
  };
  return map[adj.toLowerCase()] ?? adj;
}

@Injectable()
export class TextAnalyticsService {
  countSyllables(word: string): number {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (w.length <= 3) return 1;
    const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const groups = trimmed.match(/[aeiouy]{1,2}/g);
    return Math.max(1, groups ? groups.length : 1);
  }

  gunningFog(text: string): number {
    const words = text.split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?]+\s+/).filter((s) => s.trim().length > 0);
    if (words.length === 0 || sentences.length === 0) return 0;
    const complex = words.filter((w) => this.countSyllables(w) >= 3).length;
    const asl = words.length / sentences.length;
    const pctComplex = (complex / words.length) * 100;
    return Math.round((asl + pctComplex) * 0.4 * 10) / 10;
  }

  readabilityFromFog(fog: number): number {
    // Map Gunning Fog (~6-20) to a 0-100 readability score (higher = easier).
    if (fog <= 6) return 95;
    if (fog >= 20) return 25;
    return Math.round(100 - ((fog - 6) / 14) * 70);
  }

  keywords(text: string): KeywordStat[] {
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOPWORDS.has(w));

    // 1-gram counts
    const uni = new Map<string, number>();
    words.forEach((w) => uni.set(w, (uni.get(w) ?? 0) + 1));

    // 2-gram counts, keeping only pairs where neither is a stopword.
    const bi = new Map<string, number>();
    for (let i = 0; i < words.length - 1; i++) {
      const pair = `${words[i]} ${words[i + 1]}`;
      bi.set(pair, (bi.get(pair) ?? 0) + 1);
    }

    // Merge: bigrams score higher (more descriptive), unigrams by frequency
    const total = words.length || 1;
    const combined: KeywordStat[] = [];
    Array.from(bi.entries())
      .filter(([, c]) => c >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .forEach(([phrase, count]) =>
        combined.push({
          phrase: titleCase(phrase),
          count,
          densityPct: Number(((count / total) * 100).toFixed(2)),
        }),
      );

    Array.from(uni.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .forEach(([phrase, count]) => {
        // Skip if already included as a bigram head
        if (combined.some((c) => c.phrase.toLowerCase().includes(phrase))) return;
        combined.push({
          phrase: titleCase(phrase),
          count,
          densityPct: Number(((count / total) * 100).toFixed(2)),
        });
      });

    return combined.slice(0, 8);
  }

  scanGrammar(text: string): GrammarIssue[] {
    const issues: GrammarIssue[] = [];
    let idCounter = 0;

    for (const rule of GRAMMAR_PATTERNS) {
      const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
      let m: RegExpExecArray | null;
      while ((m = regex.exec(text)) !== null) {
        const original = m[0];
        const suggested = rule.replace(m);
        if (suggested === original) continue;
        issues.push({
          id: `g${idCounter++}`,
          line: getLineNumber(text, m.index),
          offset: m.index,
          original,
          suggested,
          type: rule.type,
          reason: rule.reason,
          explanation: rule.explanation,
        });
      }
    }

    // Long-sentence detection
    const sentences = splitSentences(text);
    let running = 0;
    for (const s of sentences) {
      const wc = s.split(/\s+/).filter(Boolean).length;
      if (wc >= 30) {
        const offset = text.indexOf(s, running);
        if (offset >= 0) {
          issues.push({
            id: `g${idCounter++}`,
            line: getLineNumber(text, offset),
            offset,
            original: s.trim(),
            suggested: shortenSentence(s.trim()),
            type: 'flow',
            reason: 'Long sentence',
            explanation:
              'This sentence has 30+ words. Splitting it improves reader comprehension.',
          });
          running = offset + s.length;
        }
      }
    }

    return issues.sort((a, b) => a.offset - b.offset);
  }

  titles(text: string): string[] {
    const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
    // Heuristic: first non-empty short line usually is a title candidate.
    const firstShort = lines.find((l) => l.length > 0 && l.length < 120);
    const headings = lines.filter(
      (l) => (l.startsWith('#') || (l.length < 80 && !l.endsWith('.'))) && l.length > 4,
    );
    const results = new Set<string>();
    if (firstShort) results.add(firstShort.replace(/^#+\s*/, ''));
    headings.slice(0, 5).forEach((h) => results.add(h.replace(/^#+\s*/, '')));
    return Array.from(results).slice(0, 5);
  }

  citations(text: string): string[] {
    // Extract bibliography-style lines: "[1] ..." or "1. Author (Year) ..." or DOIs.
    const lines = text.split(/\n/).map((l) => l.trim());
    const results: string[] = [];
    for (const l of lines) {
      if (/^\[?\d+[\].)]/.test(l) && l.length > 15) results.push(l);
      else if (/\bdoi:\s*10\./i.test(l)) results.push(l);
      else if (/\bhttps?:\/\//.test(l) && l.length < 200) results.push(l);
    }
    return results.slice(0, 20);
  }

  aiAuthorshipRisk(text: string): number {
    // Rough heuristic: LLM-written text tends to have lower sentence-length
    // variance and lower type-token ratio than human writing. Convert to a
    // 0..100 risk score.
    const sentences = splitSentences(text);
    if (sentences.length < 3) return 40;
    const lens = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
    const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
    const variance = lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length;
    const cv = Math.sqrt(variance) / (mean || 1);
    const words = text.toLowerCase().match(/\b\w+\b/g) ?? [];
    const unique = new Set(words).size;
    const ttr = words.length > 0 ? unique / words.length : 0;
    // Low variance -> higher AI risk; high TTR -> lower AI risk
    const varRisk = Math.max(0, Math.min(1, 1 - cv)); // 0..1
    const ttrSafety = Math.max(0, Math.min(1, ttr * 2));
    const risk = varRisk * 0.7 + (1 - ttrSafety) * 0.3;
    return Math.round(risk * 100);
  }

  plagiarismRisk(text: string): number {
    // Deterministic self-similarity: percentage of 6-grams that repeat
    // internally. Not a real plagiarism check, but a real number derived
    // from the text (unlike a hardcoded "4%").
    const words = (text.toLowerCase().match(/\b\w+\b/g) ?? []);
    if (words.length < 12) return 0;
    const grams = new Map<string, number>();
    for (let i = 0; i <= words.length - 6; i++) {
      const g = words.slice(i, i + 6).join(' ');
      grams.set(g, (grams.get(g) ?? 0) + 1);
    }
    const repeated = Array.from(grams.values()).filter((c) => c > 1).length;
    return Math.min(100, Math.round((repeated / grams.size) * 100));
  }

  academicScore(text: string): number {
    // Sum of signals: formal vocabulary count, citation density, average
    // sentence length in the 15-25 range, low informal contractions.
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length < 20) return 0;
    const formalIndicators = /(therefore|however|furthermore|moreover|nevertheless|consequently|hence|thus|accordingly|whereas)/gi;
    const informal = /(gonna|wanna|kinda|sorta|yeah|ok|okay)/gi;
    const contractions = /\b(don't|isn't|aren't|can't|won't|didn't|doesn't|wasn't|weren't|hasn't|haven't|hadn't|shouldn't|wouldn't|couldn't|it's|there's|you're|they're)\b/gi;
    const formalCount = (text.match(formalIndicators) ?? []).length;
    const citationCount = (text.match(/\[\d+\]|\(\d{4}\)|doi:/gi) ?? []).length;
    const informalCount = (text.match(informal) ?? []).length;
    const contractionCount = (text.match(contractions) ?? []).length;

    const score =
      50 +
      Math.min(20, formalCount * 3) +
      Math.min(20, citationCount * 4) -
      Math.min(30, informalCount * 5) -
      Math.min(20, contractionCount * 2);
    return Math.max(0, Math.min(100, score));
  }

  seoScore(text: string, keywords: KeywordStat[]): number {
    // Better SEO when: 300+ words, non-trivial keyword density on top phrase,
    // presence of headings, and a first line under 60 chars (a title candidate).
    const words = text.split(/\s+/).filter(Boolean).length;
    let score = 20;
    if (words >= 300) score += 20;
    else if (words >= 100) score += 10;

    const top = keywords[0];
    if (top) {
      if (top.densityPct >= 1 && top.densityPct <= 3) score += 25;
      else if (top.densityPct > 0.3) score += 15;
    }
    const firstLine = text.split(/\n/).find(Boolean)?.trim() ?? '';
    if (firstLine.length > 0 && firstLine.length < 70) score += 15;
    const headingLikely = /\n[^\n]{3,60}\n/.test(text);
    if (headingLikely) score += 15;
    return Math.max(0, Math.min(100, score));
  }

  grammarScore(text: string, issues: GrammarIssue[]): number {
    const words = text.split(/\s+/).filter(Boolean).length || 1;
    const density = (issues.length / words) * 100;
    // 0 issues -> 100. 5% issue-density -> ~30. Cap between 20 and 100.
    return Math.max(20, Math.min(100, Math.round(100 - density * 14)));
  }

  fullInsights(text: string): InsightsResult {
    const words = text.split(/\s+/).filter(Boolean);
    const sentences = splitSentences(text);
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim());
    const charCount = text.length;
    const fog = this.gunningFog(text);
    const readability = this.readabilityFromFog(fog);
    const kws = this.keywords(text);
    const issues = this.scanGrammar(text);
    const grammarScore = this.grammarScore(text, issues);
    const academic = this.academicScore(text);
    const seo = this.seoScore(text, kws);
    const aiRisk = this.aiAuthorshipRisk(text);
    const plagRisk = this.plagiarismRisk(text);
    return {
      wordCount: words.length,
      charCount,
      sentenceCount: sentences.length,
      paragraphCount: paragraphs.length,
      readingTimeMin: Math.max(1, Math.ceil(words.length / 220)),
      readabilityScore: readability,
      gunningFog: fog,
      grammarScore,
      grammarIssueCount: issues.length,
      academicScore: academic,
      seoScore: seo,
      aiAuthorshipRiskPct: aiRisk,
      plagiarismRiskPct: plagRisk,
      keywords: kws,
      titles: this.titles(text),
      citations: this.citations(text),
    };
  }
}

// ----- helpers -----
function getLineNumber(text: string, offset: number): number {
  return text.slice(0, offset).split('\n').length;
}

function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map((s) => s.trim()).filter(Boolean);
}

function shortenSentence(s: string): string {
  const idx = s.search(/,\s+(?:and|but|or|while|which|because)\b/i);
  if (idx > 0) {
    return `${s.slice(0, idx)}. ${s.slice(idx + 1).trim().replace(/^,\s*/, '')}`;
  }
  return s;
}

function titleCase(phrase: string): string {
  return phrase
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
