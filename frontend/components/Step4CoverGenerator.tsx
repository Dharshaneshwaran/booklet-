"use client";

import React, { useRef, useState } from "react";
import { 
  Sparkles, 
  Upload, 
  Image as ImageIcon, 
  Type, 
  Layers, 
  Palette, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  RefreshCw,
  Check,
  Move,
  SlidersHorizontal,
  Trash2,
  FileImage,
  Zap,
  Users,
  Mic,
  GraduationCap,
  LayoutTemplate
} from "lucide-react";

// =========================================================================
// MAGAZINE PRESET TEMPLATES (static text, baked-in design)
// =========================================================================
type PresetId = "sports-gaming" | "seeds-ai" | "ranveer-show" | "vp-convocation";

interface PresetTemplate {
  id: PresetId;
  name: string;
  description: string;
}

const PRESET_TEMPLATES: PresetTemplate[] = [
  { id: "sports-gaming", name: "PG Programme — Sports & Gaming", description: "Dark editorial cover with programme highlights" },
  { id: "seeds-ai", name: "Scratch — Seeds AI", description: "Magazine cover with featured cover story" },
  { id: "ranveer-show", name: "Scratch — The Ranveer Show", description: "Podcast feature with multi-story sidebar" },
  { id: "vp-convocation", name: "Scratch — VP Convocation", description: "Event commemorative cover" },
];

// All sizes inside the preset cards use `cqw` (container-width) units so the
// design scales with the card itself, not the viewport. Each card declares
// `@container/cover` to act as the query container.

// Masters' Union wordmark (scales with card width via cqw)
function MastersUnionMark() {
  return (
    <div className="flex items-center gap-[1cqw] text-white">
      <Zap className="w-[3.2cqw] h-[3.2cqw] text-primary fill-primary shrink-0" />
      <div className="text-[2.8cqw] leading-[0.95] font-extrabold tracking-tight">
        <div>masters{'\u2019'}</div>
        <div>union</div>
      </div>
    </div>
  );
}

// "scratch" wordmark with the signature lightning S. `fontSize` is set on the
// outer span so the Zap icon (1em) scales together with the letters.
function ScratchWordmark({ sizeCqw = 16 }: { sizeCqw?: number }) {
  return (
    <div
      className="relative inline-flex items-baseline font-black tracking-tight leading-[0.85]"
      style={{ fontSize: `${sizeCqw}cqw` }}
    >
      <span className="text-white">scr</span>
      <span className="relative inline-flex items-center" style={{ width: "0.75em", height: "1em" }}>
        <Zap
          className="text-yellow-400 fill-yellow-400 rotate-[18deg]"
          style={{ width: "1.05em", height: "1.05em", marginLeft: "-0.1em", marginRight: "-0.1em" }}
          strokeWidth={1}
        />
      </span>
      <span className="text-white">tch</span>
    </div>
  );
}

// ---------- Preset 1: Sports Management & Gaming ----------
function PresetSportsGaming() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-slate-950 select-none flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_-10%,rgba(255,90,36,0.35),transparent_45%),radial-gradient(circle_at_85%_5%,rgba(220,38,38,0.22),transparent_45%)]" />
      <div className="absolute inset-x-0 top-[55%] h-[45%] bg-gradient-to-b from-transparent via-black/40 to-black/80" />

      {/* Logo */}
      <div className="absolute top-[4cqw] right-[4cqw] z-20">
        <MastersUnionMark />
      </div>

      {/* Title block */}
      <div className="relative z-10 pl-[5cqw] pr-[22cqw] pt-[6cqw] flex flex-col">
        <p className="text-white text-[3.2cqw] font-medium mb-[1.5cqw]">Post Graduate Programme in</p>
        <h2 className="text-white font-black leading-[0.92] tracking-tight text-[12cqw]">
          Sports<br />Management<br />& Gaming
        </h2>
        <div className="h-[1cqw] w-[40%] rounded-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-orange-500 mt-[2cqw]" />
        <p className="text-white/90 text-[3cqw] leading-snug mt-[3cqw] max-w-[85%]">
          Learn how sports and gaming drive growth for modern businesses.
        </p>
      </div>

      {/* Bottom pills */}
      <div className="relative mt-auto z-10 px-[4cqw] pb-[4cqw] pt-[3cqw] grid grid-cols-3 gap-[3cqw] text-white text-[2.2cqw] leading-[1.2]">
        <div>
          <div className="font-extrabold">16-month full-time</div>
          <div className="opacity-80">(MBA Equivalent)</div>
        </div>
        <div className="border-l border-white/25 pl-[3cqw]">
          <div className="font-extrabold">Industry-Led Sports & Gaming Curriculum</div>
        </div>
        <div className="border-l border-white/25 pl-[3cqw]">
          <div className="font-extrabold">Sports Treks, International Immersions, esports & Gaming Projects</div>
        </div>
      </div>
    </div>
  );
}

