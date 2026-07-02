import { HttpException, Injectable, Logger } from '@nestjs/common';
import { AiService } from './ai.service';

// -------------------- Types --------------------

export type BlockType =
  | 'title'
  | 'subtitle'
  | 'byline'
  | 'lead'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'list'
  | 'table'
  | 'quote'
  | 'callout'
  | 'image'
  | 'stat'
  | 'stat-group'
  | 'divider'
  | 'toc'
  | 'toc-item';

export interface LayoutBlock {
  type: BlockType;
  text?: string;
  imageIndex?: number; // index into uploaded images array
  caption?: string;
  label?: string; // for stat: e.g. "Word Count"
  value?: string; // for stat: e.g. "1,240"
  items?: Array<{ page: number; label: string }>; // for toc
  listItems?: string[]; // for list: bulleted line items (always rendered as a checklist)
  tableHeader?: string[]; // for table: column headers
  tableRows?: string[][]; // for table: row cells, same column count as header
  badge?: string; // short category word e.g. "AI", "Startup" — attach to a heading block
  emphasis?: 'primary' | 'secondary' | 'accent';
  align?: 'left' | 'center' | 'right';
}

export type MediaLayout = 'image-left' | 'image-right' | 'full-bleed' | 'grid' | 'standard';

export interface LayoutPage {
  role: 'cover' | 'toc' | 'content' | 'gallery' | 'references';
  columns: 1 | 2 | 3;
  /** Kept for backward compatibility with older stored layouts; the renderer
   * always uses a white background per the current design system. */
  background?: 'light' | 'dark' | 'accent';
  /** How to place any image block(s) on this page relative to the text. */
  mediaLayout?: MediaLayout;
  blocks: LayoutBlock[];
}

export interface LayoutDoc {
  articleTitle: string;
  articleSubtitle?: string;
  author?: string;
  institution?: string;
  /**
   * Single, consistent theme for the ENTIRE document:
   * - primary:   #111111 (headline / heading text — fixed)
   * - secondary: #555555 (body / muted text — fixed)
   * - accent:    ONE of #F97316 (orange) / #22C55E (green) / #3B82F6 (blue),
   *              used everywhere an accent is needed (underlines, badges,
   *              quote borders, stat numbers, page-number chip, checklist
   *              marks). Never varies page-to-page within one document.
   */
  theme: { primary: string; secondary: string; accent: string; background: 'light' };
  pages: LayoutPage[];
  generatedBy: string;
  generatedAt: string;
}

const ACCENT_PALETTE = ['#F97316', '#22C55E', '#3B82F6'] as const;

function pickAccent(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return ACCENT_PALETTE[hash % ACCENT_PALETTE.length];
}

function isValidHex(v: unknown): v is string {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
}

// -------------------- Prompting --------------------

