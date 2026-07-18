"use client";

import React from "react";
import { Check, Loader2, Quote, Sparkles } from "lucide-react";
import type { LayoutBlock, LayoutDoc, LayoutPage, MediaLayout } from "@/lib/api";

interface LayoutRendererProps {
  layout: LayoutDoc;
  images: string[];
  isGenerating?: boolean;
}

function textTone(kind: "primary" | "secondary", theme: LayoutDoc["theme"]) {
  return kind === "primary" ? theme.primary : theme.secondary;
}

function Heading({ block, theme }: { block: LayoutBlock; theme: LayoutDoc["theme"] }) {
  return (
    <div className="flex flex-col gap-1.5 mb-0.5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="typo-h5 font-bold leading-[1.15] tracking-tight" style={{ color: theme.primary }}>
          {block.text}
        </h2>
        {block.badge && (
          <span className="shrink-0 text-white typo-tiny font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full mt-0.5" style={{ backgroundColor: theme.accent }}>
            {block.badge}
          </span>
        )}
      </div>
      <div className="h-[2px] w-10 rounded-full" style={{ backgroundColor: theme.accent }} />
    </div>
  );
}

function Block({ block, images, theme, }: {
  block: LayoutBlock;
  images: string[];
  theme: LayoutDoc["theme"];
}) {
  const align = block.align ?? "left";
  const textAlign = align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left";

  switch (block.type) {
    case "title":
      return (
        <h1 className="typo-h3 font-bold leading-[1.1] tracking-tight font-headline [text-wrap:balance] line-clamp-3" style={{ color: theme.primary }}>
          {block.text}
        </h1>
      );
    case "subtitle":
      return (
        <p className="typo-body-sm" style={{ color: theme.secondary }}>
          {block.text}
        </p>
      );
    case "byline":
      return (
        <p className="typo-section-title tracking-[0.25em]" style={{ color: theme.accent }}>
          {block.text}
        </p>
      );
    case "lead":
      return (
        <p className="typo-body-sm font-semibold" style={{ color: theme.primary }}>
          {block.text}
        </p>
      );
    case "heading":
      return <Heading block={block} theme={theme} />;
    case "subheading":
      return (
        <h3 className={`typo-body-lg font-semibold leading-snug ${textAlign}`} style={{ color: theme.primary }}>
          {block.text}
        </h3>
      );
    case "body":
      return (
        <p className="typo-body-sm text-left max-w-[62ch] font-body" style={{ color: theme.primary }}>
          {block.text}
        </p>
      );
    case "list":
      return (
        <ul className="flex flex-col gap-1.5">
          {(block.listItems ?? []).map((item, i) => (
            <li key={i} className="flex items-start gap-2 typo-body-sm leading-[1.45]">
              <span className="shrink-0 mt-[2px] w-3.5 h-3.5 rounded-full flex items-center justify-center" style={{ backgroundColor: `${theme.accent}1A` }}>
                <Check className="w-2 h-2" style={{ color: theme.accent }} strokeWidth={3} />
              </span>
              <span style={{ color: theme.primary }}>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="overflow-hidden rounded-xl border border-slate-200 my-1">
          <table className="w-full typo-body-sm border-collapse">
            <thead>
              <tr style={{ backgroundColor: theme.primary }}>
                {(block.tableHeader ?? []).map((h, i) => (
                  <th key={i} className="text-left text-white font-semibold px-3 py-2 typo-caption uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(block.tableRows ?? []).map((row, ri) => (
                <tr key={ri} style={{ backgroundColor: ri % 2 === 0 ? "#ffffff" : "#F8FAFC" }}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-slate-700 align-top">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "quote":
      return (
        <blockquote className="relative pl-4 py-1 my-1 italic font-medium typo-body-sm leading-snug" style={{ borderLeft: `3px solid ${theme.accent}`, color: theme.primary }}>
          <Quote className="absolute -left-1 -top-1.5 w-4 h-4 opacity-15" style={{ color: theme.accent }} fill={theme.accent} />
          {block.text}
        </blockquote>
      );
    case "callout":
      return (
        <div className="rounded-xl p-3.5 typo-body-sm leading-snug font-medium bg-slate-50" style={{ borderLeft: `4px solid ${theme.accent}`, color: theme.primary }}>
          {block.text}
        </div>
      );
    case "image": {
      const src = block.imageIndex !== undefined ? images[block.imageIndex] : undefined;
      if (!src) {
        return (
          <div className="rounded-xl border border-dashed border-slate-300 h-40 flex items-center justify-center typo-caption text-slate-400">
            image {block.imageIndex ?? "?"} not available
          </div>
        );
      }
      return (
        <figure className="my-1 break-inside-avoid">
          <div className="rounded-xl overflow-hidden">
            <img src={src} alt={block.caption ?? `Figure ${(block.imageIndex ?? 0) + 1}`} className="w-full h-full object-cover" />
          </div>
          {block.caption && (
            <figcaption className="typo-caption mt-1.5 leading-snug" style={{ color: theme.secondary }}>
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }
    case "stat":
      return (
        <div className="rounded-xl p-3.5 bg-white shadow-sm border border-slate-100">
          <span className="typo-h3 font-bold block leading-none" style={{ color: theme.accent }}>
            {block.value}
          </span>
          <span className="typo-section-title tracking-wide block mt-1" style={{ color: theme.secondary }}>
            {block.label}
          </span>
        </div>
      );
    case "stat-group":
      return null;
    case "divider":
      return <div className="h-px w-full" style={{ backgroundColor: "#EEEEEE" }} />;
    case "toc":
      return (
        <div className="flex flex-col gap-4">
          {(block.items ?? []).map((it, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="typo-h4 font-bold leading-none tabular-nums shrink-0" style={{ color: theme.accent }}>
                {String(it.page).padStart(2, "0")}
              </span>
              <span className="typo-body-sm font-semibold leading-tight pt-0.5" style={{ color: theme.primary }}>
                {it.label}
              </span>
            </div>
          ))}
        </div>
      );
    case "toc-item":
      return null;
    default:
      return block.text ? <p style={{ color: theme.primary }}>{block.text}</p> : null;
  }
}

function StatGroup({ blocks, theme }: { blocks: LayoutBlock[]; theme: LayoutDoc["theme"] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {blocks.map((b, i) => (
        <Block key={i} block={b} images={[]} theme={theme} />
      ))}
    </div>
  );
}

function groupBlocks(blocks: LayoutBlock[]) {
  const grouped: Array<{ kind: "stat-run" | "single"; blocks: LayoutBlock[] }> = [];
  blocks.forEach((b) => {
    if (b.type === "stat") {
      const last = grouped[grouped.length - 1];
      if (last && last.kind === "stat-run") last.blocks.push(b);
      else grouped.push({ kind: "stat-run", blocks: [b] });
    } else if (b.type !== "stat-group") {
      grouped.push({ kind: "single", blocks: [b] });
    }
  });
  return grouped;
}

function BlockList({ blocks, theme }: { blocks: LayoutBlock[]; theme: LayoutDoc["theme"] }) {
  const grouped = groupBlocks(blocks);
  return (
    <div className="flex flex-col gap-4">
      {grouped.map((g, i) =>
        g.kind === "stat-run" ? (
          <StatGroup key={i} blocks={g.blocks} theme={theme} />
        ) : (
          <Block key={i} block={g.blocks[0]} images={[]} theme={theme} />
        ),
      )}
    </div>
  );
}

function ContentPageBody({
  blocks, images, theme, mediaLayout, columns, forceSingleColumn,
}: {
  blocks: LayoutBlock[];
  images: string[];
  theme: LayoutDoc["theme"];
  mediaLayout: MediaLayout;
  columns: 1 | 2;
  forceSingleColumn: boolean;
}) {
  const imageBlock = blocks.find((b) => b.type === "image");
  const textBlocks = blocks.filter((b) => b.type !== "image");
  const effectiveColumns = forceSingleColumn ? 1 : columns;

  const textColumn = (
    <div className={effectiveColumns === 2 ? "@lg:columns-2 gap-6 [column-fill:_balance]" : ""}>
      {groupBlocks(textBlocks).map((g, i) => (
        <div key={i} className="mb-4 break-inside-avoid">
          {g.kind === "stat-run" ? (
            <StatGroup blocks={g.blocks} theme={theme} />
          ) : (
            <Block block={g.blocks[0]} images={images} theme={theme} />
          )}
        </div>
      ))}
    </div>
  );

  if (!imageBlock || mediaLayout === "standard") {
    return textColumn;
  }

  if (mediaLayout === "full-bleed") {
    return (
      <div className="flex flex-col gap-4 h-full">
        <div className="shrink-0" style={{ flexBasis: "45%" }}>
          <Block block={imageBlock} images={images} theme={theme} />
        </div>
        <div className="flex-1 overflow-hidden">{textColumn}</div>
      </div>
    );
  }

  if (mediaLayout === "grid") {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Block block={imageBlock} images={images} theme={theme} />
          <div className="rounded-xl bg-slate-50 flex items-center justify-center typo-section-title text-slate-400">
            {images.length > 1 ? "More visuals" : "Gallery"}
          </div>
        </div>
        {textColumn}
      </div>
    );
  }

  return (
    <div className={`flex gap-6 h-full ${mediaLayout === "image-right" ? "flex-row-reverse" : ""}`}>
      <div className="w-[42%] shrink-0">
        <Block block={imageBlock} images={images} theme={theme} />
      </div>
      <div className="flex-1 overflow-hidden">{textColumn}</div>
    </div>
  );
}

export function MagazinePage({
  page, pageNumber, totalPages, images, theme, articleTitle,
  className = "", forceSingleColumn = false,
}: {
  page: LayoutPage;
  pageNumber: number;
  totalPages: number;
  images: string[];
  theme: LayoutDoc["theme"];
  articleTitle: string;
  className?: string;
  forceSingleColumn?: boolean;
}) {
  return (
    <div className={`@container relative w-full h-full flex flex-col bg-white overflow-hidden ${className}`}>
      <div className="flex-1 p-[30px] flex flex-col overflow-hidden">
        {page.role === "cover" ? (
          <CoverBody blocks={page.blocks} images={images} theme={theme} />
        ) : page.role === "toc" ? (
          <BlockList blocks={page.blocks} theme={theme} />
        ) : (
          <ContentPageBody
            blocks={page.blocks} images={images} theme={theme}
            mediaLayout={page.mediaLayout ?? "standard"} columns={page.columns}
            forceSingleColumn={forceSingleColumn}
          />
        )}
      </div>
      <div className="px-[30px] pb-[18px] flex items-center justify-between">
        <span className="typo-section-title tracking-[0.2em]" style={{ color: theme.secondary }}>
          SCRATCH &bull; 2025
        </span>
        <span className="text-white typo-caption font-bold px-2.5 py-1 rounded-lg min-w-[28px] text-center" style={{ backgroundColor: theme.accent }}>
          {String(pageNumber).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

function CoverBody({ blocks, images, theme, }: {
  blocks: LayoutBlock[];
  images: string[];
  theme: LayoutDoc["theme"];
}) {
  const byline = blocks.find((b) => b.type === "byline");
  const title = blocks.find((b) => b.type === "title");
  const subtitle = blocks.find((b) => b.type === "subtitle");
  const image = blocks.find((b) => b.type === "image");
  const imgSrc = image?.imageIndex !== undefined ? images[image.imageIndex] : undefined;

  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex flex-col gap-2.5 shrink-0 max-h-[35%] overflow-hidden">
        {byline?.text && <Block block={byline} images={images} theme={theme} />}
        {title?.text && <Block block={title} images={images} theme={theme} />}
        {subtitle?.text && <Block block={subtitle} images={images} theme={theme} />}
      </div>
      {imgSrc ? (
        <div className="flex-1 min-h-0 rounded-xl overflow-hidden relative">
          <img src={imgSrc} alt="Cover" className="w-full h-full object-cover" />
          {image?.caption && (
            <div className="absolute inset-x-0 bottom-0 bg-black/55 text-white typo-caption px-3 py-1.5">
              {image.caption}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 rounded-xl flex items-end p-5" style={{ background: `linear-gradient(135deg, ${theme.accent}22, ${theme.accent}05)` }}>
          <span className="typo-section-title tracking-[0.25em]" style={{ color: theme.accent }}>
            SCRATCH &bull; 2025
          </span>
        </div>
      )}
    </div>
  );
}

export default function LayoutRenderer({ layout, images, isGenerating }: LayoutRendererProps) {
  return (
    <div className="w-full flex flex-col gap-6 items-center relative">
      {isGenerating && (
        <div className="absolute -top-2 right-0 z-20 flex items-center gap-2 bg-primary/10 text-primary typo-caption font-bold px-3 py-1.5 rounded-full border border-primary/20">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>AI is arranging your layout...</span>
        </div>
      )}
      <div className="w-full flex items-center gap-3">
        <div className="flex items-center gap-2 typo-section-title tracking-widest text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>AI Layout &middot; {layout.generatedBy || "auto"}</span>
        </div>
        <div className="h-px flex-1 bg-slate-200" />
        <div className="typo-section-title tracking-widest text-slate-400">
          {layout.pages.length} pages
        </div>
      </div>
      {layout.pages.map((p, idx) => (
        <div key={idx} className="print-page w-[210mm] max-w-full aspect-[1/1.414] rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
          <MagazinePage
            page={p}
            pageNumber={idx + 1}
            totalPages={layout.pages.length}
            images={images}
            theme={layout.theme}
            articleTitle={layout.articleTitle}
          />
        </div>
      ))}
    </div>
  );
}
