/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Network, 
  LayoutDashboard, 
  Shield, 
  Terminal as TerminalIcon,
  Search,
  Scan,
  RefreshCw,
  LogOut,
  ChevronRight,
  MessageSquare,
  Clock,
  Mic,
  ShieldAlert,
  Cpu,
  BrainCircuit,
  Workflow,
  Download,
  AlertCircle,
  Zap,
  Trash2,
  X,
  Trophy
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";

import { useStore } from "./lib/store";
import { processFile, synthesizeKnowledge } from "./lib/intelligenceService";

import FileIntake from "./components/FileIntake";
import KnowledgeGraph from "./components/KnowledgeGraph";
import AetherBento from "./components/AetherBento";
import AetherChat from "./components/AetherChat";
import AetherTimeline from "./components/AetherTimeline";
import CollaborationLayer from "./components/CollaborationLayer";
import QuizSystem from "./components/QuizSystem";

type Tab = "dashboard" | "graph" | "chat" | "timeline" | "cyber" | "quiz";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [files, setFiles] = useState<File[]>([]);
  const { 
    isProcessing, 
    setProcessing, 
    activeAgent,
    logs, 
    addLog, 
    graph, 
    insights, 
    documents,
    removeDocument,
    messages,
    timelineEvents,
    cyberInsights,
    selectedNodeId,
    deleteNode,
    setSelectedNodeId
  } = useStore();
  
  const [selectedCyberDetail, setSelectedCyberDetail] = useState<{ title: string, content: string } | null>(null);
  const [isLockedDown, setIsLockedDown] = useState(false);
  
  const handleLockdown = () => {
    setIsLockedDown(true);
    setSelectedCyberDetail(null);
  };
  
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Speech Recognition if browser supports it
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        addLog(`Voice Intel Recognized: "${transcript}"`);
        setIsListening(false);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  useEffect(() => {
    if (files.length > 0 && !isProcessing) {
      executeSynthesis();
    }
  }, [files, isProcessing]);

  const handleFilesAccepted = (newFiles: File[]) => {
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (idx: number) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const executeSynthesis = async () => {
    if (files.length === 0 && documents.length === 0) {
      addLog("WARNING: No intelligence sources in queue.");
      return;
    }
    
    setProcessing(true);
    addLog("Initializing Global Knowledge Synthesis...");
    
    try {
      // 1. Process all pending files into the global document store
      if (files.length > 0) {
        for (const file of files) {
          addLog(`Analyzing: ${file.name}...`);
          await processFile(file);
        }
        setFiles([]);
      }
      
      // 2. Trigger a full knowledge synthesis to update Graph, Timeline, Insights, and Cyber Ops
      addLog("Synthesizing Strategic Intelligence across all sectors...");
      await synthesizeKnowledge();
      
      addLog("SUCCESS: All systems synchronized with new Knowledge Base.");
    } catch (err) {
      console.error(err);
      addLog("CRITICAL FAILURE: Neural link desync during synthesis.");
    } finally {
      setProcessing(false);
    }
  };

  const downloadReport = () => {
    const reportContent = `
# AETHER STRATEGIC INTELLIGENCE REPORT
Generated: ${new Date().toLocaleString()}

## 1. KNOWLEDGE OVERVIEW
- Indexed Sources: ${documents.length}
- Identified Entities: ${graph.nodes.length}
- Relational Overlaps: ${graph.links.length}

## 2. STRATEGIC INSIGHTS
${insights.map(i => `### [${i.type.toUpperCase()}] ${i.title}\nImpact: ${i.impact}\n${i.description}`).join("\n\n")}

## 3. CYBER VULNERABILITY AUDIT
${cyberInsights.map(c => `- ${c.label}: ${c.value}% Score (${c.status} Risk)`).join("\n")}

## 4. TEMPORAL TRAJECTORY
${timelineEvents.map(e => `- ${e.date}: ${e.event} (Impact: ${e.impact}%)`).join("\n")}

---
AUTHENTICATED LEVEL 5 REPORT. PROPERTY OF AETHER STRATEGIC COMMAND.
    `;

    const blob = new Blob([reportContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Aether_Strategic_Report_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog("Strategic Intelligence Report Exported.");
  };

  const toggleVoice = () => {
    if (!recognitionRef.current) {
      addLog("WARNING: Voice systems not compatible with this node.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setIsListening(true);
      recognitionRef.current.start();
      addLog("Listening for Strategic Voice Commands...");
    }
  };

  return (
    <div className={cn(
      "flex h-screen bg-aether-bg selection:bg-aether-accent/20 relative",
      isLockedDown && "after:content-[''] after:fixed after:inset-0 after:bg-red-500/5 after:pointer-events-none after:z-[200] animate-pulse"
    )}>
      {/* Lockdown Banner */}
      <AnimatePresence>
        {isLockedDown && (
          <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="fixed top-0 left-0 w-full z-[300] bg-red-600 text-white px-4 py-2 flex items-center justify-between shadow-xl"
          >
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 animate-bounce" />
              <span className="text-xs font-black uppercase tracking-[0.2em]">System Protocol: Critical Lockdown Active</span>
            </div>
            <button 
              onClick={() => setIsLockedDown(false)}
              className="px-4 py-1 bg-white text-red-600 rounded-full text-[10px] font-black uppercase hover:bg-zinc-100 transition-colors"
            >
              Release Protocol
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CollaborationLayer />

      <AnimatePresence>
        {isProcessing && activeAgent && (
           <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-8"
           >
              <div className="w-full max-w-2xl bg-zinc-900 border border-aether-accent/30 rounded-3xl p-12 text-center relative overflow-hidden shadow-[0_0_100px_-20px_rgba(59,130,246,0.3)]">
                 <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800 overflow-hidden">
                    <motion.div 
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="h-full w-1/3 bg-aether-accent shadow-[0_0_15px_rgba(59,130,246,1)]"
                    />
                 </div>

                 <div className="mb-8 relative">
                    <div className="w-24 h-24 bg-aether-accent/10 rounded-full flex items-center justify-center mx-auto border border-aether-accent/20 animate-pulse">
                        <Zap className="w-12 h-12 text-aether-accent" />
                    </div>
                    <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.1, opacity: 0.3 }}
                        transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
                        className="absolute inset-0 bg-aether-accent rounded-full filter blur-3xl -z-10"
                    />
                 </div>

                 <h2 className="text-sm font-mono text-aether-accent tracking-[0.4em] uppercase mb-2">Neural Orchestration Active</h2>
                 <h3 className="text-4xl font-black tracking-tighter uppercase mb-6 flex items-center justify-center gap-4">
                    Stage: <span className="text-white">{activeAgent}</span>
                 </h3>
                 
                 <div className="max-w-md mx-auto bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[10px] text-zinc-500 text-left mb-8">
                    {logs.slice(0, 3).map((log, i) => (
                        <div key={i} className="mb-1 truncate">
                            <span className="text-aether-accent/50 mr-2">EXE:</span> {log}
                        </div>
                    ))}
                 </div>

                 <p className="text-zinc-400 text-sm italic">Synchronizing cross-domain intelligence vectors...</p>
              </div>
           </motion.div>
        )}
      </AnimatePresence>
      
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
         <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.05)_0%,_transparent_50%)] animate-pulse" />
      </div>

      {/* Sidebar navigation */}
      <nav className="w-20 lg:w-64 border-r border-aether-border flex flex-col justify-between py-8 px-4 shrink-0 transition-all duration-300 bg-zinc-950/40 backdrop-blur-xl z-50">
        <div className="space-y-8">
          <div className="flex items-center gap-3 px-2 group cursor-pointer">
            <div className="w-10 h-10 bg-aether-accent rounded-xl flex items-center justify-center shadow-[0_0_20px_-5px_rgba(59,130,246,0.5)] group-hover:scale-110 transition-transform">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="hidden lg:block">
                <span className="font-bold text-xl tracking-tighter block leading-none">AETHER</span>
                <span className="text-[9px] font-mono text-aether-accent tracking-widest uppercase">Strategic OS</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <NavItem 
              icon={<LayoutDashboard className="w-5 h-5" />} 
              label="Intelligence Hub" 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
            />
            <NavItem 
              icon={<Network className="w-5 h-5" />} 
              label="Neural Map" 
              active={activeTab === 'graph'} 
              onClick={() => setActiveTab('graph')} 
            />
            <NavItem 
              icon={<MessageSquare className="w-5 h-5" />} 
              label="Strategic Chat" 
              active={activeTab === 'chat'} 
              onClick={() => setActiveTab('chat')} 
            />
            <NavItem 
              icon={<Clock className="w-5 h-5" />} 
              label="Temporal View" 
              active={activeTab === 'timeline'} 
              onClick={() => setActiveTab('timeline')} 
            />
            <NavItem 
              icon={<ShieldAlert className="w-5 h-5" />} 
              label="Cyber Ops" 
              active={activeTab === 'cyber'} 
              onClick={() => setActiveTab('cyber')} 
            />
            <NavItem 
              icon={<Trophy className="w-5 h-5" />} 
              label="Neural Quiz" 
              active={activeTab === 'quiz'} 
              onClick={() => setActiveTab('quiz')} 
            />
          </div>

          <div className="pt-8 px-2">
            <div className="tech-label mb-4 hidden lg:block opacity-50 flex items-center gap-2">
                <Workflow className="w-3 h-3" />
                Live Strategic Logs
            </div>
            <div className="hidden lg:flex flex-col gap-3 max-h-[250px] overflow-y-auto no-scrollbar mask-fade-bottom">
              {logs.map((log, i) => (
                <div key={i} className="text-[10px] font-mono text-zinc-500 flex gap-2 group/log">
                  <span className="text-aether-accent/40 shrink-0 group-hover/log:text-aether-accent transition-colors">[{new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'})}]</span>
                  <span className="truncate group-hover/log:text-zinc-300 transition-colors">{log}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 px-2">
          {documents.length > 0 && (
              <button 
                onClick={downloadReport}
                className="hidden lg:flex items-center gap-3 w-full p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/20 transition-all group"
              >
                <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">Export Strategic Report</span>
              </button>
          )}
          <div className="hidden lg:flex items-center gap-3 p-3 rounded-xl">
            {/* Profile removed as requested */}
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header bar */}
        <header className="h-20 border-b border-aether-border flex items-center justify-between px-8 bg-aether-bg/30 backdrop-blur-2xl sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-aether-border rounded-lg shadow-inner">
                <span className={cn("h-2 w-2 rounded-full", isProcessing ? "bg-amber-500 animate-pulse" : "bg-emerald-500 animate-pulse")} />
                <span className="tech-label text-[10px] tracking-[0.2em]">{isProcessing ? "Processing" : "System Ready"}</span>
            </div>
            <div className="h-8 w-[1px] bg-aether-border mx-2" />
            <div className="flex items-center gap-4">
                <HeaderStat label="Intel Points" value={documents.length * 12} />
                <HeaderStat label="Neural Coherence" value="98.4%" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
                onClick={toggleVoice}
                className={cn(
                    "p-2.5 rounded-xl transition-all relative group",
                    isListening ? "bg-red-500 text-white shadow-[0_0_20px_-2px_rgba(239,68,68,0.5)]" : "bg-zinc-900 border border-aether-border text-zinc-400 hover:text-white"
                )}
            >
              <Mic className={cn("w-5 h-5", isListening && "animate-pulse")} />
              {isListening && <div className="absolute inset-0 rounded-xl border border-white animate-ping opacity-20" />}
            </button>
            <button 
                className="bg-aether-accent hover:bg-blue-600 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all active:scale-95 flex items-center gap-2 group overflow-hidden"
                onClick={executeSynthesis}
                disabled={isProcessing}
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4 group-hover:rotate-12 transition-transform" /> }
              <span>Neural Synthesis</span>
            </button>
          </div>
        </header>

        {/* Dynamic Panels */}
        <div className="flex-1 flex overflow-hidden p-8 gap-8">
            <div className="flex-1 min-w-0 flex flex-col h-full">
                <div className="mb-8 flex justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                             <div className="h-1 shadow-glow shadow-aether-accent/40 w-8 bg-aether-accent rounded-full" />
                             <span className="tech-label font-black text-aether-accent">Tab Index: 0{["dashboard", "graph", "chat", "timeline", "cyber", "quiz"].indexOf(activeTab) + 1}</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase">
                            {activeTab === 'quiz' ? 'Neural Assessment' : activeTab} VIEW
                        </h1>
                    </div>
                </div>

                <div className="flex-1 min-h-0 relative">
                <AnimatePresence mode="wait">
                    {activeTab === 'dashboard' && (
                        <motion.div key="dash" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="h-full">
                            <AetherBento />
                        </motion.div>
                    )}
                    {activeTab === 'graph' && (
                        <motion.div key="graph" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="h-full bg-black/40 bento-card p-0 shadow-2xl relative overflow-hidden">
                             <KnowledgeGraph data={graph} />
                             
                             {selectedNodeId && (
                                 <motion.div 
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="absolute bottom-6 right-6 w-80 bg-zinc-900/90 backdrop-blur-xl border border-aether-accent/30 rounded-2xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-10"
                                >
                                     <div className="flex justify-between items-start mb-4">
                                         <div className="flex flex-col">
                                           <span className="tech-label text-aether-accent">Node Inspection</span>
                                           <h3 className="text-xl font-black mt-1 uppercase truncate max-w-[180px]">{selectedNodeId}</h3>
                                         </div>
                                         <div className="flex gap-2">
                                           <button 
                                             onClick={() => {
                                               if (selectedNodeId) {
                                                 deleteNode(selectedNodeId);
                                                 addLog(`Intelligence Entity [${selectedNodeId}] purged from neural map.`);
                                               }
                                             }}
                                             className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all border border-red-500/20"
                                             title="Purge Node"
                                           >
                                             <Trash2 className="w-4 h-4" />
                                           </button>
                                           <button 
                                             onClick={() => setSelectedNodeId(null)}
                                             className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white transition-all border border-white/5"
                                           >
                                             <ChevronRight className="w-4 h-4 rotate-90" />
                                           </button>
                                         </div>
                                     </div>
                                     <div className="h-px bg-white/5 my-4" />
                                     <div className="space-y-4">
                                         <div className="flex justify-between text-[10px] font-mono">
                                             <span className="opacity-50">Centrality Index</span>
                                             <span className="text-emerald-500">
                                               {graph.nodes.length > 0 
                                                 ? Math.round((graph.links.filter(l => {
                                                     const s = typeof l.source === 'string' ? l.source : (l.source as any).id;
                                                     const t = typeof l.target === 'string' ? l.target : (l.target as any).id;
                                                     return s === selectedNodeId || t === selectedNodeId;
                                                   }).length / graph.nodes.length) * 100) 
                                                 : 0}%
                                             </span>
                                         </div>
                                         <div className="flex justify-between text-[10px] font-mono">
                                             <span className="opacity-50">Related Nodes</span>
                                             <span className="text-zinc-300">
                                               {graph.links.filter(l => {
                                                 const s = typeof l.source === 'string' ? l.source : (l.source as any).id;
                                                 const t = typeof l.target === 'string' ? l.target : (l.target as any).id;
                                                 return s === selectedNodeId || t === selectedNodeId;
                                               }).length}
                                             </span>
                                         </div>
                                     </div>
                                 </motion.div>
                             )}
                        </motion.div>
                    )}
                    {activeTab === 'chat' && (
                        <motion.div key="chat" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full">
                            <AetherChat />
                        </motion.div>
                    )}
                    {activeTab === 'timeline' && (
                        <motion.div key="timeline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full bento-card border-dashed">
                             <AetherTimeline events={timelineEvents} />
                        </motion.div>
                    )}
                    {activeTab === 'cyber' && (
                        <motion.div key="cyber" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} className="h-full overflow-y-auto custom-scrollbar">
                            <div className="space-y-8 pb-12">
                                <div 
                                    className="flex items-center justify-between bg-red-500/5 border border-red-500/20 p-6 rounded-2xl relative overflow-hidden cursor-pointer hover:bg-red-500/10 transition-all group"
                                    onClick={() => setSelectedCyberDetail({
                                        title: "Cyber-Intelligence Operational Mode",
                                        content: "The system is currently scanning for high-frequency linguistic anomalies and data parity errors. Elevated threat levels indicate dense technical jargon or inconsistent metadata across sources."
                                    })}
                                >
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 animate-pulse group-hover:scale-110 transition-all">
                                            <ShieldAlert className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black uppercase tracking-tighter">Cyber-Intelligence Operational Mode</h2>
                                            <p className="text-red-500/60 font-mono text-xs mt-1 uppercase tracking-[0.3em]">Authorized Personnel Only - Scanning Unstructured Security Logs</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="tech-label text-red-500 block mb-1">Threat Level</span>
                                        <span className="text-3xl font-black text-red-500">ELEVATED</span>
                                    </div>
                                    <div className="absolute top-0 right-0 h-full w-1 flex flex-col gap-1 py-1">
                                         {[...Array(10)].map((_, i) => <div key={i} className="flex-1 w-full bg-red-500/20" />)}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {cyberInsights.map((risk, i) => (
                                        <div key={i} className="bento-card border-red-500/10 bg-zinc-900/40 group hover:border-red-500/30 transition-all">
                                            <div className="flex justify-between items-start mb-6">
                                                <span className="tech-label text-red-500">{risk.status} RISK</span>
                                                <div className="h-2 w-2 rounded-full bg-red-500 animate-ping group-hover:animate-none" />
                                            </div>
                                            <h4 className="text-lg font-bold mb-4 font-sans tracking-tight">{risk.label}</h4>
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-[10px] font-mono opacity-50">
                                                    <span>Threat Score</span>
                                                    <span>{risk.value}%</span>
                                                </div>
                                                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                                    <motion.div 
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${risk.value}%` }}
                                                        className="h-full bg-red-500"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {!cyberInsights.length && (
                                        <div className="md:col-span-3 py-24 text-center opacity-20">
                                            <ShieldAlert className="w-12 h-12 mx-auto mb-4" />
                                            <p>No high-probability cyber threats detected in current ingestion pool.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                    {activeTab === 'quiz' && (
                        <motion.div key="quiz" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="h-full">
                            <QuizSystem />
                        </motion.div>
                    )}
                </AnimatePresence>
                </div>
            </div>

            {/* Ingestion Panel - Persistent Side Panel */}
            <aside className="w-96 shrink-0 hidden xl:flex flex-col gap-8">
                 <div className="bento-card bg-zinc-950/40 p-0 flex flex-col h-full overflow-hidden relative">
                    <div className="p-6 border-b border-aether-border/50 flex items-center gap-3 bg-zinc-900/50 relative z-10">
                         <div className="p-2 bg-aether-accent/10 rounded-lg text-aether-accent">
                             <TerminalIcon className="w-4 h-4" />
                         </div>
                         <h3 className="text-sm font-bold uppercase tracking-widest">Intelligence Ingestion</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 custom-scrollbar relative z-10">
                         <FileIntake 
                            onFilesAccepted={handleFilesAccepted} 
                            files={files} 
                            onRemoveFile={removeFile}
                            isProcessing={isProcessing}
                        />
                         {documents.length > 0 && (
                            <div className="mt-12">
                                <h4 className="tech-label text-[9px] mb-6 block border-b border-white/5 pb-2">Archived Knowledge ({documents.length})</h4>
                                <div className="space-y-3">
                                    {documents.map((d) => (
                                        <div key={d.id} className="p-4 bg-zinc-900/50 rounded-xl border border-white/5 flex items-center justify-between group hover:border-aether-accent/20 transition-all">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <Scan className="w-3 h-3 text-emerald-500 shrink-0" />
                                                <span className="text-[10px] font-mono truncate">{d.name}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <span className="text-[8px] text-zinc-600 font-mono shrink-0 px-2 py-0.5 bg-black rounded uppercase">Indexed</span>
                                              <button 
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  removeDocument(d.id);
                                                  addLog(`Intel Asset [${d.name}] purged from repository.`);
                                                }}
                                                className="p-1.5 rounded-lg text-zinc-600 hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                                                title="Purge Intel Asset"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                         )}
                    </div>
                    <div className="p-6 border-t border-aether-border/50 bg-zinc-900/50 relative z-10">
                        <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={(files.length === 0 && documents.length === 0) || isProcessing}
                            onClick={executeSynthesis}
                            className="w-full bg-white text-aether-accent py-4 rounded-xl text-sm font-black uppercase tracking-widest shadow-2xl disabled:bg-white/10 disabled:text-white/20 transition-all flex items-center justify-center gap-3"
                        >
                            {isProcessing ? "Analyzing..." : documents.length > 0 ? "Re-Synthesize Assets" : `Ingest ${files.length} Source(s)`}
                            <ChevronRight className="w-4 h-4" />
                        </motion.button>
                    </div>

                    <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
                 </div>
            </aside>
        </div>
      </main>

      <AnimatePresence>
        {selectedCyberDetail && (
           <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl"
           onClick={() => setSelectedCyberDetail(null)}
         >
           <motion.div 
             initial={{ scale: 0.9, y: 20 }}
             animate={{ scale: 1, y: 0 }}
             exit={{ scale: 0.9, y: 20 }}
             className="bg-zinc-900 border border-red-500/20 p-8 rounded-3xl max-w-lg w-full shadow-2xl relative overflow-hidden"
             onClick={e => e.stopPropagation()}
           >
              <div className="absolute top-0 left-0 w-full h-1 bg-red-500/40" />
              <button 
                onClick={() => setSelectedCyberDetail(null)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 rounded-xl bg-red-500/10 text-red-500">
                   <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                   <h3 className="text-2xl font-black tracking-tighter uppercase">{selectedCyberDetail.title}</h3>
                   <span className="text-[10px] font-mono text-red-500 uppercase tracking-widest">Protocol Level 5</span>
                </div>
              </div>

              <p className="text-zinc-300 leading-relaxed text-sm italic mb-8 border-l-2 border-red-500/20 pl-4 py-2">
                {selectedCyberDetail.content}
              </p>

              <div className="grid grid-cols-2 gap-4">
                 <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[9px] text-zinc-500 uppercase block mb-1">Risk Vector</span>
                    <span className="text-xs font-bold text-white uppercase">Neural Drift</span>
                 </div>
                 <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[9px] text-zinc-500 uppercase block mb-1">Status</span>
                    <span className="text-xs font-bold text-red-500 uppercase">Intercepted</span>
                 </div>
              </div>

              <div className="mt-8">
                <button 
                  onClick={handleLockdown}
                  className="w-full py-4 bg-red-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 active:scale-95"
                >
                  Confirm Lockdown
                </button>
              </div>
           </motion.div>
         </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 w-full p-3.5 rounded-2xl transition-all duration-300 group relative overflow-hidden",
        active 
            ? "bg-aether-accent/10 border border-aether-accent/20 text-aether-accent shadow-[0_4px_15px_-4px_rgba(59,130,246,0.3)]" 
            : "text-zinc-500 hover:bg-zinc-900/50 hover:text-zinc-300 border border-transparent"
      )}
    >
      <span className={cn("shrink-0 transition-transform group-hover:scale-110 relative z-10", active ? "text-aether-accent" : "text-zinc-500 group-hover:text-zinc-300")}>
        {icon}
      </span>
      <span className="hidden lg:block text-xs font-black tracking-tight uppercase leading-none relative z-10">{label}</span>
      {active && (
        <motion.div 
          layoutId="active-nav-indicator" 
          className="absolute left-[-4px] top-[25%] bottom-[25%] w-1.5 bg-aether-accent rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)] z-20" 
        />
      )}
    </button>
  );
}

function HeaderStat({ label, value }: { label: string, value: string | number }) {
    return (
        <div className="flex flex-col items-end">
             <span className="text-[10px] font-mono text-aether-muted uppercase leading-none mb-1 opacity-70 tracking-tighter">{label}</span>
             <span className="text-sm font-black tracking-tight font-mono">{value}</span>
        </div>
    )
}
