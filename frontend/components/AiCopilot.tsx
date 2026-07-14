"use client";

import React, { useEffect, useRef, useState } from "react";
import { Send, Sparkles, X, Zap } from "lucide-react";
import { aiApi, type ChatMessage } from "@/lib/api";

interface AiCopilotProps {
  articleText: string;
  setArticleText: (text: string) => void;
}

export default function AiCopilot({ articleText }: AiCopilotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your SNS AI Co-Author. Paste an article, then ask me to summarize, generate titles, extract citations, or draft sections.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [modelLabel, setModelLabel] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await aiApi.chat(nextMessages, articleText);
      setModelLabel(res.model);
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `I couldn\u2019t reach the AI service. ${msg}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: "Summarize", prompt: "Summarize the article in 4 bullet points." },
    { label: "Suggest titles", prompt: "Suggest three magazine-style titles for this article." },
    { label: "Extract citations", prompt: "List every citation or reference you can identify in the article." },
    { label: "Draft abstract", prompt: "Write a formal abstract for this article in 120 words." },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="w-80 sm:w-96 h-[520px] bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/80 mb-4 flex flex-col overflow-hidden" style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
          <div className="border-b border-slate-200 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-400 to-green-500 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="typo-small font-bold text-slate-800">SNS Co-Author</span>
                {modelLabel && <span className="typo-caption text-slate-400 font-mono">model: {modelLabel}</span>}
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors" aria-label="Close copilot">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scroll-smooth">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex items-start gap-2.5 max-w-[88%] ${m.role === "user" ? "self-end flex-row-reverse" : "self-start"}`}>
                  <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center font-bold typo-caption ${m.role === "user" ? "bg-primary text-white" : "bg-slate-200 text-slate-500"}`}>
                  {m.role === "user" ? "U" : "AI"}
                </div>
                <div className={`p-3 rounded-xl typo-body whitespace-pre-wrap ${m.role === "user" ? "bg-primary text-white rounded-tr-none" : "bg-slate-50 border border-slate-200 rounded-tl-none text-slate-700"}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="self-start flex items-center gap-2 text-slate-400 typo-body">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 border-t-slate-500 animate-spin" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 p-2 flex flex-wrap gap-1 bg-slate-50/50">
            {quickActions.map((q) => (
              <button key={q.label} onClick={() => void send(q.prompt)} disabled={loading}
                className="typo-caption font-semibold px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-primary/30 hover:text-primary disabled:opacity-40 transition-all duration-250">
                <Zap className="w-3 h-3 inline -mt-0.5 mr-0.5 text-amber-400" />
                {q.label}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex gap-1.5 border-t border-slate-200 p-3 bg-white">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask the co-author..."
              className="flex-1 bg-slate-50 typo-small px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-primary/50 transition-colors" />
            <button type="submit" disabled={loading || !input.trim()}
              className="p-2 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-40 text-white shadow-sm shrink-0 transition-all duration-250">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      <button onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-green-500 text-white flex items-center justify-center shadow-lg hover:shadow-orange-500/20 active:scale-95 transition-all duration-250 hover:scale-105 group relative overflow-hidden"
        aria-label="Toggle AI Assistant">
        <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform duration-250" />
      </button>
    </div>
  );
}
