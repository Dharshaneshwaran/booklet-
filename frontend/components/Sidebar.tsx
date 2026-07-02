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
        // Silently fail: the templates block just disappears if the API is down.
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
    <aside className="w-80 hidden xl:flex flex-col border-r border-card-border bg-white dark:bg-slate-950/20 p-5 shrink-0 select-none overflow-y-auto">
      {/* Recent Projects */}
      <div className="mb-8">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Recent Projects
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
              {projects.length}
            </span>
            <button
              onClick={onCreateProject}
              className="text-[10px] flex items-center gap-1 bg-primary text-white px-2 py-1 rounded-full font-semibold hover:bg-primary-hover transition-colors"
              title="Create a new project"
            >
              <Plus className="w-3 h-3" />
              <span>New</span>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 px-2 py-3">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Loading projects...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="px-2 py-4 text-xs text-slate-400 leading-relaxed">
            No projects yet. Click{" "}
            <span className="font-semibold text-primary">New</span> or pick a template below to start.
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {projects.map((project) => {
              const isActive = currentProjectId === project.id;
              const isRenaming = renamingId === project.id;
              return (
                <div
                  key={project.id}
                  className={`group relative rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-primary/10 border border-primary/20"
                      : "border border-transparent hover:bg-slate-100/70 dark:hover:bg-slate-900/40"
                  }`}
                >
                  <button
                    onClick={() => !isRenaming && onSelectProject(project.id)}
                    className={`w-full text-left p-2.5 flex items-start gap-3 ${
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
                          className="w-full bg-white dark:bg-slate-900 border border-primary/40 rounded-md px-2 py-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-none"
                        />
                      ) : (
                        <p className="text-xs font-semibold truncate leading-tight">
                          {project.name}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400">
                        <span>{relativeTime(project.updatedAt)}</span>
                        <span>•</span>
                        <span>Step {project.currentStep}/6</span>
                        {project.wordCount > 0 && (
                          <>
                            <span>•</span>
                            <span>{project.wordCount} words</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Row actions */}
                  <div className="absolute right-1.5 top-1.5 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isRenaming ? (
                      <>
                        <button
                          onClick={commitRename}
                          className="p-1 rounded hover:bg-emerald-100 dark:hover:bg-emerald-950/30 text-emerald-600"
                          title="Save"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setRenamingId(null)}
                          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => beginRename(project)}
                          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500"
                          title="Rename"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete "${project.name}"? This cannot be undone.`,
                              )
                            ) {
                              onDeleteProject(project.id);
                            }
                          }}
                          className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950/30 text-slate-500 hover:text-red-500"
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
      </div>

      {/* Templates */}
      <div className="mb-8 flex-1">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Presets & Templates
          </span>
        </div>
        {templatesLoading ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 px-2 py-3">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Loading templates...</span>
          </div>
        ) : templates.length === 0 ? (
          <div className="px-2 py-2 text-[11px] text-slate-400">
            No templates available.
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {templates.map((tmpl) => (
              <button
                key={tmpl.id}
                onClick={() => onSelectTemplate(tmpl.body, tmpl.title)}
                className="group w-full text-left p-3 rounded-xl border border-card-border bg-white dark:bg-slate-900/40 hover:bg-orange-50/30 hover:border-primary/20 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors">
                    {tmpl.title}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                  {tmpl.description}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom status & settings */}
      <div className="border-t border-card-border pt-4 flex flex-col gap-2">
        <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors text-xs font-medium">
          <Bookmark className="w-4 h-4 text-slate-400" />
          <span>Bookmarks</span>
        </div>
        <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors text-xs font-medium">
          <History className="w-4 h-4 text-slate-400" />
          <span>History & Versions</span>
        </div>
        <div className="flex items-center gap-3 p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors text-xs font-medium">
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Settings</span>
        </div>

        <div className="mt-2 p-3.5 rounded-2xl bg-gradient-to-br from-orange-500/10 to-green-500/5 border border-orange-500/20 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-orange-500/10 rounded-full blur-xl" />
          <TrendingUp className="w-5 h-5 mx-auto text-orange-500 mb-1" />
          <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
            AI Co-Author Active
          </p>
          <p className="text-[9px] text-slate-400 mt-0.5">Neon Postgres sync enabled.</p>
        </div>
      </div>
    </aside>
  );
}