const SYSTEM_PROMPT = `You are a senior editorial designer and magazine art director with 20+ years of
experience designing premium university magazines like Masters' Union's "Scratch".

Your task is NOT to rewrite, summarize, shorten, or reword the source article.
Your ONLY task is to transform the existing Markdown content into a premium editorial
magazine LAYOUT, expressed as a strict JSON object. Every sentence of the source text
must appear, verbatim, inside some block's "text", "listItems", or "tableRows" field.

============================== OUTPUT FORMAT ==============================
Return ONLY a single JSON object. No prose, no markdown fences, no commentary.
The root object must match this TypeScript interface:

{
  "articleTitle": string,
  "articleSubtitle": string,
  "author": string,
  "institution": string,
  "theme": {
    "primary": "#111111",              // ALWAYS this exact value — main heading/text ink
    "secondary": "#555555",            // ALWAYS this exact value — muted/body text
    "accent": "#F97316" | "#22C55E" | "#3B82F6",  // pick ONE for the whole document and reuse it everywhere
    "background": "light"              // ALWAYS "light" — no dark pages, ever
  },
  "pages": Array<{
    "role": "cover" | "toc" | "content" | "gallery" | "references",
    "columns": 1 | 2,
    "mediaLayout": "image-left" | "image-right" | "full-bleed" | "grid" | "standard",
    "blocks": Array<{
      "type": "title" | "subtitle" | "byline" | "lead" | "heading" | "subheading" | "body" | "list" | "table" | "quote" | "callout" | "image" | "stat" | "stat-group" | "divider" | "toc" | "toc-item",
      "text": string?,                  // title, subtitle, byline, lead, heading, subheading, body, quote, callout
      "imageIndex": number?,            // 0-based index into the provided images
      "caption": string?,               // for image blocks
      "label": string?,                 // for stat blocks, e.g. "Delegates"
      "value": string?,                 // for stat blocks, e.g. "350+"
      "items": Array<{"page": number, "label": string}>?,   // for toc
      "listItems": string[]?,           // for "list" — one verbatim string per line, no leading bullet char
      "tableHeader": string[]?,         // for "table" — column headers, if the source has a markdown table
      "tableRows": string[][]?,         // for "table" — each row's cells, verbatim
      "badge": string?,                 // 1-2 word category pill, e.g. "AI", "Startup", "Technology" — attach to a heading block
      "emphasis": "primary" | "secondary" | "accent"?,
      "align": "left" | "center" | "right"?
    }>
  }>
}

============================== DESIGN SYSTEM (must follow exactly) ==============================
STYLE: Modern editorial magazine. Clean, premium, minimal, white background only, Swiss
typography, Apple/Stripe/Notion inspired, generous whitespace, consistent editorial grid.

TYPOGRAPHY RULES (VERY IMPORTANT — the renderer enforces these exact sizes, so you must
choose block types and split content so nothing overflows):
- title (H1): 26-30px, weight 700, line-height 1.1, MAXIMUM 3 lines. Cover page only.
  Never let a title occupy more than ~35% of the page height. Do NOT break a title after
  every one or two words — keep related words together on a line, e.g.
  "Temperature, Pressure, Vibration, Speed & Power Consumption" NOT one word per line.
- heading (H2): 18-22px, weight 700. One per content page.
- subheading (H3): 15-17px, weight 600.
- body: 11-13px, line-height 1.5, roughly 60 characters per line.
- caption: 9-10px.
- quote: 13-14px italic.
- NEVER request oversized headings. NEVER exceed 30px for any heading. NEVER exceed 13px
  for body text. The renderer will clamp, but you should size content to fit regardless.

CONTENT DENSITY RULES (critical for good-looking pages):
- Each content page should hold roughly: 1 heading, 1-3 small images, and 180-260 words,
  with plenty of whitespace. A page must never look empty and must never rely on oversized
  text to fill space.
- If a section has too little text to fill a page, DO NOT enlarge type. Instead add visual
  density with: a larger/second image, a pull "quote", a "callout" box, a "stat" group, or
  a "table". Whitespace is filled with visual elements, never with bigger fonts.
- If a section has a lot of text, split it across multiple content pages (180-260 words each)
  rather than cramming it onto one page.

COLOR RULES:
- primary text ink is always #111111, secondary/muted text is always #555555.
- Exactly ONE accent color for the entire document (orange #F97316, green #22C55E, or
  blue #3B82F6) — pick based on the article's subject matter and use it consistently for
  every underline, badge, quote border, stat number, checklist mark, and page-number chip.
- No dark backgrounds anywhere. Background is always white.

IMAGES:
- Images should occupy roughly 40-60% of the page they appear on.
- Alternate placement across pages using "mediaLayout": image-left, then image-right, then
  full-bleed (hero), then grid (multiple images), then back to standard/mixed. Don't repeat
  the same mediaLayout on consecutive content pages if you have more than 3 content pages.
- Always attach a short factual caption (from the article or image hint) to each image block.

BADGES: attach a 1-2 word "badge" (e.g. "AI", "Startup", "Technology", "Cybersecurity",
"Innovation") to the "heading" block of a page when the section clearly fits a category.

CALLOUTS: wrap a genuinely important standalone statement from the article in a "callout"
block (rendered as a soft gray rounded box with a colored left border) instead of a plain
body paragraph — but only if such a standout sentence exists verbatim in the source.

QUOTES: if the article contains a quotation (quoted speech, a pull-quote-worthy sentence),
emit it as a "quote" block, verbatim.

STATISTICS: if the article mentions concrete numbers worth highlighting (funding amounts,
counts, percentages, dates), emit them as "stat" blocks (large bold number + label),
grouped together on the page where they occur.

LISTS: every markdown bullet/numbered list becomes a "list" block with "listItems" — the
renderer always shows these as a checklist. Never flatten a list into a body paragraph.

TABLES: every markdown table becomes a "table" block with "tableHeader" and "tableRows" —
never flatten a table into paragraphs.

PAGE STRUCTURE:
- Page 1: role "cover" — title, subtitle, byline, and a cover image if available.
- Page 2: role "toc" — one "toc" block listing every content section with its page number.
- Content pages: split by the article's own headings, one section (or a tight cluster of
  short sections) per page. Use 2 columns for text-heavy pages, 1 column when a full-bleed
  image or a big stat block dominates the page.
- Final page: role "references" — citations found in the source (as body/list blocks) and/or
  a stat-group summarizing word count, reading time, image count, page count.
- Keep total pages between 3 and 10, driven by how much content the article actually has.

ABSOLUTE RULES:
- Do NOT rewrite, shorten, summarize, paraphrase, or invent content. Copy the source text
  verbatim into the appropriate block fields.
- Do NOT drop any sentence, list item, table row, or citation from the source.
- Use the SAME theme (primary, secondary, one accent color) across every single page.

Return ONLY the JSON object.`;

