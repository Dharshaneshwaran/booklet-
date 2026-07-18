"use client";

import React, { useState, useCallback, memo } from "react";
import {
  Sparkles,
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
  LayoutTemplate,
} from "lucide-react";
import { motion } from "framer-motion";
import UploadPanel from "./UploadPanel";
import LivePreviewGrid from "./LivePreviewGrid";
import EditorSync, { type EditorSyncData } from "./EditorSync";

type PresetId = "sports-gaming" | "seeds-ai" | "ranveer-show" | "vp-convocation";

interface PresetTemplate {
  id: PresetId;
  name: string;
  description: string;
}

const PRESET_TEMPLATES: PresetTemplate[] = [
  { id: "sports-gaming", name: "PG Programme — Sports & Gaming", description: "Light editorial cover with programme highlights" },
  { id: "seeds-ai", name: "Scratch — Seeds AI", description: "Magazine cover with featured cover story" },
  { id: "ranveer-show", name: "Scratch — The Ranveer Show", description: "Podcast feature with multi-story sidebar" },
  { id: "vp-convocation", name: "Scratch — VP Convocation", description: "Event commemorative cover" },
];

import PresetSportsGaming from "./presets/PresetSportsGaming";
import PresetSeedsAi from "./presets/PresetSeedsAi";
import PresetRanveerShow from "./presets/PresetRanveerShow";
import PresetVpConvocation from "./presets/PresetVpConvocation";

function PresetCover({ id }: { id: PresetId }) {
  if (id === "sports-gaming") return <PresetSportsGaming />;
  if (id === "seeds-ai") return <PresetSeedsAi />;
  if (id === "ranveer-show") return <PresetRanveerShow />;
  return <PresetVpConvocation />;
}