// ---------- Preset 2: Scratch — Seeds AI ----------
function PresetSeedsAi() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black select-none">
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-black to-zinc-950" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.06),transparent_60%)]" />

      {/* Issue tag */}
      <div className="absolute top-[3cqw] left-[3cqw] z-20 bg-black/75 text-white text-[2.6cqw] font-bold px-[2cqw] py-[1cqw] rounded-md">
        Scratch • Issue 1 • 86 pages
      </div>

      {/* Big scratch wordmark */}
      <div className="relative z-10 pt-[12cqw] flex justify-center">
        <ScratchWordmark sizeCqw={20} />
      </div>
      {/* squiggle accent */}
      <div className="relative z-10 mx-auto h-[1cqw] w-[60%] mt-[1cqw] rounded-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-orange-500 opacity-70" />

      {/* Subject area (people placeholder) */}
      <div className="relative z-0 mt-[2cqw] mx-[6cqw] h-[48%] rounded-lg bg-gradient-to-b from-zinc-800/70 to-zinc-950/80 flex items-end justify-center overflow-hidden">
        <Users className="text-zinc-700/70" style={{ width: "30%", height: "auto" }} strokeWidth={1.2} />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-black" />
      </div>

      {/* Left blurb */}
      <div className="absolute left-[3cqw] top-[40%] z-20 max-w-[36%] text-white">
        <div className="font-extrabold text-[3.4cqw] leading-tight">PwC x<br />Masters{'\u2019'} Union</div>
        <p className="text-[2.4cqw] mt-[1cqw] leading-snug opacity-90">
          An Industry-First Collaboration: Reimagining Classrooms with AI
        </p>
      </div>

      {/* Right blurb */}
      <div className="absolute right-[3cqw] top-[40%] z-20 max-w-[36%] text-white text-right">
        <div className="font-extrabold text-[3.4cqw] leading-tight">2025 India<br />Outlook</div>
        <p className="text-[2.4cqw] mt-[1cqw] leading-snug opacity-90">
          5 Key Sectors to Watch-out For
        </p>
      </div>

      {/* Bottom title */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-[4cqw] pb-[4cqw] text-center">
        <h3 className="font-black tracking-tight text-[14cqw] leading-[0.9]">
          <span className="text-cyan-300">Seeds</span>{' '}
          <span className="text-white">AI</span>
        </h3>
        <p className="text-white/85 text-[2.4cqw] mt-[1.5cqw] leading-snug">
          A Campus Startup Transforming Customer Service Through Intelligent Voice Bots
        </p>
      </div>
    </div>
  );
}

// ---------- Preset 3: Scratch — The Ranveer Show ----------
function PresetRanveerShow() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-slate-950 select-none">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(80,120,200,0.18),transparent_55%)]" />

      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-[4cqw] pt-[3cqw]">
        <span className="text-white/90 text-[2.6cqw] font-bold tracking-wide">VOLUME 01. ISSUE 04</span>
        <MastersUnionMark />
      </div>

      {/* Big scratch logo */}
      <div className="relative z-10 mt-[2cqw] flex justify-center">
        <ScratchWordmark sizeCqw={18} />
      </div>

      {/* Scene placeholder */}
      <div className="relative z-0 mt-[2cqw] mx-[4cqw] h-[40%] rounded-lg bg-gradient-to-b from-amber-900/30 via-slate-900/70 to-black/85 flex items-center justify-center overflow-hidden">
        <Mic className="text-amber-300/45" style={{ width: "22%", height: "auto" }} strokeWidth={1.2} />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-black" />
      </div>

      {/* Centerpiece title */}
      <div className="absolute inset-x-0 top-[60%] z-20 text-center text-white px-[4cqw]">
        <p className="text-[2.8cqw] italic opacity-85">The</p>
        <h3 className="font-serif italic font-black text-[10cqw] leading-[0.95]">
          Ranveer Show
        </h3>
        <p className="text-[2.4cqw] mt-[1cqw] opacity-90">
          Hosts <span className="italic">Dr. Nandini Seth</span> to Decode AI
        </p>
      </div>

      {/* Four-corner blurbs */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-[3cqw] grid grid-cols-2 gap-x-[3cqw] gap-y-[2cqw] text-white text-[2.2cqw] leading-tight">
        <div>
          <div className="font-extrabold">Pitch Perfect at VIP Demo Day</div>
          <p className="opacity-75 mt-[0.5cqw]">150+ VCs, 16 Startups, 1 Funding Opportunity</p>
        </div>
        <div className="text-right">
          <div className="font-extrabold">Celebrities Love Blue Brew</div>
          <p className="opacity-75 mt-[0.5cqw]">Will Investors Buy In?</p>
        </div>
        <div>
          <div className="font-extrabold">Zepto{'\u2019'}s Chandan Mendiratta</div>
          <p className="opacity-75 mt-[0.5cqw]">On Colour Psychology and Brand Building</p>
        </div>
        <div className="text-right">
          <div className="font-extrabold">Bold Care{'\u2019'}s Founders</div>
          <p className="opacity-75 mt-[0.5cqw]">On Building a Viral Sexual Wellness Brand</p>
        </div>
      </div>
    </div>
  );
}