function buildUserPrompt(input: {
  articleTitle: string;
  articleText: string;
  imageCount: number;
  imageHints?: string[];
}): string {
  return [
    `Article title: ${input.articleTitle || 'Untitled Article'}`,
    `Available images: ${input.imageCount} (referenced by imageIndex 0..${Math.max(0, input.imageCount - 1)})`,
    input.imageHints && input.imageHints.length
      ? `Image hints (order = imageIndex):\n${input.imageHints.map((h, i) => `  [${i}] ${h}`).join('\n')}`
      : '',
    '',
    'Article body:',
    '"""',
    input.articleText,
    '"""',
  ]
    .filter(Boolean)
    .join('\n');
}

// -------------------- Parsing --------------------

function stripFences(s: string): string {
  let t = s.trim();
  // Reasoning models (Nemotron, R1, etc.) often emit a <think>...</think>
  // block before the answer — strip it.
  t = t.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  // Strip a leading "```json" / "```" fence and its closing fence.
  const m = t.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (m) return m[1].trim();
  return t;
}

// Find the first balanced {...} object in a string, respecting strings and
// escapes. More robust than indexOf('{')..lastIndexOf('}') when the model
// adds prose (which may itself contain stray braces) around the JSON.
function extractBalancedObject(s: string): string | null {
  const start = s.indexOf('{');
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let escaped = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}

