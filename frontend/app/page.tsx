"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import WorkflowProgress from "@/components/WorkflowProgress";
import Step1Upload from "@/components/Step1Upload";
import Step2Editor from "@/components/Step2Editor";
import Step3Insights from "@/components/Step3Insights";
import Step4CoverGenerator from "@/components/Step4CoverGenerator";
import Step5Preview from "@/components/Step5Preview";
import Step6Export from "@/components/Step6Export";
import AiCopilot from "@/components/AiCopilot";

type AppTab = "dashboard" | "editor" | "review" | "cover" | "preview" | "export";

interface CoverData {
  title?: string;
  subtitle?: string;
  author?: string;
  institution?: string;
  style?: string;
  color?: string;
  font?: string;
  align?: string;
  glow?: boolean;
  blur?: boolean;
  overlay?: boolean;
  shadow?: boolean;
  bgEnhance?: boolean;
  bgGrad?: string;
  customImage?: string;
  customTextColor?: string;
  titleFontSize?: number;
  titleYPos?: number;
  blurIntensity?: number;
  overlayOpacity?: number;
}

const tabState: Record<AppTab, { step: number; stage: number }> = {
  dashboard: { step: 1, stage: 1 },
  editor: { step: 2, stage: 3 },
  review: { step: 3, stage: 4 },
  cover: { step: 4, stage: 5 },
  preview: { step: 5, stage: 6 },
  export: { step: 6, stage: 7 },
};

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [currentStep, setCurrentStep] = useState(1);
  const [currentStage, setCurrentStage] = useState(1); // 1 to 7

  // Shared Document content
  const [articleText, setArticleText] = useState(`Post-Quantum Consensus Frameworks

Abstract
This paper proposes a novel framework for assessing the impact of quantum computing paradigms on distributed consensus mechanisms. We explore how quantum supremacy could compromise current cryptography, and propose a lattice-based alternative that remains computationally hard for both classical and quantum adversaries. Experimental results demonstrate a 40% reduction in key size compared to traditional post-quantum schemes.

Introduction
Distributed ledgers and blockchain systems rely heavily on public-key cryptography to secure transactions and enforce state updates. Most widely deployed systems use elliptic curve cryptography (ECDSA) or RSA. However, Shor's algorithm running on a sufficiently large quantum computer can solve the discrete logarithm problem and prime factorization in polynomial time. This represents an existential threat to security infrastructure. 

Grammar Mistakes and Style Inefficiencies:
To resolve this, we needs to study post-quantum algorithms. Many experts believes that lattice-based cryptography are the most promising candidate. There is a lot of research on this, but it is not implemented very well in distributed nodes. The performance of this systems is usually slow. We should make it faster. Also, we will explain the math. In this paper, we show how decentralized networks can adapt. It is a very complicated topic, but we try to simplify it.

References:
1. Shor, P. W. (1994). Algorithms for quantum computation.
2. Ajtai, M. (1996). Generating hard instances of lattice problems.`);
  const [articleTitle, setArticleTitle] = useState("Post-Quantum Consensus Frameworks");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [currentProject, setCurrentProject] = useState("Quantum Computing Paradigm");
  const [coverData, setCoverData] = useState<CoverData | null>({
    title: "Post-Quantum Consensus Frameworks",
    subtitle: "Lattice-Based Security for Decentralized Consensus Networks",
    author: "SNS Research Consortium",
    institution: "Global Blockchain Institute",
    style: "magazine",
    color: "orange",
    font: "elegant",
    align: "left",
    glow: true,
    blur: true,
    overlay: true,
    shadow: true,
    bgEnhance: true,
    bgGrad: "from-orange-600/40 via-slate-900 to-pink-900/60"
  });

  // Sync theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const changeTab = (tab: AppTab) => {
    setActiveTab(tab);
    setCurrentStep(tabState[tab].step);
    setCurrentStage(tabState[tab].stage);
  };

  // Helper template selector
  const handleSelectTemplate = (text: string, title: string) => {
    setArticleText(text);
    setArticleTitle(title);
    setUploadedImages([]);
    setCurrentStep(1);
    setCurrentStage(1);
    changeTab("dashboard");
  };

  const handleStep1Complete = (text: string, title: string, images?: string[]) => {
    setArticleText(text);
    setArticleTitle(title);
    setUploadedImages(images || []);
    setCurrentStep(2);
    setCurrentStage(3); // move to Correct (Stage 3)
    setActiveTab("editor");
  };

  const handleStep2Complete = (text: string) => {
    setArticleText(text);
    setCurrentStep(3);
    setCurrentStage(4); // move to Suggestions (Stage 4)
    setActiveTab("review");
  };

  const handleStep3Complete = () => {
    setCurrentStep(4);
    setCurrentStage(5); // move to Cover (Stage 5)
    setActiveTab("cover");
  };

  const handleStep4Complete = (data: CoverData) => {
    setCoverData(data);
    setCurrentStep(5);
    setCurrentStage(6); // move to Preview (Stage 6)
    setActiveTab("preview");
  };

  const handleReset = () => {
    setArticleText("");
    setArticleTitle("");
    setUploadedImages([]);
    setCoverData(null);
    setCurrentStep(1);
    setCurrentStage(1);
    setActiveTab("dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      {/* Sticky top Navigation bar */}
      <Navbar 
        darkMode={darkMode} 
        setDarkMode={setDarkMode}
        activeTab={activeTab}
        setActiveTab={changeTab}
        currentStep={currentStep}
        setCurrentStep={setCurrentStep}
      />

      {/* Main dashboard wrapper */}
      <div className="flex-1 flex w-full relative overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar 
          currentProject={currentProject} 
          setCurrentProject={setCurrentProject}
          onSelectTemplate={handleSelectTemplate}
        />

        {/* Workspace panel */}
        <main className="flex-1 flex flex-col p-6 overflow-y-auto z-10 grid-bg relative">
          
          {/* Multi-step Workflow Progress Tracker */}
          <WorkflowProgress currentStage={currentStage} />

          {/* Active Wizard Step Panel */}
          <div className="flex-1 transition-all duration-300">
            {currentStep === 1 && (
              <Step1Upload onAnalysisComplete={handleStep1Complete} />
            )}
            
            {currentStep === 2 && (
              <Step2Editor 
                initialText={articleText} 
                onCorrectionsFinished={handleStep2Complete} 
              />
            )}

            {currentStep === 3 && (
              <Step3Insights onContinue={handleStep3Complete} />
            )}

            {currentStep === 4 && (
              <Step4CoverGenerator 
                articleTitle={articleTitle} 
                uploadedImages={uploadedImages}
                onContinue={handleStep4Complete} 
              />
            )}

            {currentStep === 5 && (
              <Step5Preview 
                articleText={articleText} 
                articleTitle={articleTitle}
                coverData={coverData} 
                uploadedImages={uploadedImages}
                onReset={handleReset} 
                onExportComplete={() => {
                  setCurrentStep(6);
                  setCurrentStage(7);
                  setActiveTab("export");
                }}
              />
            )}

            {currentStep === 6 && (
              <Step6Export 
                articleText={articleText}
                articleTitle={articleTitle}
                uploadedImages={uploadedImages}
                coverData={coverData}
                onReset={handleReset}
                onBackToPreview={() => {
                  setCurrentStep(5);
                  setCurrentStage(6);
                  setActiveTab("preview");
                }}
              />
            )}
          </div>

          {/* Spacer to prevent overlapping with copilot circle */}
          <div className="h-16" />
        </main>

        {/* Floating AI Assistant panel */}
        <AiCopilot 
          articleText={articleText} 
          setArticleText={setArticleText} 
        />
      </div>
    </div>
  );
}
