"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import WorkflowProgress from "@/components/WorkflowProgress";
import Step1Upload from "@/components/Step1Upload";
import Step2Editor from "@/components/Step2Editor";
import Step3Insights from "@/components/Step3Insights";
import Step4CoverGenerator from "@/components/Step4CoverGenerator";
import Step5Editing from "@/components/Step5Editing";
import Step5Preview from "@/components/Step5Preview";
import Step6Export from "@/components/Step6Export";
import AiCopilot from "@/components/AiCopilot";
import {
  aiApi,
  ApiError,
  projectsApi,
  type CoverData,
  type LayoutDoc,
  type Project,
  type ProjectSummary,
} from "@/lib/api";

type AppTab = "dashboard" | "editor" | "review" | "cover" | "editing" | "preview" | "export";

const tabState: Record<AppTab, { step: number; stage: number }> = {
  dashboard: { step: 1, stage: 1 },
  editor:    { step: 2, stage: 3 },
  review:    { step: 3, stage: 4 },
  cover:     { step: 4, stage: 5 },
  editing:   { step: 5, stage: 6 },
  preview:   { step: 6, stage: 7 },
  export:    { step: 7, stage: 8 },
};

const stepToTab: Record<number, AppTab> = {
  1: "dashboard",
  2: "editor",
  3: "review",
  4: "cover",
  5: "editing",
  6: "preview",
  7: "export",
};

function computeSizeKb(text: string, images: string[]) {
  const textBytes = new Blob([text ?? ""]).size;
  const imgBytes = images.reduce((s, i) => s + new Blob([i ?? ""]).size, 0);
  return Number(((textBytes + imgBytes) / 1024).toFixed(1));
}