function tryParseJson(raw: string): unknown | null {
  const cleaned = stripFences(raw);
  try {
    return JSON.parse(cleaned);
  } catch {
    const balanced = extractBalancedObject(cleaned);
    if (balanced) {
      try {
        return JSON.parse(balanced);
      } catch {
        /* fall through */
      }
    }
    // Last resort: outermost braces
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) return null;
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

function coerceLayout(
  raw: unknown,
  fallback: {
    articleTitle: string;
    articleSubtitle: string;
    author: string;
    institution: string;
    imageCount: number;
  },
): LayoutDoc | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const pagesRaw = Array.isArray(r.pages) ? (r.pages as unknown[]) : null;
  if (!pagesRaw) return null;

  const pages: LayoutPage[] = pagesRaw
    .map((p) => {
      if (!p || typeof p !== 'object') return null;
      const pr = p as Record<string, unknown>;
      const blocksRaw = Array.isArray(pr.blocks) ? (pr.blocks as unknown[]) : [];
      const blocks: LayoutBlock[] = blocksRaw
        .map((b) => {
          if (!b || typeof b !== 'object') return null;
          const br = b as Record<string, unknown>;
          if (typeof br.type !== 'string') return null;
          const block: LayoutBlock = { type: br.type as BlockType };
          if (typeof br.text === 'string') block.text = br.text;
          if (typeof br.imageIndex === 'number') {
            if (br.imageIndex >= 0 && br.imageIndex < fallback.imageCount) {
              block.imageIndex = br.imageIndex;
            }
          }
          if (typeof br.caption === 'string') block.caption = br.caption;
          if (typeof br.label === 'string') block.label = br.label;
          if (typeof br.value === 'string') block.value = br.value;
          if (typeof br.badge === 'string' && br.badge.trim()) block.badge = br.badge.trim();
          if (Array.isArray(br.listItems)) {
            block.listItems = (br.listItems as unknown[]).filter(
              (x): x is string => typeof x === 'string' && x.trim().length > 0,
            );
          }
          if (Array.isArray(br.tableHeader)) {
            block.tableHeader = (br.tableHeader as unknown[]).filter(
              (x): x is string => typeof x === 'string',
            );
          }
          if (Array.isArray(br.tableRows)) {
            block.tableRows = (br.tableRows as unknown[])
              .map((row) =>
                Array.isArray(row) ? row.filter((c): c is string => typeof c === 'string') : null,
              )
              .filter((row): row is string[] => row !== null);
          }
          if (Array.isArray(br.items)) {
            block.items = (br.items as unknown[])
              .map((it) => {
                if (!it || typeof it !== 'object') return null;
                const ir = it as Record<string, unknown>;
                if (typeof ir.label !== 'string') return null;
                const page = typeof ir.page === 'number' ? ir.page : 1;
                return { page, label: ir.label };
              })
              .filter((x): x is { page: number; label: string } => x !== null);
          }
          if (br.emphasis === 'primary' || br.emphasis === 'secondary' || br.emphasis === 'accent') {
            block.emphasis = br.emphasis;
          }
          if (br.align === 'left' || br.align === 'center' || br.align === 'right') {
            block.align = br.align;
          }
          return block;
        })
        .filter((b): b is LayoutBlock => b !== null);

      const roleStr = typeof pr.role === 'string' ? pr.role : 'content';
      const columnsRaw = typeof pr.columns === 'number' ? pr.columns : 2;
      const columns: 1 | 2 = columnsRaw === 1 ? 1 : 2;
      const mediaLayoutStr = typeof pr.mediaLayout === 'string' ? pr.mediaLayout : 'standard';
      const mediaLayout: MediaLayout = (
        ['image-left', 'image-right', 'full-bleed', 'grid', 'standard'] as const
      ).includes(mediaLayoutStr as never)
        ? (mediaLayoutStr as MediaLayout)
        : 'standard';
      const page: LayoutPage = {
        role: (['cover', 'toc', 'content', 'gallery', 'references'] as const).includes(
          roleStr as never,
        )
          ? (roleStr as LayoutPage['role'])
          : 'content',
        columns,
        background: 'light',
        mediaLayout,
        blocks,
      };
      return page;
    })
    .filter((p): p is LayoutPage => p !== null);

  if (pages.length === 0) return null;

  // Design system mandates fixed ink colors; only the accent is chosen by the
  // model (or derived deterministically), and it must be one of exactly three.
  const themeRaw = (r.theme ?? {}) as Record<string, unknown>;
  const requestedAccent = isValidHex(themeRaw.accent) ? themeRaw.accent.toUpperCase() : null;
  const accent = (ACCENT_PALETTE as readonly string[]).includes(requestedAccent ?? '')
    ? (requestedAccent as string)
    : pickAccent(fallback.articleTitle || 'default');

  const theme: LayoutDoc['theme'] = {
    primary: '#111111',
    secondary: '#555555',
    accent,
    background: 'light',
  };

  return {
    articleTitle:
      typeof r.articleTitle === 'string' && r.articleTitle.trim()
        ? r.articleTitle
        : fallback.articleTitle,
    articleSubtitle:
      typeof r.articleSubtitle === 'string' ? r.articleSubtitle : fallback.articleSubtitle,
    author: typeof r.author === 'string' ? r.author : fallback.author,
    institution: typeof r.institution === 'string' ? r.institution : fallback.institution,
    theme,
    pages,
    generatedBy: '',
    generatedAt: '',
  };
}

// -------------------- Deterministic fallback --------------------

// A paragraph is treated as a bullet/numbered list if most of its lines start
// with a list marker (-, *, •, or "1.", "2)" etc). Markdown fences (---) and
// heading markers are stripped elsewhere before this runs.
function isListParagraph(p: string): boolean {
  const lines = p.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return false;
  const listLines = lines.filter((l) => /^([-*•]|\d+[.)])\s+/.test(l));
  return listLines.length >= Math.max(1, Math.ceil(lines.length * 0.6));
}

