import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Loader2, Bot, User, Quote, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useStore } from "../lib/store";
import { chatWithKnowledge } from "../lib/gemini";
import { performRAG } from "../lib/intelligenceService";
import Markdown from "react-markdown";
import { cn } from "../lib/utils";

export default function AetherChat() {
  const { messages, addMessage, documents } = useStore();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAuralEnabled, setIsAuralEnabled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const speak = (text: string) => {
    if (!isAuralEnabled) return;
    
    // Clean markdown for cleaner speech
    const cleanText = text.replace(/[#*`_~\[\]()]/g, "").slice(0, 300);
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.1;
    utterance.pitch = 0.9;
    
    // Attempt to find a high-quality electronic or "Siri" type voice
    const voices = window.speechSynthesis.getVoices();
    const synthVoice = voices.find(v => v.name.includes("Google") || v.name.includes("Natural")) || voices[0];
    if (synthVoice) utterance.voice = synthVoice;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput("");
    addMessage({ 
      role: "user", 
      content: userMsg, 
      timestamp: new Date().toISOString() 
    });

    setIsLoading(true);
    
    try {
      // 1. Perform RAG Retrieval
      const context = await performRAG(userMsg);
      
      // 2. Chat with Gemini
      const history = (messages || []).map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const aiResponse = await chatWithKnowledge(userMsg, context, history);
      
      const assistantMsg = aiResponse || "I encountered an error in the neural link.";
      
      addMessage({
        role: "assistant",
        content: assistantMsg,
        timestamp: new Date().toISOString()
      });

      if (isAuralEnabled) {
        speak(assistantMsg);
      }
    } catch (err) {
      console.error(err);
      addMessage({
        role: "assistant",
        content: "Strategic neural failure. Inability to retrieve intelligence context.",
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-aether-card border border-aether-border rounded-xl overflow-hidden shadow-2xl">
      {/* Chat header */}
      <div className="p-4 border-b border-aether-border flex items-center justify-between bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-aether-accent/10 rounded-lg text-aether-accent">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">RAG Intelligence Assistant</h3>
            <p className="text-[10px] text-emerald-500 font-mono tracking-tighter uppercase">Authorized: Level 5 Clearancce</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={() => {
                    setIsAuralEnabled(!isAuralEnabled);
                    if (!isAuralEnabled) speak("Aural interface initialized.");
                    else window.speechSynthesis.cancel();
                }}
                className={cn(
                    "p-2 rounded-lg transition-all",
                    isAuralEnabled ? "bg-aether-accent/20 text-aether-accent" : "bg-zinc-800 text-zinc-500 hover:text-zinc-300"
                )}
                title="Toggle Aural Interface"
            >
                {isAuralEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <span className="text-[10px] font-mono text-aether-muted uppercase hidden sm:block">Sources: {documents.length} Indexed</span>
        </div>
      </div>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar bg-[radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.03),_transparent_40%)]">
        {(messages || []).length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center px-12">
            <Sparkles className="w-12 h-12 mb-4 text-aether-accent" />
            <p className="text-sm font-medium">Neural link established. Ask a strategic question about your uploaded Intelligence Sources.</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {(messages || []).map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4 max-w-[90%]",
                msg.role === "user" ? "ml-auto flex-row-reverse text-right" : "mr-auto"
              )}
            >
              <div className={cn(
                "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border",
                msg.role === "user" ? "bg-zinc-800 border-zinc-700" : "bg-aether-accent/10 border-aether-accent/50 text-aether-accent"
              )}>
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={cn(
                "space-y-2",
                msg.role === "user" ? "items-end" : "items-start"
              )}>
                <div className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed",
                  msg.role === "user" 
                    ? "bg-zinc-800 text-zinc-100 rounded-tr-none border border-zinc-700" 
                    : "bg-zinc-900 border border-aether-border text-zinc-300 rounded-tl-none prose prose-invert prose-p:my-0 prose-pre:bg-black/50"
                )}>
                  <Markdown>{msg.content}</Markdown>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-aether-muted font-mono opacity-50">
                    <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    <span>•</span>
                    <span className="uppercase">{msg.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex gap-4 mr-auto"
          >
            <div className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-aether-accent/5 border border-aether-accent/20">
              <Loader2 className="w-4 h-4 text-aether-accent animate-spin" />
            </div>
            <div className="bg-zinc-900/50 p-4 rounded-2xl rounded-tl-none border border-aether-border">
                <div className="flex gap-1">
                    <span className="w-1 h-1 bg-aether-accent rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1 h-1 bg-aether-accent rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1 h-1 bg-aether-accent rounded-full animate-bounce" />
                </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-aether-border bg-zinc-900/30">
        <div className="flex gap-2 relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Interrogate knowledge base..."
            className="flex-1 bg-zinc-950 border border-aether-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-aether-accent group-hover:border-aether-muted/50 transition-all font-sans"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="bg-aether-accent hover:bg-blue-600 disabled:opacity-50 text-white rounded-xl p-3 transition-all flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