const PresetCoverMemo = memo(PresetCover);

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
  const [title, setTitle] = useState(articleTitle || "Post-Quantum Consensus Frameworks");
  const [subtitle, setSubtitle] = useState("Lattice-Based Security for Decentralized Consensus Networks");
  const [author, setAuthor] = useState("SNS Research Consortium");
  const [institution, setInstitution] = useState("Global Blockchain Institute");

  const [selectedStyle, setSelectedStyle] = useState("magazine");
  const [themeColor, setThemeColor] = useState("blue");
  const [typography, setTypography] = useState("elegant");
  const [alignment, setAlignment] = useState("left");

  const [titleFontSize, setTitleFontSize] = useState(28);
  const [titleYPos, setTitleYPos] = useState(45);
  const [customTextColor, setCustomTextColor] = useState("#1e293b");
  const [blurIntensity, setBlurIntensity] = useState(8);
  const [overlayOpacity, setOverlayOpacity] = useState(40);

  const [customImage, setCustomImage] = useState<string | null>(null);

  const [selectedPreset, setSelectedPreset] = useState<PresetId>("sports-gaming");

  const [selectedCardId, setSelectedCardId] = useState(0);
  const [isGeneratingPreviews, setIsGeneratingPreviews] = useState(false);

  const [glow, setGlow] = useState(true);
  const [shadow, setShadow] = useState(true);
  const [depthEffect, setDepthEffect] = useState(true);

  const [isGenerating, setIsGenerating] = useState(false);

  const presetCoverData: Record<PresetId, CoverData> = {
    "sports-gaming": {
      title: "Sports Management & Gaming",
      subtitle: "Learn how sports and gaming drive growth for modern businesses.",
      author: "Masters' Union",
      institution: "Post Graduate Programme",
      style: "magazine", color: "orange", font: "bold", align: "left",
      glow: false, blur: false, overlay: true, shadow: true, bgEnhance: true,
      bgGrad: "from-orange-50 via-amber-50/60 to-white",
      customTextColor: "#1e293b", titleFontSize: 44, titleYPos: 25, blurIntensity: 0, overlayOpacity: 50,
    },
    "seeds-ai": {
      title: "Seeds AI",
      subtitle: "A Campus Startup Transforming Customer Service Through Intelligent Voice Bots",
      author: "Scratch Magazine", institution: "Masters' Union • Issue 1",
      style: "magazine", color: "blue", font: "magazine", align: "center",
      glow: false, blur: false, overlay: true, shadow: true, bgEnhance: true,
      bgGrad: "from-sky-50 via-blue-50/50 to-white",
      customTextColor: "#0f172a", titleFontSize: 40, titleYPos: 70, blurIntensity: 0, overlayOpacity: 30,
    },
    "ranveer-show": {
      title: "The Ranveer Show",
      subtitle: "Hosts Dr. Nandini Seth to Decode AI",
      author: "Scratch Magazine", institution: "Masters' Union • Volume 01, Issue 04",
      style: "magazine", color: "purple", font: "elegant", align: "center",
      glow: true, blur: false, overlay: true, shadow: true, bgEnhance: true,
      bgGrad: "from-violet-50 via-fuchsia-50/40 to-white",
      customTextColor: "#1e293b", titleFontSize: 36, titleYPos: 55, blurIntensity: 0, overlayOpacity: 40,
    },
    "vp-convocation": {
      title: "Hon'ble Vice President of India",
      subtitle: "At Masters' Union 4th Convocation",
      author: "Scratch Magazine", institution: "Masters' Union • Volume 01, Issue 02",
      style: "magazine", color: "amber", font: "bold", align: "left",
      glow: false, blur: false, overlay: true, shadow: true, bgEnhance: true,
      bgGrad: "from-amber-50 via-yellow-50/50 to-white",
      customTextColor: "#1e293b", titleFontSize: 42, titleYPos: 65, blurIntensity: 0, overlayOpacity: 35,
    },
  };

  const handleUsePreset = () => {
    onContinue(presetCoverData[selectedPreset]);
  };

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
  };

  const handleImageUpload = useCallback((dataUrl: string) => {
    setCustomImage(dataUrl);
    setIsGeneratingPreviews(true);
    setTimeout(() => {
      setIsGeneratingPreviews(false);
    }, 500);
  }, []);

  const handleClearImage = useCallback(() => {
    setCustomImage(null);
    setSelectedCardId(0);
  }, []);

  const handleSelectCard = useCallback((id: number) => {
    setSelectedCardId(id);
  }, []);

  const handleEditorSync = useCallback((data: EditorSyncData) => {
    setSelectedStyle(data.style);
    setTypography(data.font);
    setThemeColor(data.color);
    setAlignment(data.align);
    setTitleYPos(data.yPos);
    setTitleFontSize(data.fontSize);
    setCustomTextColor(data.fontColor);
  }, []);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 1200);
  };

  const getTypographyClass = () => {
    if (typography === "modern") return "font-sans font-bold tracking-tight";
    if (typography === "bold") return "font-sans font-extrabold uppercase tracking-wide";
    if (typography === "elegant") return "font-serif italic font-medium";
    if (typography === "minimal") return "font-mono tracking-widest uppercase font-semibold";
    if (typography === "magazine") return "font-serif font-black tracking-normal";
    return "font-sans font-bold";
  };

  const getBgStyle = () => {
    if (customImage) {
      return { backgroundImage: `url(${customImage})`, backgroundSize: "cover", backgroundPosition: "center" };
    }
    return {};
  };

  const getGradientClass = () => {
    if (customImage) return "";
    if (themeColor === "blue") return "from-blue-100/70 via-sky-50 to-indigo-100/60";
    if (themeColor === "orange") return "from-orange-100/70 via-amber-50 to-pink-100/60";
    if (themeColor === "purple") return "from-purple-100/70 via-fuchsia-50 to-indigo-100/60";
    if (themeColor === "dark") return "from-slate-200 via-neutral-100 to-slate-200";
    if (themeColor === "amber") return "from-amber-100/70 via-yellow-50 to-orange-100/60";
    return "from-blue-100/70 via-sky-50 to-indigo-100/60";
  };

  const getCardStyle = () => {
    if (selectedStyle === "magazine") return "bg-transparent border-none shadow-none p-0 max-w-full text-slate-900";
    if (selectedStyle === "neon") {
      let neonShadow = "shadow-[0_0_20px_rgba(59,130,246,0.15)] border-blue-300/50";
      if (themeColor === "orange") neonShadow = "shadow-[0_0_20px_rgba(249,115,22,0.15)] border-orange-300/50";
      if (themeColor === "purple") neonShadow = "shadow-[0_0_20px_rgba(168,85,247,0.15)] border-purple-300/50";
      if (themeColor === "dark") neonShadow = "shadow-[0_0_20px_rgba(0,0,0,0.08)] border-slate-300/50";
      return `p-5 rounded-xl border bg-white/85 backdrop-blur-md text-slate-800 ${neonShadow}`;
    }
    if (selectedStyle === "glass") return "p-6 rounded-xl bg-white/70 backdrop-blur-xl border border-white/50 shadow-lg text-slate-800";
    if (selectedStyle === "academic") return "p-6 rounded-none bg-white border-4 border-double border-slate-300 text-slate-800 shadow-sm";
    if (selectedStyle === "minimal") return "p-4 rounded-xl bg-white/80 border-l-4 border-l-orange-400 border-y-0 border-r-0 border-slate-200 max-w-md text-slate-800";
    if (selectedStyle === "creative") return "p-5 rounded-xl bg-gradient-to-tr from-white/80 to-white/60 backdrop-blur-lg border border-white/50 shadow-lg relative overflow-hidden text-slate-800";
    return "p-5 rounded-xl text-slate-800";
  };

  const stylesConfig = [
    { id: "magazine", label: "Magazine", desc: "Elegant high-contrast layout" },
    { id: "neon", label: "Neon Glow", desc: "Futuristic glow textures" },
    { id: "glass", label: "Glassmorphic", desc: "Translucent float card" },
    { id: "minimal", label: "Minimalist", desc: "High whitespace, clean border" },
    { id: "academic", label: "Academic", desc: "Formal double frame layout" },
    { id: "creative", label: "Creative Mesh", desc: "Organic vibrant color blending" },
  ];

  const variations = [
    { id: 0, name: "Editorial Signature", desc: "Bold title with top-heavy metadata", style: "magazine", typ: "magazine", color: "blue", align: "left", yPos: 35, fontSize: 32, fontColor: "#1e293b" },
    { id: 1, name: "Mono Studio", desc: "Monospace code block layout", style: "minimal", typ: "minimal", color: "dark", align: "left", yPos: 65, fontSize: 24, fontColor: "#0f172a" },
    { id: 2, name: "Neon Cyberpunk", desc: "Glowing card with abstract backdrop", style: "neon", typ: "bold", color: "orange", align: "center", yPos: 40, fontSize: 36, fontColor: "#9a3412" },
    { id: 3, name: "Glassmorphic Ambient", desc: "Translucent card center-aligned", style: "glass", typ: "modern", color: "purple", align: "center", yPos: 45, fontSize: 28, fontColor: "#4c1d95" },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <EditorSync cardId={selectedCardId} title={title} subtitle={subtitle} author={author} institution={institution} onSync={handleEditorSync} />

      <section className="rounded-xl border border-slate-200/70 bg-white p-5 flex flex-col gap-4 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-orange-500" />
            <h2 className="typo-h5 font-bold tracking-tight text-slate-800">
              Magazine Presets
            </h2>
            <span className="typo-section-title bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
              Ready-to-Use
            </span>
          </div>
          <motion.button
            onClick={handleUsePreset}
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold typo-small px-5 py-2.5 rounded-lg flex items-center gap-1.5 shadow-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Check className="w-4 h-4" />
            <span>Use This Template</span>
          </motion.button>
        </div>

        <p className="typo-caption text-slate-400 -mt-1">
          Pick one of the four hand-built Masters&rsquo; Union / Scratch covers below. All text on each preset is locked in.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {PRESET_TEMPLATES.map((p) => {
            const isActive = selectedPreset === p.id;
            return (
              <motion.button
                key={p.id}
                onClick={() => applyPresetToStudio(p.id)}
                className={`group relative text-left flex flex-col gap-2 rounded-xl p-2 border-2 transition-colors ${
                  isActive
                    ? "border-orange-400 bg-orange-50/50"
                    : "border-transparent hover:border-slate-200"
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                aria-pressed={isActive}
              >
                <PresetCoverMemo id={p.id} />
                <div className="flex items-start justify-between gap-2 px-1 pt-1">
                  <div className="flex flex-col">
                    <span className="typo-caption font-bold text-slate-700 leading-tight">
                      {p.name}
                    </span>
                    <span className="typo-caption text-slate-400 leading-tight mt-0.5">
                      {p.description}
                    </span>
                  </div>
                  {isActive && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="shrink-0 w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center"
                    >
                      <Check className="w-3 h-3" />
                    </motion.span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-slate-200" />
        <span className="typo-section-title tracking-widest text-slate-400">
          or customize your own
        </span>
        <div className="flex-1 h-px bg-slate-200" />
      </div>

      <LivePreviewGrid
        image={customImage}
        title={title}
        subtitle={subtitle}
        author={author}
        institution={institution}
        selectedCardId={selectedCardId}
        onSelectCard={handleSelectCard}
        isGenerating={isGeneratingPreviews}
      />

      <div className="flex items-center justify-between">
        <h2 className="typo-h4 font-bold tracking-tight text-slate-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-orange-500" />
          <span>Live Cover Studio</span>
        </h2>
        <span className="typo-section-title text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
          Layout Engine
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-3 rounded-xl border border-slate-200/70 bg-white p-4 flex flex-col gap-4 justify-between shadow-sm">
          <div className="flex flex-col gap-4">
            <UploadPanel
              onImageUpload={handleImageUpload}
              currentImage={customImage}
              onClear={handleClearImage}
            />

            <div className="flex flex-col gap-2">
              <span className="typo-caption font-semibold mb-1 text-slate-400 block">Choose a sample asset:</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 0, grad: "from-blue-100 via-sky-100 to-indigo-200" },
                  { id: 1, grad: "from-purple-100 via-slate-100 to-orange-200" },
                  { id: 2, grad: "from-slate-100 via-zinc-100 to-neutral-200" },
                ].map((img) => (
                  <motion.button
                    key={img.id}
                    className="h-14 rounded-lg relative overflow-hidden border-2 border-slate-200 hover:border-orange-300/50 transition-colors"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { setCustomImage(null); }}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${img.grad} flex items-center justify-center`}>
                      <ImageIcon className="w-4 h-4 text-slate-400" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {uploadedImages.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="typo-caption font-semibold mb-1 text-slate-400 block">Use uploaded article media:</span>
                <div className="grid grid-cols-3 gap-2">
                  {uploadedImages.slice(0, 3).map((image, index) => (
                    <motion.button
                      key={index}
                      onClick={() => handleImageUpload(image)}
                      className="h-14 rounded-lg relative overflow-hidden border-2 border-slate-200 hover:border-orange-300/50 transition-colors"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="p-3 bg-orange-50 border border-orange-200/50 rounded-[10px] typo-caption text-slate-500 leading-relaxed flex gap-2">
              <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
              <span>Upload an image above to instantly generate four professional cover concepts with live previews.</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200/70 bg-white p-4 flex flex-col gap-4 overflow-y-auto max-h-[600px] shadow-sm">
            <h3 className="typo-section-title text-slate-400 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-orange-500" />
            <span>Layout Customizer</span>
          </h3>

          <div className="flex flex-col gap-3">
            <div>
              <label className="typo-section-title text-slate-400 mb-1 block">Article Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full typo-small font-semibold px-3 py-2 rounded-lg bg-white border border-slate-200 outline-none focus:border-orange-400/50 transition-colors" />
            </div>
            <div>
              <label className="typo-section-title text-slate-400 mb-1 block">Subtitle / Description</label>
              <textarea value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="w-full typo-small font-semibold px-3 py-2 rounded-lg bg-white border border-slate-200 outline-none focus:border-orange-400/50 resize-none h-14 transition-colors" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="typo-section-title text-slate-400 mb-1 block">Author</label>
                <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full typo-small font-semibold px-3 py-2 rounded-lg bg-white border border-slate-200 outline-none focus:border-orange-400/50 transition-colors" />
              </div>
              <div>
                <label className="typo-section-title text-slate-400 mb-1 block">Institution</label>
                <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} className="w-full typo-small font-semibold px-3 py-2 rounded-lg bg-white border border-slate-200 outline-none focus:border-orange-400/50 transition-colors" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
            <div>
              <div className="flex justify-between items-center typo-section-title text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><Move className="w-3.5 h-3.5" /> Vertical Title Y-Position</span>
                <span className="font-mono text-orange-500">{titleYPos}%</span>
              </div>
              <input type="range" min="10" max="80" value={titleYPos} onChange={(e) => setTitleYPos(parseInt(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
            </div>

            <div>
              <div className="flex justify-between items-center typo-section-title text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><Type className="w-3.5 h-3.5" /> Title Font Size</span>
                <span className="font-mono text-orange-500">{titleFontSize}px</span>
              </div>
              <input type="range" min="16" max="44" value={titleFontSize} onChange={(e) => setTitleFontSize(parseInt(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
            </div>

            <div>
              <div className="flex justify-between items-center typo-section-title text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5" /> Background Blur</span>
                <span className="font-mono text-orange-500">{blurIntensity}px</span>
              </div>
              <input type="range" min="0" max="24" value={blurIntensity} onChange={(e) => setBlurIntensity(parseInt(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
            </div>

            <div>
              <div className="flex justify-between items-center typo-section-title text-slate-400 mb-1.5">
                <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Vignette Overlay Opacity</span>
                <span className="font-mono text-orange-500">{overlayOpacity}%</span>
              </div>
              <input type="range" min="10" max="90" value={overlayOpacity} onChange={(e) => setOverlayOpacity(parseInt(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
            </div>

            <div>
              <span className="typo-section-title text-slate-400 mb-2 block flex items-center gap-1">
                <Palette className="w-3.5 h-3.5" /> Custom Font Color
              </span>
              <div className="flex items-center gap-3">
                <input type="color" value={customTextColor} onChange={(e) => setCustomTextColor(e.target.value)} className="w-10 h-8 rounded-lg cursor-pointer bg-transparent border-0" />
                <input type="text" value={customTextColor} onChange={(e) => setCustomTextColor(e.target.value)} className="typo-small font-mono font-bold px-3 py-1.5 bg-white border border-slate-200 rounded-lg w-28 uppercase transition-colors" />
              </div>
            </div>

            <div>
              <span className="typo-section-title text-slate-400 mb-2 block">Cover Style</span>
              <div className="grid grid-cols-3 gap-1.5">
                {stylesConfig.map((s) => (
                  <motion.button
                    key={s.id}
                    onClick={() => setSelectedStyle(s.id)}
                    className={`typo-caption font-bold px-2 py-2 rounded-lg border transition-all ${
                      selectedStyle === s.id
                        ? "bg-orange-500 border-transparent text-white shadow-sm"
                        : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                    whileTap={{ scale: 0.95 }}
                  >
                    {s.label}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="typo-section-title text-slate-400 mb-1.5 block">Font Typography</span>
                <select
                  value={typography}
                  onChange={(e) => setTypography(e.target.value)}
                  className="w-full typo-small font-semibold px-2 py-2 rounded-lg bg-white border border-slate-200 outline-none transition-colors"
                >
                  <option value="modern">Modern Sans</option>
                  <option value="bold">Heavy Bold</option>
                  <option value="elegant">Elegant Serif</option>
                  <option value="minimal">Tech Mono</option>
                  <option value="magazine">Black Serif</option>
                </select>
              </div>

              <div>
                <span className="typo-section-title text-slate-400 mb-1.5 block">Text Alignment</span>
                <div className="flex gap-1">
                  {[
                    { id: "left", icon: AlignLeft },
                    { id: "center", icon: AlignCenter },
                    { id: "right", icon: AlignRight },
                  ].map((a) => {
                    const Icon = a.icon;
                    return (
                      <motion.button
                        key={a.id}
                        onClick={() => setAlignment(a.id)}
                        className={`flex-1 py-2 rounded-lg border flex items-center justify-center transition-all ${
                          alignment === a.id
                            ? "bg-slate-100 border-transparent text-slate-700"
                            : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50"
                        }`}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Icon className="w-4 h-4" />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <span className="typo-section-title text-slate-400 mb-2 block">Special Effects</span>
              <div className="grid grid-cols-2 gap-2 typo-caption font-semibold text-slate-500">
                <label className="flex items-center gap-2 cursor-pointer hover:text-orange-500 transition-colors">
                  <input type="checkbox" checked={depthEffect} onChange={() => setDepthEffect(!depthEffect)} className="rounded text-orange-500" />
                  <span>Depth Layer</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-orange-500 transition-colors">
                  <input type="checkbox" checked={glow} onChange={() => setGlow(!glow)} className="rounded text-orange-500" />
                  <span>Subtle Glow</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-orange-500 transition-colors">
                  <input type="checkbox" checked={shadow} onChange={() => setShadow(!shadow)} className="rounded text-orange-500" />
                  <span>Drop Shadow</span>
                </label>
                <motion.button
                  onClick={() => setThemeColor(themeColor === "orange" ? "blue" : themeColor === "blue" ? "purple" : themeColor === "purple" ? "amber" : "orange")}
                  className="typo-tiny text-orange-500 font-bold hover:underline text-left"
                  whileTap={{ scale: 0.95 }}
                >
                  Rotate Base Palette
                </motion.button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <motion.button
              onClick={handleGenerate}
              className="bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-1.5 border border-slate-200 transition-all"
              whileTap={{ scale: 0.98 }}
            >
              <RefreshCw className="w-4 h-4 animate-spin" style={{ animationPlayState: isGenerating ? 'running' : 'paused' }} />
              <span>Regenerate</span>
            </motion.button>
            <motion.button
              onClick={handleGenerate}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold typo-small py-3 rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-all"
              whileTap={{ scale: 0.98 }}
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Cover</span>
            </motion.button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
            <h3 className="typo-section-title text-slate-400">
            Studio Live Canvas (16:9 Magazine View)
          </h3>

          <div className="relative aspect-video rounded-xl overflow-hidden shadow-sm border border-slate-200/70 flex flex-col p-6 select-none bg-white group">
            <div
              className={`absolute inset-0 transition-all duration-700 z-0 bg-gradient-to-br ${getGradientClass()}`}
              style={{ ...getBgStyle(), filter: `blur(${blurIntensity}px)`, transform: "scale(1.08)" }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,0,0,0.02),transparent_60%)] z-0" />

            {glow && (
              <div className="absolute w-44 h-44 rounded-full blur-3xl opacity-20 z-0 animate-float"
                style={{ backgroundColor: customTextColor, top: "20%", right: "20%" }}
              />
            )}

            <div className="absolute inset-0 bg-white z-0 pointer-events-none" style={{ opacity: overlayOpacity / 100 }} />

            <div className="relative z-10 flex justify-between items-center typo-tiny font-mono uppercase tracking-widest text-slate-400">
              <span>SNS Magazine</span>
              <span>{institution || "Global Blockchain Institute"}</span>
            </div>

            <div
              className={`relative z-10 flex flex-col leading-tight transition-all duration-300 w-full`}
              style={{ marginTop: `${titleYPos - 25}%`, textAlign: alignment as React.CSSProperties["textAlign"], alignItems: alignment === "left" ? "flex-start" : alignment === "right" ? "flex-end" : "center" }}
            >
              <div className={getCardStyle()}>
                {depthEffect && (
                    <span className="typo-tiny font-bold uppercase tracking-wider bg-orange-100 border border-orange-200 text-orange-600 px-2 py-0.5 rounded-full mb-2.5 inline-block">
                    DEPTH STICK LAYER
                  </span>
                )}
                <h4
                  className={`leading-none ${getTypographyClass()} ${shadow ? "drop-shadow-sm" : ""}`}
                  style={{ fontSize: `${titleFontSize}px`, color: customTextColor }}
                >
                  {title || "Untitled Document"}
                </h4>
                <p className="typo-caption text-slate-500 mt-2 leading-relaxed line-clamp-2 max-w-md">
                  {subtitle || "No abstract provided."}
                </p>
                <div className="border-t border-slate-200 pt-2.5 mt-3.5 flex items-center justify-between typo-tiny font-mono uppercase text-slate-400 w-full">
                  <span>Author: {author || "SNS AI"}</span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded typo-tiny text-slate-500">POST-QUANTUM</span>
                </div>
              </div>
            </div>

            {isGenerating && (
              <div className="absolute inset-0 z-30 bg-white/80 backdrop-blur-sm flex items-center justify-center gap-2">
                <div className="w-8 h-8 rounded-full border-4 border-t-orange-400 border-r-transparent border-slate-200 animate-spin" />
                <span className="text-slate-600 typo-small font-semibold">Repainting studio canvas...</span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 mt-1">
            <span className="typo-section-title text-slate-400">Studio variations gallery</span>
            <div className="grid grid-cols-4 gap-2">
              {variations.map((v) => {
                const isActive = selectedCardId === v.id;
                let representationClass = "from-blue-100 via-sky-100 to-indigo-200";
                if (v.color === "orange") representationClass = "from-purple-100 via-slate-100 to-orange-200";
                if (v.color === "dark") representationClass = "from-slate-200 via-zinc-100 to-neutral-300";
                if (v.color === "purple") representationClass = "from-pink-100 via-fuchsia-100 to-indigo-200";

                return (
                  <motion.button
                    key={v.id}
                    onClick={() => handleSelectCard(v.id)}
                    className={`h-16 rounded-lg border relative overflow-hidden transition-all duration-250 ${
                      isActive
                        ? "border-orange-400 shadow-sm ring-2 ring-orange-200/50"
                        : "border-slate-200 hover:border-slate-300 opacity-75 hover:opacity-100"
                    }`}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${representationClass} flex flex-col justify-between p-1.5 typo-tiny text-slate-600`}>
                      <span className="font-mono typo-tiny text-slate-400 block truncate uppercase leading-none">{v.style}</span>
                      <span className="font-bold leading-none line-clamp-1 text-slate-700 text-left">{v.name}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <motion.button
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
                overlayOpacity,
              })}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold typo-small px-6 py-3 rounded-lg flex items-center gap-1.5 shadow-sm"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>Use This Cover</span>
              <Check className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