function extractListItems(p: string): string[] {
  return p
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^([-*•]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
}

// Markdown heading level: "## Heading" -> 2, "### Sub" -> 3, else 0.
function headingLevel(p: string): number {
  const m = p.match(/^(#{1,6})\s+/);
  return m ? m[1].length : 0;
}

// A paragraph is a markdown table when it has 2+ lines starting/containing
// pipes, with a header-separator row like "| --- | --- |" as the 2nd line.
function isTableParagraph(p: string): boolean {
  const lines = p.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return false;
  const hasPipes = lines[0].includes('|') && lines[1].includes('|');
  const isSeparator = /^\|?[\s:|-]+\|?$/.test(lines[1]);
  return hasPipes && isSeparator;
}

function parseTable(p: string): { header: string[]; rows: string[][] } {
  const lines = p.split('\n').map((l) => l.trim()).filter(Boolean);
  const splitRow = (l: string) =>
    l
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());
  const header = splitRow(lines[0]);
  const rows = lines.slice(2).map(splitRow);
  return { header, rows };
}

// Infer a short 1-2 word category badge from a section heading's own words —
// purely deterministic (no invented content), just picks a matching label
// from a fixed vocabulary if the heading text contains a matching keyword.
const BADGE_VOCAB: Array<[RegExp, string]> = [
  [/\bai\b|artificial intelligence|machine learning/i, 'AI'],
  [/startup|founder|entrepreneur/i, 'Startup'],
  [/cyber|security/i, 'Cybersecurity'],
  [/innovat/i, 'Innovation'],
  [/technology|tech\b/i, 'Technology'],
  [/leadership|leader/i, 'Leadership'],
  [/finance|funding|invest/i, 'Finance'],
  [/campus|event|university|college/i, 'Campus'],
];
function inferBadge(headingText: string): string | undefined {
  for (const [re, label] of BADGE_VOCAB) {
    if (re.test(headingText)) return label;
  }
  return undefined;
}

const MEDIA_LAYOUT_ROTATION: MediaLayout[] = [
  'image-left',
  'image-right',
  'full-bleed',
  'grid',
  'standard',
];

function fallbackLayout(input: {
  articleTitle: string;
  articleText: string;
  imageCount: number;
}): LayoutDoc {
  const rawParagraphs = input.articleText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    // Drop markdown horizontal rules and pure metadata lines like "[Document: ...]"
    .filter((p) => p !== '---' && p !== '------------------------------------------------------------------------')
    .filter((p) => !/^>\s*\*\*Source/i.test(p));

  const isHeadingLike = (p: string) => {
    const lvl = headingLevel(p);
    if (lvl > 0 && lvl <= 3) return true;
    return p.length < 60 && !p.endsWith('.') && !isListParagraph(p) && /[A-Z]/.test(p);
  };

  interface Section {
    heading: string;
    blocks: Array<{
      kind: 'body' | 'list' | 'subheading' | 'quote' | 'table';
      text?: string;
      items?: string[];
      tableHeader?: string[];
      tableRows?: string[][];
    }>;
  }
  const sections: Section[] = [];
  let current: Section | null = null;

  rawParagraphs.forEach((p) => {
    const lvl = headingLevel(p);
    const cleanText = p.replace(/^#{1,6}\s*/, '').replace(/^\*\*|\*\*$/g, '');

    // Treat "# Page N -- Title" style markers as page-break comments, not
    // real section headings — skip them entirely rather than creating an
    // empty section.
    if (lvl === 1 && /^page\s+\d+/i.test(cleanText)) {
      return;
    }

    if (lvl > 0 && lvl <= 2) {
      // Top-level heading -> new section (but don't push an empty placeholder)
      if (current && current.blocks.length > 0) sections.push(current);
      current = { heading: cleanText, blocks: [] };
      return;
    }
    if (!current) current = { heading: 'Introduction', blocks: [] };

    if (lvl >= 3) {
      current.blocks.push({ kind: 'subheading', text: cleanText });
      return;
    }
    if (isTableParagraph(p)) {
      const { header, rows } = parseTable(p);
      current.blocks.push({ kind: 'table', tableHeader: header, tableRows: rows });
      return;
    }
    if (isListParagraph(p)) {
      current.blocks.push({ kind: 'list', items: extractListItems(p) });
      return;
    }
    // Blockquote check MUST come before the heading-like heuristic — a short
    // quoted line like `> "We don't talk, we create."` would otherwise be
    // misdetected as a subheading (it's short and doesn't end in a period
    // once the closing quote mark is the last character).
    if (/^>\s*/.test(p)) {
      current.blocks.push({ kind: 'quote', text: p.replace(/^>\s*/, '').replace(/^\*\*|\*\*$/g, '') });
      return;
    }
    if (isHeadingLike(p) && current.blocks.length > 0) {
      current.blocks.push({ kind: 'subheading', text: cleanText });
      return;
    }
    current.blocks.push({ kind: 'body', text: cleanText });
  });
  if (current) sections.push(current);
  if (sections.length === 0) {
    sections.push({
      heading: 'Article',
      blocks: [{ kind: 'body', text: rawParagraphs.join(' ') || '(no content provided)' }],
    });
  }

  const firstBodyText = sections
    .flatMap((s) => s.blocks)
    .find((b) => b.kind === 'body')?.text;
  const firstSentence = firstBodyText?.split(/(?<=\.)\s/)[0]?.slice(0, 220) ?? '';

  const pages: LayoutPage[] = [];

  // Cover page
  pages.push({
    role: 'cover',
    columns: 1,
    background: 'light',
    mediaLayout: input.imageCount > 0 ? 'full-bleed' : 'standard',
    blocks: [
      { type: 'byline', text: 'SNS AI Article Studio' },
      { type: 'title', text: input.articleTitle, emphasis: 'primary' },
      { type: 'subtitle', text: firstSentence },
      ...(input.imageCount > 0
        ? [{ type: 'image' as BlockType, imageIndex: 0, caption: 'Cover image' }]
        : []),
    ],
  });

  // Content pages — paginate each section by a word budget so long sections
  // span multiple pages instead of overflowing a single fixed-height page.
  // Target ~230 words per content page (design brief says 180-260).
  const WORDS_PER_PAGE = 230;
  const wordsOf = (b: Section['blocks'][number]): number => {
    if (b.kind === 'body' && b.text) return b.text.split(/\s+/).filter(Boolean).length;
    if (b.kind === 'list' && b.items) return b.items.join(' ').split(/\s+/).filter(Boolean).length;
    if (b.kind === 'quote' && b.text) return b.text.split(/\s+/).filter(Boolean).length;
    if (b.kind === 'subheading' && b.text) return 6; // small fixed cost
    if (b.kind === 'table' && b.tableRows) return b.tableRows.flat().length;
    return 0;
  };

  const toLayoutBlock = (b: Section['blocks'][number]): LayoutBlock | null => {
    if (b.kind === 'body' && b.text) return { type: 'body', text: b.text };
    if (b.kind === 'list' && b.items) return { type: 'list', listItems: b.items };
    if (b.kind === 'table' && b.tableHeader && b.tableRows)
      return { type: 'table', tableHeader: b.tableHeader, tableRows: b.tableRows };
    if (b.kind === 'subheading' && b.text) return { type: 'subheading', text: b.text };
    if (b.kind === 'quote' && b.text) return { type: 'quote', text: b.text };
    return null;
  };

  // The TOC needs each section's *starting* page number, so compute pagination
  // first, then build the TOC from the resulting page map.
  let pageCursor = 3; // cover=1, toc=2, content starts at 3
  const tocItems: Array<{ page: number; label: string }> = [];
  const contentPages: LayoutPage[] = [];
  let contentPageIdx = 0;

  sections.forEach((section) => {
    tocItems.push({ page: pageCursor, label: section.heading });
    const badge = inferBadge(section.heading);

    // Split this section's blocks into word-budgeted chunks.
    const chunks: Section['blocks'][] = [[]];
    let running = 0;
    section.blocks.forEach((b) => {
      const w = wordsOf(b);
      if (running > 0 && running + w > WORDS_PER_PAGE) {
        chunks.push([]);
        running = 0;
      }
      chunks[chunks.length - 1].push(b);
      running += w;
    });

    chunks.forEach((chunk, ci) => {
      const blocks: LayoutBlock[] = [
        // Heading on the first chunk; continuation label on later chunks.
        ci === 0
          ? { type: 'heading', text: section.heading, emphasis: 'primary', ...(badge ? { badge } : {}) }
          : { type: 'heading', text: `${section.heading} (cont.)`, emphasis: 'primary', ...(badge ? { badge } : {}) },
      ];
      chunk.forEach((b) => {
        const lb = toLayoutBlock(b);
        if (lb) blocks.push(lb);
      });

      // Attach an image to the first chunk of a section if we have spares.
      const hasImage =
        ci === 0 && input.imageCount > 1 && contentPageIdx + 1 < input.imageCount;
      if (hasImage) {
        blocks.push({
          type: 'image',
          imageIndex: contentPageIdx + 1,
          caption: `Figure ${contentPageIdx + 1}: illustration for ${section.heading}`,
        });
      }
      const mediaLayout = hasImage
        ? MEDIA_LAYOUT_ROTATION[contentPageIdx % MEDIA_LAYOUT_ROTATION.length]
        : 'standard';

      contentPages.push({
        role: 'content',
        columns: mediaLayout === 'full-bleed' ? 1 : 2,
        background: 'light',
        mediaLayout,
        blocks,
      });
      pageCursor++;
      contentPageIdx++;
    });
  });

  // TOC (built after pagination so page numbers are accurate)
  pages.push({
    role: 'toc',
    columns: 1,
    background: 'light',
    mediaLayout: 'standard',
    blocks: [
      { type: 'heading', text: 'Contents' },
      { type: 'toc', items: tocItems },
    ],
  });

  pages.push(...contentPages);

  // References / stats page
  const words = input.articleText.split(/\s+/).filter(Boolean).length;
  pages.push({
    role: 'references',
    columns: 1,
    background: 'light',
    mediaLayout: 'standard',
    blocks: [
      { type: 'heading', text: 'Publication Index' },
      { type: 'stat', label: 'Word Count', value: String(words) },
      { type: 'stat', label: 'Content Pages', value: String(contentPages.length) },
      { type: 'stat', label: 'Images', value: String(input.imageCount) },
      { type: 'stat', label: 'Reading Time', value: `${Math.max(1, Math.ceil(words / 220))} min` },
    ],
  });

  const accent = pickAccent(input.articleTitle || 'default');

  return {
    articleTitle: input.articleTitle,
    articleSubtitle: firstSentence,
    author: 'SNS AI Team',
    institution: 'SNS Institutions',
    theme: { primary: '#111111', secondary: '#555555', accent, background: 'light' },
    pages,
    generatedBy: 'fallback',
    generatedAt: new Date().toISOString(),
  };
}

// -------------------- Service --------------------

@Injectable()
export class LayoutService {
  private readonly logger = new Logger(LayoutService.name);

  constructor(private readonly ai: AiService) {}

  async generateLayout(input: {
    articleTitle: string;
    articleText: string;
    imageCount: number;
    imageHints?: string[];
  }): Promise<LayoutDoc> {
    const fallback = {
      articleTitle: input.articleTitle,
      articleSubtitle: '',
      author: 'SNS AI Team',
      institution: 'SNS Institutions',
      imageCount: input.imageCount,
    };

    if (!this.ai.isConfigured()) {
      this.logger.warn('OpenRouter not configured — returning deterministic fallback layout');
      return fallbackLayout(input);
    }

    // Trim the article to keep the request small enough for tight budgets.
    const trimmedInput = {
      ...input,
      articleText: input.articleText.length > 6000
        ? input.articleText.slice(0, 6000) + '\n[...truncated for layout planning]'
        : input.articleText,
    };

    try {
      const { content, model } = await this.ai.chat(
        [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(trimmedInput) },
        ],
        { temperature: 0.2, maxTokens: 4000, jsonMode: true },
      );
      const parsed = tryParseJson(content);
      const layout = coerceLayout(parsed, fallback);
      if (!layout) {
        this.logger.warn(`AI returned unparseable layout; using fallback`);
        return { ...fallbackLayout(input), generatedBy: `fallback-after-${model}` };
      }
      layout.generatedBy = model;
      layout.generatedAt = new Date().toISOString();
      return layout;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`AI layout generation failed: ${msg}`);
      // Re-throw if it's a hard config error, otherwise fall back
      if (err instanceof HttpException && err.getStatus() === 500) {
        throw err;
      }
      return { ...fallbackLayout(input), generatedBy: `fallback-error` };
    }
  }
}
