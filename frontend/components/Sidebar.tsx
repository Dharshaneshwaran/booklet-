"use client";

import React, { useEffect, useState } from "react";
import {
  Folder,
  Plus,
  Trash2,
  Bookmark,
  History,
  Settings,
  TrendingUp,
  ChevronRight,
  Loader2,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { templatesApi, type ProjectSummary, type Template } from "@/lib/api";

interface SidebarProps {
  projects: ProjectSummary[];
  currentProjectId: string | null;
  isLoading: boolean;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onDeleteProject: (id: string) => void;
  onRenameProject: (id: string, newName: string) => void;
  onSelectTemplate: (text: string, title: string) => void;
}

function relativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diff = Math.max(0, now - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function Sidebar({
  projects,
  currentProjectId,
  isLoading,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  onRenameProject,
  onSelectTemplate,
}: SidebarProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const list = await templatesApi.list();
        setTemplates(list);
      } catch {
        setTemplates([]);
      } finally {
        setTemplatesLoading(false);
      }
    })();
  }, []);

  const beginRename = (p: ProjectSummary) => {
    setRenamingId(p.id);
    setRenameValue(p.name);
  };

  const commitRename = () => {
    if (renamingId && renameValue.trim()) {
      onRenameProject(renamingId, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue("");
  };

  return (
    <aside className="hidden xl:flex w-[272px] shrink-0 select-none p-4 pr-0">
      <div className="w-full max-h-[calc(100vh-88px)] flex flex-col gap-3 overflow-hidden">
        <section className="premium-card rounded-2xl p-3 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <span className="typo-section-title text-slate-400 dark:text-slate-500">
              Recent Projects
            </span>
            <div className="flex items-center gap-2">
              <span className="min-w-6 text-center typo-caption bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                {projects.length}
              </span>
              <button
                onClick={onCreateProject}
                className="h-7 text-[10px] flex items-center gap-1 bg-primary text-white px-2.5 rounded-lg font-semibold hover:bg-primary-hover transition-all duration-250 shadow-sm shadow-primary/10 active:scale-[0.97]"
                title="Create a new project"
              >
                <Plus className="w-3 h-3" />
                <span>New</span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center gap-2 typo-small text-slate-400 px-2 py-3">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading projects...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="px-2 py-4 typo-body text-slate-400">
              No projects yet. Click <span className="font-semibold text-primary">New</span> or pick a template below to start.
            </div>
          ) : (
            <div className="flex max-h-[280px] flex-col gap-2 overflow-y-auto pr-1 scroll-smooth">
              {projects.map((project) => {
                const isActive = currentProjectId === project.id;
                const isRenaming = renamingId === project.id;

                return (
                  <div
                    key={project.id}
                    className={`group relative rounded-xl transition-all duration-250 ${
                      isActive
                        ? "bg-primary/10 border border-primary/25 shadow-sm"
                        : "border border-transparent hover:bg-slate-100/80 dark:hover:bg-slate-900/60"
                    }`}
                  >
                    <button
                      onClick={() => !isRenaming && onSelectProject(project.id)}
                      className={`w-full text-left p-2.5 pr-14 flex items-start gap-3 rounded-xl transition-transform duration-250 active:scale-[0.99] ${
                        isActive ? "text-primary" : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <Folder
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isActive ? "text-primary" : "text-slate-400"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        {isRenaming ? (
                          <input
                            autoFocus
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitRename();
                              if (e.key === "Escape") setRenamingId(null);
                            }}
                            className="w-full bg-white dark:bg-slate-900 border border-primary/40 rounded-lg px-2 py-1 typo-small font-semibold text-slate-800 dark:text-slate-100"
                          />
                        ) : (
                          <p className="typo-small font-semibold truncate leading-tight">
                            {project.name}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-1 typo-caption text-slate-400 leading-tight">
                          <span>{relativeTime(project.updatedAt)}</span>
                          <span aria-hidden="true">-</span>
                          <span>Step {project.currentStep}/8</span>
                          {project.wordCount > 0 && (
                            <>
                              <span aria-hidden="true">-</span>
                              <span>{project.wordCount} words</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="absolute right-1.5 top-1.5 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                      {isRenaming ? (
                        <>
                          <button
                            onClick={commitRename}
                            className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-950/30 text-emerald-600 transition-colors"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setRenamingId(null)}
                            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => beginRename(project)}
                            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                            title="Rename"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete "${project.name}"? This cannot be undone.`)) {
                                onDeleteProject(project.id);
                              }
                            }}
                            className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-950/30 text-slate-500 hover:text-red-500 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="premium-card rounded-2xl p-3 flex-1 min-h-0 overflow-hidden">
          <div className="flex items-center justify-between mb-2.5">
            <span className="typo-section-title text-slate-400 dark:text-slate-500">
              Presets & Templates
            </span>
          </div>
          {templatesLoading ? (
            <div className="flex items-center gap-2 typo-small text-slate-400 px-2 py-3">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading templates...</span>
            </div>
          ) : templates.length === 0 ? (
            <div className="px-2 py-2 typo-caption text-slate-400">
              No templates available.
            </div>
          ) : (
            <div className="flex max-h-full flex-col gap-2 overflow-y-auto pr-1 scroll-smooth">
              {templates.map((tmpl) => (
                <button
                  key={tmpl.id}
                  onClick={() => onSelectTemplate(tmpl.body, tmpl.title)}
                  className="group w-full text-left p-3 rounded-xl border border-card-border bg-white dark:bg-slate-900/40 hover:bg-orange-50/40 dark:hover:bg-orange-950/10 hover:border-primary/25 hover:shadow-sm transition-all duration-250 active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="typo-small font-semibold text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors line-clamp-1">
                      {tmpl.title}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="typo-caption text-slate-400 mt-1 line-clamp-1">
                    {tmpl.description}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="premium-card rounded-2xl p-3 shrink-0 flex flex-col gap-1.5">
          <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-all duration-250 typo-small font-medium">
            <Bookmark className="w-4 h-4 text-slate-400" />
            <span>Bookmarks</span>
          </div>
          <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-all duration-250 typo-small font-medium">
            <History className="w-4 h-4 text-slate-400" />
            <span>History & Versions</span>
          </div>
          <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-all duration-250 typo-small font-medium">
            <Settings className="w-4 h-4 text-slate-400" />
            <span>Settings</span>
          </div>

          <div className="mt-2 p-3 rounded-xl bg-gradient-to-br from-orange-500/10 via-white/30 to-emerald-500/10 dark:via-slate-950/20 border border-orange-500/20 text-center relative overflow-hidden">
            <TrendingUp className="w-5 h-5 mx-auto text-orange-500 mb-1" />
            <p className="typo-caption font-bold text-slate-800 dark:text-slate-100">
              AI Co-Author Active
            </p>
            <p className="typo-caption text-slate-400 mt-0.5">Neon Postgres sync enabled.</p>
          </div>
        </section>
      </div>
    </aside>
  );
}