// ---------- Preset 4: Hon'ble VP of India — 4th Convocation ----------
function PresetVpConvocation() {
  return (
    <div className="@container/cover relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-slate-950 select-none">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-zinc-950 to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(250,200,40,0.12),transparent_60%)]" />

      {/* Logo top-left */}
      <div className="absolute top-[3cqw] left-[3cqw] z-20">
        <MastersUnionMark />
      </div>

      {/* scratch wordmark */}
      <div className="relative z-10 pt-[10cqw] flex justify-center">
        <ScratchWordmark sizeCqw={20} />
      </div>

      {/* Convocation scene placeholder */}
      <div className="relative z-0 mt-[2cqw] mx-[5cqw] h-[42%] rounded-lg bg-gradient-to-b from-yellow-900/30 via-slate-900/80 to-black/85 flex items-center justify-center overflow-hidden">
        <GraduationCap className="text-yellow-300/45" style={{ width: "25%", height: "auto" }} strokeWidth={1.2} />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-black" />
      </div>

      {/* Bottom title block */}
      <div className="absolute inset-x-0 bottom-0 z-20 p-[4cqw] text-white">
        <h3 className="font-black leading-[0.92] tracking-tight text-[11cqw]">
          <span className="text-white">Hon{'\u2019'}ble</span><br />
          <span className="text-cyan-300">Vice President</span><br />
          <span className="text-white">of India</span>
        </h3>
        <p className="text-white/90 text-[3cqw] font-bold mt-[2cqw] leading-snug">
          At Masters{'\u2019'} Union 4th Convocation
        </p>
      </div>
    </div>
  );
}

function PresetCover({ id }: { id: PresetId }) {
  if (id === "sports-gaming") return <PresetSportsGaming />;
  if (id === "seeds-ai") return <PresetSeedsAi />;
  if (id === "ranveer-show") return <PresetRanveerShow />;
  return <PresetVpConvocation />;
}

interface CoverData {
  title: string;
  subtitle: string;
  author: string;
  institution: string;
  style: string;
  color: string;
  font: string;
  align: string;
  glow: boolean;
  blur: boolean;
  overlay: boolean;
  shadow: boolean;
  bgEnhance: boolean;
  bgGrad: string;
  customImage?: string;
  customTextColor: string;
  titleFontSize: number;
  titleYPos: number;
  blurIntensity: number;
  overlayOpacity: number;
}

interface Step4CoverGeneratorProps {
  articleTitle: string;
  uploadedImages?: string[];
  onContinue: (coverData: CoverData) => void;
}