function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [currentStep, setCurrentStep] = useState(1);
  const [currentStage, setCurrentStage] = useState(1);

  // Working document state (mirrors the currently loaded project)
  const [articleText, setArticleText] = useState("");
  const [articleTitle, setArticleTitle] = useState("");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [coverData, setCoverData] = useState<CoverData | null>(null);
  const [layout, setLayout] = useState<LayoutDoc | null>(null);
  const [isGeneratingLayout, setIsGeneratingLayout] = useState(false);

  // Live project list from the backend
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [backendOffline, setBackendOffline] = useState(false);

  const currentProjectRef = useRef<string | null>(null);
  currentProjectRef.current = currentProjectId;

  // ---- Theme toggle ----
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // ---- Initial load: fetch project list, then hydrate the most recent ----
  const refreshProjects = useCallback(async () => {
    try {
      const list = await projectsApi.list();
      setProjects(list);
      setBackendOffline(false);
      setApiError(null);
      return list;
    } catch (err) {
      if (err instanceof ApiError && err.offline) {
        setBackendOffline(true);
      } else {
        setApiError(err instanceof Error ? err.message : String(err));
      }
      return [];
    }
  }, []);

  const hydrateFromProject = useCallback((p: Project) => {
    setCurrentProjectId(p.id);
    setArticleText(p.articleText ?? "");
    setArticleTitle(p.articleTitle ?? "");
    setUploadedImages(Array.isArray(p.images) ? p.images : []);
    setCoverData(p.coverData ?? null);
    setLayout(p.layout ?? null);
    const step = Math.min(7, Math.max(1, p.currentStep ?? 1));
    const stage = Math.min(8, Math.max(1, p.currentStage ?? 1));
    setCurrentStep(step);
    setCurrentStage(stage);
    setActiveTab(stepToTab[step] ?? "dashboard");
  }, []);

  const clearWorkspace = useCallback(() => {
    setCurrentProjectId(null);
    setArticleText("");
    setArticleTitle("");
    setUploadedImages([]);
    setCoverData(null);
    setLayout(null);
    setCurrentStep(1);
    setCurrentStage(1);
    setActiveTab("dashboard");
  }, []);

  useEffect(() => {
    (async () => {
      setIsLoadingProjects(true);
      const list = await refreshProjects();
      setIsLoadingProjects(false);
      if (list.length > 0) {
        try {
          const p = await projectsApi.get(list[0].id);
          hydrateFromProject(p);
        } catch (err) {
          if (err instanceof ApiError && err.offline) {
            setBackendOffline(true);
          } else {
            setApiError(err instanceof Error ? err.message : String(err));
          }
        }
      }
    })();
  }, [refreshProjects, hydrateFromProject]);

  // Poll the API while offline so the UI recovers as soon as the backend starts.
  useEffect(() => {
    if (!backendOffline) return;
    const id = window.setInterval(() => {
      refreshProjects();
    }, 4000);
    return () => window.clearInterval(id);
  }, [backendOffline, refreshProjects]);

  // ---- Persistence helpers ----
  const patchProject = useCallback(
    async (patch: Parameters<typeof projectsApi.update>[1]) => {
      const id = currentProjectRef.current;
      if (!id) return null;
      try {
        const updated = await projectsApi.update(id, patch);
        // Update the sidebar summary in-place
        setProjects((prev) =>
          prev.map((p) =>
            p.id === updated.id
              ? {
                  id: updated.id,
                  name: updated.name,
                  articleTitle: updated.articleTitle,
                  currentStep: updated.currentStep,
                  currentStage: updated.currentStage,
                  wordCount: updated.wordCount,
                  sizeKb: updated.sizeKb,
                  createdAt: updated.createdAt,
                  updatedAt: updated.updatedAt,
                }
              : p,
          ),
        );
        return updated;
      } catch (err) {
        setApiError(err instanceof Error ? err.message : String(err));
        return null;
      }
    },
    [],
  );

  const ensureProject = useCallback(
    async (fallbackName: string) => {
      if (currentProjectRef.current) return currentProjectRef.current;
      try {
        const created = await projectsApi.create({
          name: fallbackName || "Untitled Project",
          currentStep: 1,
          currentStage: 1,
        });
        setCurrentProjectId(created.id);
        setProjects((prev) => [
          {
            id: created.id,
            name: created.name,
            articleTitle: created.articleTitle,
            currentStep: created.currentStep,
            currentStage: created.currentStage,
            wordCount: created.wordCount,
            sizeKb: created.sizeKb,
            createdAt: created.createdAt,
            updatedAt: created.updatedAt,
          },
          ...prev,
        ]);
        return created.id;
      } catch (err) {
        setApiError(err instanceof Error ? err.message : String(err));
        return null;
      }
    },
    [],
  );

  // ---- Navigation ----
  const changeTab = (tab: AppTab) => {
    setActiveTab(tab);
    setCurrentStep(tabState[tab].step);
    setCurrentStage(tabState[tab].stage);
    void patchProject({ currentStep: tabState[tab].step, currentStage: tabState[tab].stage });
  };

  // ---- Sidebar handlers ----
  const handleSelectProject = useCallback(
    async (id: string) => {
      try {
        const p = await projectsApi.get(id);
        hydrateFromProject(p);
      } catch (err) {
        setApiError(err instanceof Error ? err.message : String(err));
      }
    },
    [hydrateFromProject],
  );

  const handleCreateProject = useCallback(async () => {
    try {
      const created = await projectsApi.create({
        name: `New Project ${new Date().toLocaleString()}`,
        currentStep: 1,
        currentStage: 1,
      });
      await refreshProjects();
      hydrateFromProject(created);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : String(err));
    }
  }, [hydrateFromProject, refreshProjects]);

  const handleDeleteProject = useCallback(
    async (id: string) => {
      try {
        await projectsApi.remove(id);
        const remaining = await refreshProjects();
        if (id === currentProjectRef.current) {
          if (remaining.length > 0) {
            const next = await projectsApi.get(remaining[0].id);
            hydrateFromProject(next);
          } else {
            clearWorkspace();
          }
        }
      } catch (err) {
        setApiError(err instanceof Error ? err.message : String(err));
      }
    },
    [refreshProjects, hydrateFromProject, clearWorkspace],
  );

  const handleRenameProject = useCallback(
    async (id: string, name: string) => {
      try {
        await projectsApi.update(id, { name });
        await refreshProjects();
      } catch (err) {
        setApiError(err instanceof Error ? err.message : String(err));
      }
    },
    [refreshProjects],
  );

  const handleSelectTemplate = (text: string, title: string) => {
    setArticleText(text);
    setArticleTitle(title);
    setUploadedImages([]);
    setCoverData(null);
    setCurrentStep(1);
    setCurrentStage(1);
    setActiveTab("dashboard");
    (async () => {
      const id = await ensureProject(title);
      if (id) {
        await patchProject({
          articleText: text,
          articleTitle: title,
          images: [],
          coverData: null,
          currentStep: 1,
          currentStage: 1,
          wordCount: countWords(text),
          sizeKb: computeSizeKb(text, []),
        });
      }
    })();
  };

  // ---- Wizard step handlers ----
  const handleStep1Complete = (text: string, title: string, images?: string[]) => {
    const imgs = images ?? [];
    setArticleText(text);
    setArticleTitle(title);
    setUploadedImages(imgs);
    setCurrentStep(2);
    setCurrentStage(3);
    setActiveTab("editor");
    (async () => {
      const id = await ensureProject(title);
      if (id) {
        await patchProject({
          articleText: text,
          articleTitle: title,
          images: imgs,
          currentStep: 2,
          currentStage: 3,
          wordCount: countWords(text),
          sizeKb: computeSizeKb(text, imgs),
          name: title || "Untitled Project",
        });
      }
      // Fire-and-forget AI layout generation. Falls back deterministically if
      // the API key/credits aren't available, so the workflow never blocks.
      setIsGeneratingLayout(true);
      try {
        const doc = await aiApi.generateLayout({
          articleTitle: title,
          articleText: text,
          imageCount: imgs.length,
          imageHints: imgs.map((_, i) => `uploaded image ${i + 1}`),
          projectId: id ?? undefined,
        });
        setLayout(doc);
      } catch (err) {
        setApiError(err instanceof Error ? err.message : String(err));
      } finally {
        setIsGeneratingLayout(false);
      }
    })();
  };

  const handleStep2Complete = (text: string) => {
    setArticleText(text);
    setCurrentStep(3);
    setCurrentStage(4);
    setActiveTab("review");
    void patchProject({
      articleText: text,
      wordCount: countWords(text),
      sizeKb: computeSizeKb(text, uploadedImages),
      currentStep: 3,
      currentStage: 4,
    });
  };

  const handleStep3Complete = () => {
    setCurrentStep(4);
    setCurrentStage(5);
    setActiveTab("cover");
    void patchProject({ currentStep: 4, currentStage: 5 });
  };

  const handleStep4Complete = (data: CoverData) => {
    setCoverData(data);
    setCurrentStep(5);
    setCurrentStage(6);
    setActiveTab("editing");
    void patchProject({ coverData: data, currentStep: 5, currentStage: 6 });
  };

  const handleEditingComplete = () => {
    setCurrentStep(6);
    setCurrentStage(7);
    setActiveTab("preview");
    void patchProject({ currentStep: 6, currentStage: 7 });
  };

  const handleReset = () => {
    clearWorkspace();
  };

  const currentProjectName = useMemo(() => {
    if (!currentProjectId) return "";
    return projects.find((p) => p.id === currentProjectId)?.name ?? articleTitle ?? "";
  }, [projects, currentProjectId, articleTitle]);

  const isEditingStep = currentStep === 5 || activeTab === "editing";
  const isPreviewStep = activeTab === "preview";
  const mainContentClass = isPreviewStep
    ? "flex-1 flex flex-col px-0 pt-6 pb-6 overflow-y-auto z-10 grid-bg relative"
    : "flex-1 flex flex-col p-6 overflow-y-auto z-10 grid-bg relative";

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        activeTab={activeTab}
        setActiveTab={changeTab}
        currentStep={currentStep}
        setCurrentStep={setCurrentStep}
      />

      <div className="flex-1 flex w-full relative overflow-hidden">
        {!isPreviewStep && (
          <Sidebar
            projects={projects}
            currentProjectId={currentProjectId}
            isLoading={isLoadingProjects}
            onSelectProject={handleSelectProject}
            onCreateProject={handleCreateProject}
            onDeleteProject={handleDeleteProject}
            onRenameProject={handleRenameProject}
            onSelectTemplate={handleSelectTemplate}
          />
        )}

        <main className={`${mainContentClass} ${isEditingStep ? "ml-0" : ""}`}>
          {backendOffline && (
            <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-800 px-4 py-3 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="font-bold flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    Backend offline
                  </div>
                  <p className="mt-1 opacity-90">
                    Can{"\u2019"}t reach the API at <code className="font-mono">http://localhost:3001</code>. Open a terminal and run:
                  </p>
                  <pre className="mt-1 bg-amber-100 dark:bg-amber-900/40 rounded-md px-2 py-1 font-mono text-[11px] inline-block">
                    cd D:\SNS\SNS\backend &amp;&amp; npm run start:dev
                  </pre>
                  <p className="mt-1 opacity-80">Retrying automatically every 4 seconds{"\u2026"}</p>
                </div>
                <button
                  onClick={() => void refreshProjects()}
                  className="text-[10px] font-bold uppercase tracking-wider hover:underline shrink-0"
                >
                  Retry now
                </button>
              </div>
            </div>
          )}
          {apiError && !backendOffline && (
            <div className="mb-4 rounded-2xl border border-red-300 bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800 px-4 py-2 text-xs flex items-center justify-between">
              <span>API error: {apiError}</span>
              <button
                onClick={() => setApiError(null)}
                className="text-[10px] font-bold uppercase tracking-wider hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <WorkflowProgress currentStage={currentStage} isEditingPage={isEditingStep} />

          <div className="flex-1 transition-all duration-300">
            {currentStep === 1 && (
              <Step1Upload
                projectName={currentProjectName}
                onAnalysisComplete={handleStep1Complete}
              />
            )}

            {currentStep === 2 && (
              <Step2Editor initialText={articleText} onCorrectionsFinished={handleStep2Complete} />
            )}

            {currentStep === 3 && (
              <Step3Insights
                articleText={articleText}
                onContinue={handleStep3Complete}
              />
            )}

            {currentStep === 4 && (
              <Step4CoverGenerator
                articleTitle={articleTitle}
                uploadedImages={uploadedImages}
                onContinue={handleStep4Complete}
              />
            )}

            {currentStep === 5 && (
              <Step5Editing
                articleTitle={articleTitle}
                uploadedImages={uploadedImages}
                onContinue={handleEditingComplete}
              />
            )}

            {currentStep === 6 && (
              <Step5Preview
                articleText={articleText}
                articleTitle={articleTitle}
                coverData={coverData}
                uploadedImages={uploadedImages}
                layout={layout}
                isGeneratingLayout={isGeneratingLayout}
                onReset={handleReset}
                onExportComplete={() => {
                  setCurrentStep(7);
                  setCurrentStage(8);
                  setActiveTab("export");
                  void patchProject({ currentStep: 7, currentStage: 8 });
                }}
              />
            )}

            {currentStep === 7 && (
              <Step6Export
                articleText={articleText}
                articleTitle={articleTitle}
                uploadedImages={uploadedImages}
                coverData={coverData}
                onReset={handleReset}
                onBackToPreview={() => {
                  setCurrentStep(6);
                  setCurrentStage(7);
                  setActiveTab("preview");
                  void patchProject({ currentStep: 6, currentStage: 7 });
                }}
              />
            )}
          </div>

          <div className="h-16" />
        </main>

        <AiCopilot articleText={articleText} setArticleText={setArticleText} />
      </div>
    </div>
  );
}
