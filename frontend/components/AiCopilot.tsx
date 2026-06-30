"use client";

import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  MessageSquare, 
  Send, 
  Mic, 
  MicOff,
  User, 
  Check, 
  History, 
  Volume2, 
  VolumeX, 
  ArrowRight,
  BookOpen
} from "lucide-react";

interface AiCopilotProps {
  articleText: string;
  setArticleText: (text: string) => void;
}

export default function AiCopilot({ articleText, setArticleText }: AiCopilotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("tools"); // tools, chat, comments
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hello! I am your SNS Co-Author. How can I help refine your research today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  
  // Voice Dictation
  const [isRecording, setIsRecording] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [speechActive, setSpeechActive] = useState(false);

  // Comments Thread
  const [comments, setComments] = useState([
    { id: 1, user: "Prof. Sanders", text: "Consider revising the Shor algorithm summary for precision.", line: 8, resolved: false },
    { id: 2, user: "Editor Dev", text: "Citations should ideally link directly to DOI indexes.", line: 17, resolved: false }
  ]);

  // Quick Action Handler
  const handleQuickAction = (action: string) => {
    setIsOpen(true);
    setActiveTab("chat");
    setMessages(prev => [...prev, { sender: "user", text: `Trigger Quick Action: ${action}` }]);
    
    let aiResponse = "";
    if (action === "Generate Abstract") {
      aiResponse = "Here is a synthesized Abstract for your paper:\n\n'Post-quantum distributed systems face immediate security vulnerabilities under Shor-level prime factorization regimes. We present a lattice-based overlay framework optimizing consensus key metrics by 40%...'";
    } else if (action === "Explain Like Professor") {
      aiResponse = "Think of lattice-based cryptography like finding the closest point in an incredibly dense grid of lines in 500 dimensions. It's so hard that even quantum computers, which can check multiple paths at once, get completely bogged down in the complexity.";
    } else if (action === "Summarize") {
      aiResponse = "Summary of paper:\n- Quantum Shor algorithm threatens traditional public-key consensus.\n- Lattice ciphers solve this but are computationally slow.\n- We optimize throughput grids with 40% key contraction.";
    } else if (action === "Generate Speech") {
      setIsSynthesizing(true);
      setTimeout(() => {
        setIsSynthesizing(false);
        setSpeechActive(true);
      }, 1500);
      aiResponse = "Speech audio synthesis compiled. You can play the audio speech script read by the 'Professor' voice profile.";
    } else {
      aiResponse = "Refined selection parameters updated. Review changes inside the primary sandbox.";
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: "ai", text: aiResponse }]);
    }, 800);
  };

  // Chat message submit
  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setMessages(prev => [...prev, { sender: "user", text: userText }]);
    setChatInput("");

    // Simple reactive simulated answers
    setTimeout(() => {
      let reply = "I've analyzed your request. I recommend adding a post-quantum cryptanalysis paragraph to support that claim.";
      if (userText.toLowerCase().includes("reference") || userText.toLowerCase().includes("cite")) {
        reply = "Citations are looking good. Suggest compiling citations using IEEE formatting at Step 5.";
      } else if (userText.toLowerCase().includes("simplify")) {
        reply = "We can rewrite the selected paragraph to use active verbs. Try clicking the 'Passive ➔ Active' button in Editor panel.";
      }
      setMessages(prev => [...prev, { sender: "ai", text: reply }]);
    }, 800);
  };

  // Record Dictation simulator
  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      // Append simulated voice text
      const transcript = " Additionally, edge ciphers can establish localized lattice channels without synchronizing with central SCADA directories.";
      setArticleText(articleText + transcript);
      setMessages(prev => [...prev, { sender: "ai", text: `Transcribed & appended: "${transcript}"` }]);
    } else {
      setIsRecording(true);
    }
  };

  const resolveComment = (id: number) => {
    setComments(prev => prev.map(c => c.id === id ? { ...c, resolved: true } : c));
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Expanded Console Card */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[460px] glass-panel rounded-3xl shadow-2xl border border-card-border mb-4 flex flex-col justify-between overflow-hidden animate-float">
          {/* Header tabs */}
          <div className="bg-white dark:bg-slate-900 border-b border-card-border p-3 flex items-center justify-between">
            <div className="flex gap-1.5 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl w-full">
              {["tools", "chat", "comments"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                    activeTab === tab
                      ? "bg-white dark:bg-slate-800 text-primary shadow-sm"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {tab === "tools" ? "Quick Copilot" : tab === "chat" ? "AI Chat" : "Comments"}
                </button>
              ))}
            </div>
            
            <button 
              onClick={() => setIsOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-600 pl-2 pr-1 font-semibold"
            >
              Close
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col">
            
            {/* Quick Tools list */}
            {activeTab === "tools" && (
              <div className="grid grid-cols-2 gap-2 text-left h-full content-start">
                {[
                  "Generate Abstract",
                  "Summarize",
                  "Explain Like Professor",
                  "Generate Speech",
                  "Add References",
                  "Generate Conclusion",
                  "Convert to PPT"
                ].map((act) => (
                  <button
                    key={act}
                    onClick={() => handleQuickAction(act)}
                    className="p-3 bg-white dark:bg-slate-900 hover:bg-orange-50/50 hover:border-primary/20 text-[10px] font-semibold text-slate-700 dark:text-slate-300 rounded-2xl text-left transition-all duration-200"
                  >
                    {act}
                  </button>
                ))}

                {/* Simulated Dictation button inside toolsets */}
                <button
                  onClick={toggleRecording}
                  className={`col-span-2 p-3 border flex items-center justify-between rounded-2xl transition-all ${
                    isRecording 
                      ? "bg-red-500/10 border-red-500/30 text-red-500 animate-pulse"
                      : "bg-primary/5 border-primary/10 text-primary hover:bg-primary/10"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isRecording ? <MicOff className="w-4 h-4 text-red-500" /> : <Mic className="w-4 h-4 text-primary" />}
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      {isRecording ? "Listening & transcribing..." : "Dictate voice co-author"}
                    </span>
                  </div>

                  {/* Pulsing sound waves */}
                  {isRecording && (
                    <div className="flex items-end gap-0.5 h-6">
                      <div className="w-1 bg-red-500 audio-bar" />
                      <div className="w-1 bg-red-500 audio-bar" />
                      <div className="w-1 bg-red-500 audio-bar" />
                      <div className="w-1 bg-red-500 audio-bar" />
                    </div>
                  )}
                </button>
              </div>
            )}

            {/* Chat Panel */}
            {activeTab === "chat" && (
              <div className="flex flex-col gap-3 flex-1 justify-end h-full">
                <div className="flex-1 overflow-y-auto flex flex-col gap-3 max-h-[280px] pr-1.5 scrollbar-thin">
                  {messages.map((m, idx) => (
                    <div 
                      key={idx}
                      className={`flex items-start gap-2.5 max-w-[85%] ${m.sender === "user" ? "self-end flex-row-reverse" : "self-start"}`}
                    >
                      <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center font-bold text-[9px] ${
                        m.sender === "user" ? "bg-primary text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                      }`}>
                        {m.sender === "user" ? "U" : "AI"}
                      </div>
                      <div className={`p-3 rounded-2xl text-[11px] leading-relaxed ${
                        m.sender === "user" 
                          ? "bg-primary text-white rounded-tr-none" 
                          : "bg-slate-150 dark:bg-slate-900 border border-card-border rounded-tl-none"
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  ))}

                  {/* Speech synthesizer card */}
                  {isSynthesizing && (
                    <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-[10px] text-slate-300 flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-t-orange-400 border-r-transparent border-slate-600 animate-spin rounded-full" />
                      <span>Synthesizing speech waves...</span>
                    </div>
                  )}

                  {speechActive && (
                    <div className="p-3 bg-slate-900 border border-orange-500/20 rounded-2xl flex items-center justify-between text-xs text-orange-400 mt-2">
                      <span className="flex items-center gap-1.5 font-bold"><Volume2 className="w-4 h-4 animate-float" /> Speech Ready</span>
                      <button 
                        onClick={() => setSpeechActive(false)}
                        className="text-[9px] bg-orange-500/10 px-2 py-0.5 rounded uppercase font-semibold"
                      >
                        Stop Play
                      </button>
                    </div>
                  )}
                </div>

                {/* Input form */}
                <form onSubmit={handleSendChat} className="flex gap-1.5 border-t border-card-border pt-3 mt-auto">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask co-author details..."
                    className="flex-1 bg-slate-50 dark:bg-slate-900 text-xs px-3 py-2 rounded-xl border border-card-border outline-none focus:border-primary/50"
                  />
                  <button type="submit" className="p-2 rounded-xl bg-primary hover:bg-primary-hover text-white shadow-sm shrink-0">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}

            {/* Comments Thread */}
            {activeTab === "comments" && (
              <div className="flex flex-col gap-2 h-full justify-start">
                {comments.filter(c => !c.resolved).length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 text-center h-full my-auto">
                    <Check className="w-7 h-7 text-emerald-500" />
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">All Comments Resolved</span>
                  </div>
                ) : (
                  comments.filter(c => !c.resolved).map((c) => (
                    <div key={c.id} className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-card-border flex flex-col gap-2">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{c.user}</span>
                        <span className="text-slate-400">Line {c.line}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-normal">{c.text}</p>
                      <button
                        onClick={() => resolveComment(c.id)}
                        className="self-end text-[9px] bg-slate-100 hover:bg-emerald-500 hover:text-white dark:bg-slate-800 font-bold px-2 py-1 rounded transition-colors flex items-center gap-0.5"
                      >
                        <Check className="w-3 h-3" />
                        <span>Resolve</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

          </div>
        </div>
      )}

      {/* Floating Sparkle Action Circle Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-orange-500 to-green-500 text-white flex items-center justify-center shadow-lg hover:shadow-orange-500/20 active:scale-[0.97] transition-all hover:scale-105 group relative overflow-hidden"
        aria-label="Toggle AI Assistant"
      >
        <Sparkles className="w-6 h-6 animate-float group-hover:rotate-12 transition-transform" />
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </button>

    </div>
  );
}