export default function Step4CoverGenerator({ articleTitle, uploadedImages = [], onContinue }: Step4CoverGeneratorProps) {
  // Input fields
  const [title, setTitle] = useState(articleTitle || "Post-Quantum Consensus Frameworks");
  const [subtitle, setSubtitle] = useState("Lattice-Based Security for Decentralized Consensus Networks");
  const [author, setAuthor] = useState("SNS Research Consortium");
  const [institution, setInstitution] = useState("Global Blockchain Institute");

  // Cover settings
  const [selectedStyle, setSelectedStyle] = useState("magazine"); // magazine, neon, glass, gradient, academic, minimal, creative
  const [themeColor, setThemeColor] = useState("blue"); // blue, orange, purple, dark, light
  const [typography, setTypography] = useState("elegant"); // modern, bold, elegant, minimal, magazine
  const [alignment, setAlignment] = useState("left"); // left, center, right
  
  // Custom typography overrides
  const [titleFontSize, setTitleFontSize] = useState(28); // in pixels
  const [titleYPos, setTitleYPos] = useState(45); // percent height from top
  const [customTextColor, setCustomTextColor] = useState("#ffffff");
  const [blurIntensity, setBlurIntensity] = useState(8); // in pixels
  const [overlayOpacity, setOverlayOpacity] = useState(40); // in percent
  
  // Custom Reference image state
  const [customImage, setCustomImage] = useState<string | null>(null);
  const customFileInputRef = useRef<HTMLInputElement>(null);

  // Preset template selection (static, fully baked covers)
  const [selectedPreset, setSelectedPreset] = useState<PresetId>("sports-gaming");

  // Static cover data for each preset (used when the user picks one and continues)
  const presetCoverData: Record<PresetId, CoverData> = {
    "sports-gaming": {
      title: "Sports Management & Gaming",
      subtitle: "Learn how sports and gaming drive growth for modern businesses.",
      author: "Masters' Union",
      institution: "Post Graduate Programme",
      style: "magazine",
      color: "dark",
      font: "bold",
      align: "left",
      glow: false,
      blur: false,
      overlay: true,
      shadow: true,
      bgEnhance: true,
      bgGrad: "from-slate-900 via-slate-950 to-black",
      customTextColor: "#ffffff",
      titleFontSize: 44,
      titleYPos: 25,
      blurIntensity: 0,
      overlayOpacity: 50,
    },
    "seeds-ai": {
      title: "Seeds AI",
      subtitle: "A Campus Startup Transforming Customer Service Through Intelligent Voice Bots",
      author: "Scratch Magazine",
      institution: "Masters' Union • Issue 1",
      style: "magazine",
      color: "dark",
      font: "magazine",
      align: "center",
      glow: false,
      blur: false,
      overlay: true,
      shadow: true,
      bgEnhance: true,
      bgGrad: "from-zinc-900 via-black to-zinc-950",
      customTextColor: "#67e8f9",
      titleFontSize: 40,
      titleYPos: 70,
      blurIntensity: 0,
      overlayOpacity: 30,
    },
    "ranveer-show": {
      title: "The Ranveer Show",
      subtitle: "Hosts Dr. Nandini Seth to Decode AI",
      author: "Scratch Magazine",
      institution: "Masters' Union • Volume 01, Issue 04",
      style: "magazine",
      color: "dark",
      font: "elegant",
      align: "center",
      glow: true,
      blur: false,
      overlay: true,
      shadow: true,
      bgEnhance: true,
      bgGrad: "from-slate-900 via-slate-950 to-black",
      customTextColor: "#ffffff",
      titleFontSize: 36,
      titleYPos: 55,
      blurIntensity: 0,
      overlayOpacity: 40,
    },
    "vp-convocation": {
      title: "Hon'ble Vice President of India",
      subtitle: "At Masters' Union 4th Convocation",
      author: "Scratch Magazine",
      institution: "Masters' Union • Volume 01, Issue 02",
      style: "magazine",
      color: "dark",
      font: "bold",
      align: "left",
      glow: false,
      blur: false,
      overlay: true,
      shadow: true,
      bgEnhance: true,
      bgGrad: "from-slate-900 via-zinc-950 to-black",
      customTextColor: "#ffffff",
      titleFontSize: 42,
      titleYPos: 65,
      blurIntensity: 0,
      overlayOpacity: 35,
    },
  };

  const handleUsePreset = () => {
    onContinue(presetCoverData[selectedPreset]);
  };

  // Apply preset values into all studio state so the live canvas below mirrors
  // the selected preset card.
  const applyPresetToStudio = (id: PresetId) => {
    setSelectedPreset(id);
    const d = presetCoverData[id];
    setTitle(d.title);
    setSubtitle(d.subtitle);
    setAuthor(d.author);
    setInstitution(d.institution);
    setSelectedStyle(d.style);
    setThemeColor(d.color);
    setTypography(d.font);
    setAlignment(d.align);
    setGlow(d.glow);
    setShadow(d.shadow);
    setDepthEffect(d.bgEnhance);
    setCustomTextColor(d.customTextColor);
    setTitleFontSize(d.titleFontSize);
    setTitleYPos(d.titleYPos);
    setBlurIntensity(d.blurIntensity);
    setOverlayOpacity(d.overlayOpacity);
    setCustomImage(null);
    setSelectedRefImg(null);
  };

  // Toggles
  const [glow, setGlow] = useState(true);
  const [shadow, setShadow] = useState(true);
  const [depthEffect, setDepthEffect] = useState(true); // SNS depth layer effect

  // References State
  const [selectedRefImg, setSelectedRefImg] = useState<number | null>(0);
  const [refAnalysis, setRefAnalysis] = useState({
    colors: ["#1e3a8a", "#0f766e", "#f97316", "#3b82f6", "#020617"],
    theme: "Abstract Quantum Neural Mesh",
    objects: ["Grid Structure (94%)", "Silicon Paths (82%)", "Glow Dots (75%)"]
  });

  const [activeVariation, setActiveVariation] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  // Reference images library (mock previews)
  const refImages = [
    { id: 0, name: "Quantum Abstract", colors: ["#1e3a8a", "#0f766e", "#f97316", "#3b82f6", "#020617"], theme: "Abstract Quantum Neural Mesh", objects: ["Grid Structure (94%)", "Silicon Paths (82%)", "Glow Dots (75%)"], grad: "from-blue-900 via-slate-900 to-indigo-900" },
    { id: 1, name: "Cyberpunk Glow", colors: ["#ea580c", "#c026d3", "#06b6d4", "#111827", "#f43f5e"], theme: "Neon Cybernetic Overlay", objects: ["Glow Lines (96%)", "Geometric Ring (89%)", "Circuit Node (71%)"], grad: "from-purple-950 via-slate-950 to-orange-950" },
    { id: 2, name: "Scientific Monolith", colors: ["#334155", "#475569", "#0f172a", "#f1f5f9", "#cbd5e1"], theme: "High-Contrast Monolith Architecture", objects: ["Monolith Slab (98%)", "Sun Rays (84%)", "Desert Base (68%)"], grad: "from-slate-800 via-zinc-900 to-neutral-950" },
  ];

  // 6 Styles configuration
  const stylesConfig = [
    { id: "magazine", label: "Magazine", desc: "Elegant high-contrast layout" },
    { id: "neon", label: "Neon Glow", desc: "Futuristic glow textures" },
    { id: "glass", label: "Glassmorphic", desc: "Translucent float card" },
    { id: "minimal", label: "Minimalist", desc: "High whitespace, clean border" },
    { id: "academic", label: "Academic", desc: "Formal double frame layout" },
    { id: "creative", label: "Creative Mesh", desc: "Organic vibrant color blending" },
  ];

  // 4 Preconfigured lock-screen variation layouts based on Style selection
  const variations = [
    { id: 0, name: "Editorial Signature", desc: "Bold title with top-heavy metadata", style: "magazine", typ: "magazine", color: "blue", align: "left", yPos: 35, fontSize: 32, fontColor: "#ffffff" },
    { id: 1, name: "Mono Studio", desc: "Monospace code block layout", style: "minimal", typ: "minimal", color: "dark", align: "left", yPos: 65, fontSize: 24, fontColor: "#38bdf8" },
    { id: 2, name: "Neon Cyberpunk", desc: "Glowing card with abstract backdrop", style: "neon", typ: "bold", color: "orange", align: "center", yPos: 40, fontSize: 36, fontColor: "#f97316" },
    { id: 3, name: "Glassmorphic Ambient", desc: "Translucent card center-aligned", style: "glass", typ: "modern", color: "purple", align: "center", yPos: 45, fontSize: 28, fontColor: "#ffffff" },
  ];

  const handleRefImageSelect = (idx: number) => {
    setCustomImage(null); // Clear custom image upload if sample selected
    setSelectedRefImg(idx);
    setRefAnalysis({
      colors: refImages[idx].colors,
      theme: refImages[idx].theme,
      objects: refImages[idx].objects
    });
    // Dynamically apply style suggestion
    if (idx === 1) {
      setThemeColor("orange");
      setSelectedStyle("neon");
      setCustomTextColor("#fb923c");
    } else if (idx === 2) {
      setThemeColor("dark");
      setSelectedStyle("academic");
      setCustomTextColor("#e2e8f0");
    } else {
      setThemeColor("blue");
      setSelectedStyle("magazine");
      setCustomTextColor("#ffffff");
    }
  };

  const handleCustomImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomImage(event.target.result as string);
          setSelectedRefImg(null);
          setRefAnalysis({
            colors: ["#f97316", "#3b82f6", "#a855f7", "#ffffff", "#000000"],
            theme: "Custom Uploaded Mesh",
            objects: ["Custom Canvas Graphic (99%)", "Vibrant Nodes (80%)"]
          });
          setSelectedStyle("creative");
          setThemeColor("orange");
          setCustomTextColor("#ffffff");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 1200);
  };

  // Select variation
  const selectVariation = (idx: number) => {
    setActiveVariation(idx);
    const varItem = variations[idx];
    setSelectedStyle(varItem.style);
    setTypography(varItem.typ);
    setThemeColor(varItem.color);
    setAlignment(varItem.align);
    setTitleYPos(varItem.yPos);
    setTitleFontSize(varItem.fontSize);
    setCustomTextColor(varItem.fontColor);
  };

  // Determine dynamic typography class
  const getTypographyClass = () => {
    if (typography === "modern") return "font-sans font-bold tracking-tight";
    if (typography === "bold") return "font-sans font-extrabold uppercase tracking-wide";
    if (typography === "elegant") return "font-serif italic font-medium";
    if (typography === "minimal") return "font-mono tracking-widest uppercase font-semibold";
    if (typography === "magazine") return "font-serif font-black tracking-normal";
    return "font-sans font-bold";
  };

  // Determine gradient / background styles
  const getBgStyle = () => {
    if (customImage) {
      return {
        backgroundImage: `url(${customImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      };
    }
    return {};
  };

  const getGradientClass = () => {
    if (customImage) return "";
    if (themeColor === "blue") return "from-blue-600/40 via-slate-900 to-indigo-900/60";
    if (themeColor === "orange") return "from-orange-600/40 via-slate-900 to-pink-900/60";
    if (themeColor === "purple") return "from-purple-600/40 via-slate-900 to-indigo-950";
    if (themeColor === "dark") return "from-zinc-800 via-neutral-900 to-black";
    if (themeColor === "light") return "from-slate-100 via-zinc-200 to-slate-200";
    return refImages[selectedRefImg || 0].grad;
  };

  const getCardStyle = () => {
    if (selectedStyle === "magazine") {
      return "bg-transparent border-none shadow-none p-0 max-w-full text-white";
    }
    if (selectedStyle === "neon") {
      let neonShadow = "shadow-[0_0_20px_rgba(59,130,246,0.3)] border-blue-500/40";
      if (themeColor === "orange") neonShadow = "shadow-[0_0_20px_rgba(249,115,22,0.3)] border-orange-500/40";
      if (themeColor === "purple") neonShadow = "shadow-[0_0_20px_rgba(168,85,247,0.3)] border-purple-500/40";
      if (themeColor === "dark") neonShadow = "shadow-[0_0_20px_rgba(255,255,255,0.1)] border-zinc-700/40";
      if (themeColor === "light") neonShadow = "shadow-[0_0_20px_rgba(0,0,0,0.05)] border-slate-300/40";
      return `p-5 rounded-2xl border bg-black/75 backdrop-blur-md ${neonShadow}`;
    }
    if (selectedStyle === "glass") {
      return "p-6 rounded-3xl bg-white/10 dark:bg-black/35 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl";
    }
    if (selectedStyle === "academic") {
      return "p-6 rounded-none bg-white dark:bg-slate-900 border-4 border-double border-slate-800 dark:border-slate-200 text-slate-800 dark:text-slate-100 shadow-md";
    }
    if (selectedStyle === "minimal") {
      return "p-4 rounded-2xl bg-slate-900/60 border-l-4 border-l-blue-500 border-y-0 border-r-0 max-w-md";
    }
    if (selectedStyle === "creative") {
      return "p-5 rounded-2xl bg-gradient-to-tr from-white/10 to-white/5 backdrop-blur-lg border border-white/10 shadow-lg relative overflow-hidden";
    }
    return "p-5 rounded-2xl";
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto py-2">
      {/* ============================================================== */}
      {/* MAGAZINE PRESET TEMPLATES — static text, ready-to-use covers     */}
      {/* ============================================================== */}
      <section className="glass-panel rounded-3xl p-5 flex flex-col gap-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-primary" />
            <h2 className="text-base font-bold tracking-tight text-slate-800 dark:text-slate-100">
              Magazine Presets
            </h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              Ready-to-Use
            </span>
          </div>
          <button
            onClick={handleUsePreset}
            className="bg-primary hover:bg-primary-hover text-white font-bold text-xs px-6 py-3 rounded-2xl flex items-center gap-1.5 transition-all shadow-md shadow-primary/10 active:scale-[0.98] cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Use This Template</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-2">
          Pick one of the four hand-built Masters{'\u2019'} Union / Scratch covers below. All text on each preset is locked in.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {PRESET_TEMPLATES.map((p) => {
            const isActive = selectedPreset === p.id;
            return (
              <button
                key={p.id}
                onClick={() => applyPresetToStudio(p.id)}
                className={`group relative text-left flex flex-col gap-2 rounded-2xl p-2 border-2 transition-all ${
                  isActive
                    ? "border-primary shadow-lg shadow-primary/15 scale-[0.99] bg-primary/5"
                    : "border-transparent hover:border-slate-300 dark:hover:border-slate-700"
                }`}
                aria-pressed={isActive}
              >
                <PresetCover id={p.id} />
                <div className="flex items-start justify-between gap-2 px-1 pt-1">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-tight">
                      {p.name}
                    </span>
                    <span className="text-[9.5px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                      {p.description}
                    </span>
                  </div>
                  {isActive && (
                    <span className="shrink-0 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          or customize your own
        </span>
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <span>SNS Live Cover Studio</span>
        </h2>
        <span className="text-xs text-orange-500 font-bold uppercase tracking-wider bg-orange-500/10 px-3 py-1 rounded-full">
          Layout Engine
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Reference Image & Extraction */}
        <div className="lg:col-span-3 glass-panel rounded-3xl p-5 flex flex-col gap-5 justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Backdrop Reference
              </h3>
              {customImage && (
                <button 
                  onClick={() => { setCustomImage(null); setSelectedRefImg(0); }}
                  className="text-[10px] text-red-500 hover:text-red-600 font-bold flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Custom Image Upload Dropzone */}
            <div 
              onClick={() => customFileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                customImage 
                  ? "border-emerald-500/50 bg-emerald-500/5" 
                  : "border-slate-200 dark:border-slate-850 hover:border-primary/40"
              }`}
            >
              <input 
                type="file" 
                ref={customFileInputRef} 
                onChange={handleCustomImageChange} 
                accept="image/*" 
                className="hidden" 
              />
              {customImage ? (
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <FileImage className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold truncate max-w-[150px]">Custom Cover Active</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <Upload className="w-5 h-5 text-slate-400 mb-1.5 animate-float" />
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Upload Reference Image</span>
                  <span className="text-[9px] text-slate-400 mt-0.5">Depth layer effect uses this image</span>
                </div>
              )}
            </div>

            {/* Simulated preset library */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] text-slate-400 font-semibold mb-1 block">Choose a sample asset:</span>
              <div className="grid grid-cols-3 gap-2">
                {refImages.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => handleRefImageSelect(img.id)}
                    className={`h-14 rounded-xl relative overflow-hidden border-2 transition-all ${
                      selectedRefImg === img.id && !customImage
                        ? "border-primary scale-[0.98] shadow-md shadow-primary/10"
                        : "border-card-border hover:border-primary/30"
                    }`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${img.grad} flex items-center justify-center`}>
                      <ImageIcon className="w-4 h-4 text-white/55" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {uploadedImages.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-slate-400 font-semibold mb-1 block">Use uploaded article media:</span>
                <div className="grid grid-cols-3 gap-2">
                  {uploadedImages.slice(0, 3).map((image, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setCustomImage(image);
                        setSelectedRefImg(null);
                        setSelectedStyle("magazine");
                        setThemeColor("orange");
                        setCustomTextColor("#ffffff");
                        setRefAnalysis({
                          colors: ["#f15a24", "#00a859", "#0f172a", "#ffffff", "#f39200"],
                          theme: "Uploaded article visual",
                          objects: ["Article image", "Reference chart", "Cover-safe crop"]
                        });
                      }}
                      className="h-14 rounded-xl relative overflow-hidden border-2 border-card-border hover:border-primary/40 transition-all"
                      aria-label={`Use uploaded media ${index + 1} as cover reference`}
                    >
                      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Palette Analysis */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col gap-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                AI Palette Extraction
              </span>
              <div className="flex items-center gap-1.5">
                {refAnalysis.colors.map((color, cIdx) => (
                  <button 
                    key={cIdx} 
                    className="w-7 h-7 rounded-full border border-white/20 shadow-inner flex items-center justify-center cursor-pointer hover:scale-110 transition-transform relative"
                    style={{ backgroundColor: color }}
                    onClick={() => setCustomTextColor(color)}
                    title={`Click to set font color to ${color}`}
                  >
                    {customTextColor === color && (
                      <Check className="w-3.5 h-3.5 text-white mix-blend-difference font-bold" />
                    )}
                  </button>
                ))}
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/40 p-3.5 rounded-2xl border border-card-border text-[10px] text-slate-600 dark:text-slate-400 mt-1 flex flex-col gap-1.5">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-200">Suggested Theme:</span> {refAnalysis.theme}
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800/80 pt-1.5 mt-1">
                  <span className="font-bold text-slate-700 dark:text-slate-200 block mb-1">Semantic Components:</span>
                  <div className="flex flex-wrap gap-1">
                    {refAnalysis.objects.map((obj, oIdx) => (
                      <span key={oIdx} className="bg-slate-200 dark:bg-slate-800 text-[9px] px-1.5 py-0.5 rounded font-semibold text-slate-500">
                        {obj}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-card-border pt-4">
            <div className="p-3 bg-orange-50/50 dark:bg-orange-950/10 border border-primary/10 rounded-2xl text-[10px] text-slate-500 leading-relaxed flex gap-2" style={{ backgroundColor: "#fff7ed" }}>
              <Sparkles className="w-4 h-4 text-primary shrink-0" />
              <span>The depth layer segments visual items to layer title elements dynamically.</span>
            </div>
          </div>
        </div>

        {/* Middle Column: Layout customizer knobs */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-5 flex flex-col gap-5 overflow-y-auto max-h-[600px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            <span>Layout Customizer</span>
          </h3>

          {/* Texts inputs */}
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Article Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-card-border outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Subtitle / Description</label>
              <textarea
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-card-border outline-none focus:border-primary/50 resize-none h-14"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Author</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-card-border outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Institution</label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-card-border outline-none focus:border-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Sliders for layout placement */}
          <div className="flex flex-col gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            
            {/* Y-Position Offset (Placement) */}
            <div>
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><Move className="w-3.5 h-3.5" /> Vertical Title Y-Position</span>
                <span className="font-mono text-primary">{titleYPos}%</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="80" 
                value={titleYPos} 
                onChange={(e) => setTitleYPos(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Title Font Size */}
            <div>
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><Type className="w-3.5 h-3.5" /> Title Font Size</span>
                <span className="font-mono text-primary">{titleFontSize}px</span>
              </div>
              <input 
                type="range" 
                min="16" 
                max="44" 
                value={titleFontSize} 
                onChange={(e) => setTitleFontSize(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Background Blur Intensity */}
            <div>
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Background Blur</span>
                <span className="font-mono text-primary">{blurIntensity}px</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="24" 
                value={blurIntensity} 
                onChange={(e) => setBlurIntensity(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Backdrop Dark overlay opacity */}
            <div>
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Vignette Overlay Opacity</span>
                <span className="font-mono text-primary">{overlayOpacity}%</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="90" 
                value={overlayOpacity} 
                onChange={(e) => setOverlayOpacity(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Custom Font Color Picker */}
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 mb-2 block flex items-center gap-1">
                <Palette className="w-3.5 h-3.5" /> Custom Font Color
              </span>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  value={customTextColor} 
                  onChange={(e) => setCustomTextColor(e.target.value)}
                  className="w-10 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <input 
                  type="text" 
                  value={customTextColor} 
                  onChange={(e) => setCustomTextColor(e.target.value)}
                  className="text-xs font-mono font-bold px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-card-border rounded-xl w-28 uppercase"
                />
              </div>
            </div>

            {/* Style Layout Selector */}
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 mb-2 block">Cover Style</span>
              <div className="grid grid-cols-3 gap-1.5">
                {stylesConfig.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStyle(s.id)}
                    className={`text-[10px] font-bold px-2 py-2 rounded-xl border transition-all ${
                      selectedStyle === s.id
                        ? "bg-primary border-transparent text-white shadow-sm"
                        : "bg-slate-50 dark:bg-slate-900 border-card-border text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Typography selection */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 block">Font Typography</span>
                <select
                  value={typography}
                  onChange={(e) => setTypography(e.target.value)}
                  className="w-full text-xs font-semibold px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-card-border outline-none"
                >
                  <option value="modern">Modern Sans</option>
                  <option value="bold">Heavy Bold</option>
                  <option value="elegant">Elegant Serif</option>
                  <option value="minimal">Tech Mono</option>
                  <option value="magazine">Black Serif</option>
                </select>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 block">Text Alignment</span>
                <div className="flex gap-1">
                  {[
                    { id: "left", icon: AlignLeft },
                    { id: "center", icon: AlignCenter },
                    { id: "right", icon: AlignRight },
                  ].map((a) => {
                    const Icon = a.icon;
                    return (
                      <button
                        key={a.id}
                        onClick={() => setAlignment(a.id)}
                        className={`flex-1 py-2 rounded-xl border flex items-center justify-center transition-all ${
                          alignment === a.id
                            ? "bg-slate-200 dark:bg-slate-800 border-transparent text-slate-800 dark:text-white"
                            : "bg-slate-50 dark:bg-slate-900 border-card-border text-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Signature effect toggles */}
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 mb-2 block">Special Effects</span>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={depthEffect} onChange={() => setDepthEffect(!depthEffect)} className="rounded text-primary" />
                  <span>Depth Layer</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={glow} onChange={() => setGlow(!glow)} className="rounded text-primary" />
                  <span>Subtle Typography Glow</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={shadow} onChange={() => setShadow(!shadow)} className="rounded text-primary" />
                  <span>Overlay Drop Shadow</span>
                </label>
                <button 
                  onClick={() => {
                    setThemeColor(themeColor === "orange" ? "blue" : themeColor === "blue" ? "purple" : "orange");
                  }}
                  className="text-[9px] text-primary font-bold hover:underline text-left"
                >
                  Rotate Base Palette
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleGenerate}
              className="bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 border border-card-border active:scale-[0.98] transition-all"
            >
              <RefreshCw className="w-4 h-4 animate-spin" style={{ animationPlayState: isGenerating ? 'running' : 'paused' }} />
              <span>Regenerate</span>
            </button>
            <button
              onClick={handleGenerate}
              className="bg-primary hover:bg-primary-hover text-white font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 shadow-md shadow-primary/10 active:scale-[0.98] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Cover</span>
            </button>
          </div>
        </div>

        {/* Right Column: Live 16:9 Preview & Carousel */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
            Studio Live Canvas (16:9 Magazine View)
          </h3>

          {/* Large Live Canvas Render */}
          <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col p-6 select-none bg-slate-950 group">
            
            {/* Blurred base background layer */}
            <div 
              className={`absolute inset-0 transition-all duration-700 z-0 bg-gradient-to-br ${getGradientClass()}`}
              style={{ 
                ...getBgStyle(),
                filter: `blur(${blurIntensity}px)`,
                transform: "scale(1.08)" // avoids blurred borders
              }}
            />
            
            {/* Fine Grid overlay */}
            <div className="absolute inset-0 grid-bg opacity-15 z-0" />
            
            {/* Floating Soft Ambient Light */}
            {glow && (
              <div 
                className="absolute w-44 h-44 rounded-full blur-3xl opacity-40 z-0 animate-float"
                style={{ 
                  backgroundColor: customTextColor,
                  top: "20%",
                  right: "20%"
                }}
              />
            )}

            {/* Dark overlay with opacity slider */}
            <div 
              className="absolute inset-0 bg-slate-950 z-0 pointer-events-none" 
              style={{ opacity: overlayOpacity / 100 }}
            />

            {/* TOP HEADER */}
            <div className="relative z-10 flex justify-between items-center text-[9px] text-white/60 font-mono uppercase tracking-widest">
              <span>Vol. 24 / Issue 6</span>
              <span>{institution || "Global Blockchain Institute"}</span>
            </div>

            {/* Layered title block (depth effect) */}
            <div 
              className={`relative z-10 flex flex-col leading-tight transition-all duration-300 w-full`}
              style={{
                marginTop: `${titleYPos - 25}%`,
                textAlign: alignment as React.CSSProperties["textAlign"],
                alignItems: alignment === "left" ? "flex-start" : alignment === "right" ? "flex-end" : "center"
              }}
            >
              {/* Optional translucent backing element for creative styling */}
              <div className={getCardStyle()}>
                {depthEffect && (
                  <span className="text-[9px] bg-primary/20 border border-primary/30 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-wider mb-2.5 inline-block">
                    DEPTH STICK LAYER
                  </span>
                )}
                
                <h4 
                  className={`leading-none ${getTypographyClass()} ${shadow ? "shadow-sm drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]" : ""}`}
                  style={{ 
                    fontSize: `${titleFontSize}px`,
                    color: customTextColor
                  }}
                >
                  {title || "Untitled Document"}
                </h4>
                
                <p className="text-[10px] text-white/70 dark:text-slate-300/80 mt-2 leading-relaxed line-clamp-2 max-w-md">
                  {subtitle || "No abstract provided."}
                </p>

                <div className="border-t border-white/10 pt-2.5 mt-3.5 flex items-center justify-between text-[9px] text-white/50 w-full font-mono uppercase">
                  <span>Author: {author || "SNS AI"}</span>
                  <span className="bg-white/10 px-2 py-0.5 rounded text-[8px]">
                    POST-QUANTUM
                  </span>
                </div>
              </div>
            </div>

            {/* Live generation loading overlay */}
            {isGenerating && (
              <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-sm flex items-center justify-center gap-2">
                <div className="w-8 h-8 rounded-full border-4 border-t-primary border-r-transparent border-slate-700 animate-spin" />
                <span className="text-white text-xs font-semibold">Repainting studio canvas...</span>
              </div>
            )}
          </div>

          {/* Carousel variations gallery */}
          <div className="flex flex-col gap-2 mt-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 px-1">Studio variations gallery</span>
            <div className="grid grid-cols-4 gap-2">
              {variations.map((v) => {
                const isActive = activeVariation === v.id;
                
                // Base background representation class
                let representationClass = "from-blue-900 to-indigo-950";
                if (v.color === "orange") representationClass = "from-purple-950 to-orange-950";
                if (v.color === "dark") representationClass = "from-slate-800 to-neutral-950";
                if (v.color === "purple") representationClass = "from-pink-900 to-indigo-950";

                return (
                  <button
                    key={v.id}
                    onClick={() => selectVariation(v.id)}
                    className={`h-16 rounded-xl border relative overflow-hidden transition-all duration-300 ${
                      isActive 
                        ? "border-primary shadow-md ring-2 ring-primary/20 scale-[0.98]" 
                        : "border-card-border hover:border-slate-350 dark:hover:border-slate-700 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* Render mini color backdrop */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${representationClass} flex flex-col justify-between p-1.5 text-[8px] text-white`}>
                      <span className="font-mono text-[7px] text-white/50 block truncate uppercase leading-none">{v.style}</span>
                      <span className="font-bold leading-none line-clamp-1 text-left">{v.name}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Continue Action */}
          <div className="flex justify-end mt-4">
            <button
              onClick={() => onContinue({
                title, subtitle, author, institution,
                style: selectedStyle, color: themeColor, font: typography, align: alignment,
                glow, blur: blurIntensity > 0, overlay: true, shadow, bgEnhance: depthEffect,
                bgGrad: customImage ? "" : getGradientClass(),
                customImage: customImage || undefined,
                customTextColor,
                titleFontSize,
                titleYPos,
                blurIntensity,
                overlayOpacity
              })}
              className="bg-primary hover:bg-primary-hover text-white font-bold text-xs px-8 py-3.5 rounded-2xl flex items-center gap-1.5 transition-all shadow-md shadow-primary/10 active:scale-[0.98] cursor-pointer"
            >
              <span>Use This Cover</span>
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
