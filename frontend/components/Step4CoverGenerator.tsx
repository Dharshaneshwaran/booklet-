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
  FileImage
} from "lucide-react";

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
  
  // Custom Typography overrides (Xiaomi style customizing)
  const [titleFontSize, setTitleFontSize] = useState(28); // in pixels
  const [titleYPos, setTitleYPos] = useState(45); // percent height from top
  const [customTextColor, setCustomTextColor] = useState("#ffffff");
  const [blurIntensity, setBlurIntensity] = useState(8); // in pixels
  const [overlayOpacity, setOverlayOpacity] = useState(40); // in percent
  
  // Custom Reference image state
  const [customImage, setCustomImage] = useState<string | null>(null);
  const customFileInputRef = useRef<HTMLInputElement>(null);

  // Toggles
  const [glow, setGlow] = useState(true);
  const [shadow, setShadow] = useState(true);
  const [depthEffect, setDepthEffect] = useState(true); // Xiaomi signature depth effect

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
    { id: 1, name: "HyperOS Monospace", desc: "Monospace code block layout", style: "minimal", typ: "minimal", color: "dark", align: "left", yPos: 65, fontSize: 24, fontColor: "#38bdf8" },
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
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <span>Xiaomi-Style Live Cover Studio</span>
        </h2>
        <span className="text-xs text-orange-500 font-bold uppercase tracking-wider bg-orange-500/10 px-3 py-1 rounded-full">
          HyperOS Engine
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
                  <span className="text-[9px] text-slate-400 mt-0.5">Xiaomi depth effect utilizes this</span>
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
              <span>Xiaomi depth effect segments visual items to layer title elements dynamically.</span>
            </div>
          </div>
        </div>

        {/* Middle Column: Xiaomi Lock-Screen customizer knobs */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-5 flex flex-col gap-5 overflow-y-auto max-h-[600px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            <span>HyperOS Layout Customizer</span>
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

          {/* Sliders for Xiaomi Lockscreen Elements */}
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

            {/* Xiaomi Signature toggles */}
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 mb-2 block">Special Effects</span>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={depthEffect} onChange={() => setDepthEffect(!depthEffect)} className="rounded text-primary" />
                  <span>Xiaomi Depth Layer</span>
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
            Studio Live Canvas (16:9 Xiaomi Magazine View)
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

            {/* LAYERED Xiaomi Title (Depth effect option) */}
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
                    HYPEROS STICK LAYER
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
                <span className="text-white text-xs font-semibold">Repainting HyperOS canvas...</span>
              </div>
            )}
          </div>

          {/* Carousel Variations (Xiaomi Lockscreen Style Selection) */}
          <div className="flex flex-col gap-2 mt-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 px-1">HyperOS variations gallery</span>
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
