import React, { useState, useEffect, useRef } from "react";
import { 
  Trophy, 
  Timer, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  User, 
  Settings, 
  Brain,
  History,
  AlertCircle,
  BarChart3,
  RefreshCw,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useStore } from "../lib/store";
import { generateQuiz } from "../lib/intelligenceService";
import { cn } from "../lib/utils";

type QuizStep = "config" | "generating" | "testing" | "results";

export default function QuizSystem() {
  const { currentQuiz, setCurrentQuiz, leaderboard, addLeaderboardEntry, isProcessing, documents, addLog } = useStore();
  
  const [step, setStep] = useState<QuizStep>("config");
  const [username, setUsername] = useState("");
  const [config, setConfig] = useState({
    count: 5,
    difficulty: "easy" as "easy" | "medium" | "hard",
  });
  
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Start Quiz Generation
  const handleStartGeneration = async () => {
    if (!username.trim()) {
      addLog("WARNING: Identity required for neural assessment.");
      return;
    }
    
    setStep("generating");
    try {
      await generateQuiz({ count: config.count, difficulty: config.difficulty });
      setStep("testing");
      setActiveQuestion(0);
      setUserAnswers(new Array(config.count).fill(-1));
    } catch (err) {
      setStep("config");
    }
  };

  // Timer Logic
  useEffect(() => {
    if (step === "testing" && currentQuiz && timeLeft > 0 && !isQuizComplete) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
             handleFinishQuiz();
             return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [step, isQuizComplete]);

  useEffect(() => {
    if (step === "testing" && currentQuiz) {
      setTimeLeft(currentQuiz.timeLimit);
      setIsQuizComplete(false);
    }
  }, [step, currentQuiz]);

  const handleAnswerSelect = (optionIndex: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[activeQuestion] = optionIndex;
    setUserAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (activeQuestion < (currentQuiz?.questions.length || 0) - 1) {
      setActiveQuestion(prev => prev + 1);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = () => {
    setIsQuizComplete(true);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Calculate Score
    const score = userAnswers.reduce((acc, ans, idx) => {
      return ans === currentQuiz?.questions[idx].correctAnswer ? acc + 1 : acc;
    }, 0);
    
    // Add to Leaderboard
    addLeaderboardEntry({
      username,
      score,
      totalQuestions: currentQuiz?.questions.length || 0,
      difficulty: config.difficulty,
      timestamp: new Date().toISOString()
    });
    
    setStep("results");
  };

  const resetQuiz = () => {
    setStep("config");
    setCurrentQuiz(null);
  };

  return (
    <div className="h-full flex flex-col gap-6 overflow-hidden">
      <AnimatePresence mode="wait">
        {step === "config" && (
          <motion.div 
            key="config"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full"
          >
            <div className="w-20 h-20 bg-aether-accent/10 rounded-3xl flex items-center justify-center mb-8 border border-aether-accent/20">
                <Brain className="w-10 h-10 text-aether-accent" />
            </div>
            <h2 className="text-3xl font-black tracking-tighter uppercase mb-2">Neural Assessment Setup</h2>
            <p className="text-zinc-500 text-sm mb-12 text-center">Configure parameters for automatic strategic assessment generation from your ingested data lake.</p>
            
            <div className="w-full space-y-6">
               <div className="space-y-2">
                  <label className="tech-label text-[10px]">User Identity</label>
                  <div className="relative">
                     <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                     <input 
                        type="text" 
                        placeholder="Enter Operator Name..."
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4 pl-12 pr-4 font-mono text-sm focus:border-aether-accent/50 focus:ring-0 transition-all outline-none"
                     />
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="tech-label text-[10px]">Assessment Count</label>
                    <select 
                      value={config.count}
                      onChange={(e) => setConfig(prev => ({ ...prev, count: parseInt(e.target.value) }))}
                      className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4 px-4 font-mono text-sm outline-none"
                    >
                      <option value={5}>5 Questions</option>
                      <option value={10}>10 Questions</option>
                      <option value={15}>15 Questions</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="tech-label text-[10px]">Neural Complexity</label>
                    <select 
                      value={config.difficulty}
                      onChange={(e) => setConfig(prev => ({ ...prev, difficulty: e.target.value as any }))}
                      className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-4 px-4 font-mono text-sm outline-none"
                    >
                      <option value="easy">Easy (Surface Analysis)</option>
                      <option value="medium">Medium (Core Intel)</option>
                      <option value="hard">Hard (Deep Synthesis)</option>
                    </select>
                  </div>
               </div>

               <button 
                onClick={handleStartGeneration}
                disabled={documents.length === 0 || isProcessing || !username.trim()}
                className="w-full py-5 bg-aether-accent text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/10 disabled:opacity-50 flex items-center justify-center gap-3"
               >
                 {isProcessing ? "Ingesting Strategic Vectors..." : (
                   <>
                    Initialize Neural Quiz <ChevronRight className="w-4 h-4" />
                   </>
                 )}
               </button>
               
               {documents.length === 0 && (
                 <p className="text-[10px] text-amber-500 font-mono text-center mt-4 uppercase">
                   <AlertCircle className="w-3 h-3 inline-block mr-1 mb-0.5" /> No Intelligence Sources Detected
                 </p>
               )}
            </div>
          </motion.div>
        )}

        {step === "generating" && (
           <motion.div 
            key="generating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col items-center justify-center"
           >
              <div className="w-32 h-32 relative mb-8">
                 <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-t-2 border-r-2 border-aether-accent"
                 />
                 <div className="absolute inset-4 rounded-full border border-white/10 flex items-center justify-center">
                    <Brain className="w-8 h-8 text-aether-accent animate-pulse" />
                 </div>
              </div>
              <h2 className="text-sm font-mono text-aether-accent tracking-[0.4em] uppercase mb-2">Neural Extraction Protocol</h2>
              <p className="text-zinc-500 text-xs italic">Scanning local data lake for strategic anomalies...</p>
           </motion.div>
        )}

        {step === "testing" && currentQuiz && (
          <motion.div 
            key="testing"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col h-full bg-zinc-950/40 p-8 rounded-3xl border border-white/5 relative"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-12">
               <div>
                  <div className="flex items-center gap-2 mb-2">
                     <span className="tech-label text-aether-accent">{currentQuiz.difficulty} Intel Access</span>
                     <span className="text-xs text-zinc-500">•</span>
                     <span className="tech-label">Question {activeQuestion + 1} of {currentQuiz.questions.length}</span>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight truncate max-w-xl">{currentQuiz.title}</h2>
               </div>
               
               <div className={cn(
                 "px-6 py-3 rounded-2xl border flex items-center gap-3 transition-colors",
                 timeLeft < 30 ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-zinc-900 border-white/5 text-aether-accent"
               )}>
                  <Timer className={cn("w-5 h-5", timeLeft < 10 && "animate-pulse")} />
                  <span className="font-mono text-xl font-black">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
               </div>
            </div>

            {/* Question */}
            <div className="flex-1 flex flex-col">
              <div className="mb-12">
                 <h3 className="text-xl leading-relaxed text-zinc-200">
                   {currentQuiz.questions[activeQuestion].question}
                 </h3>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                 {currentQuiz.questions[activeQuestion].options.map((option, idx) => (
                   <button 
                    key={idx}
                    onClick={() => handleAnswerSelect(idx)}
                    className={cn(
                      "p-6 rounded-2xl border text-left transition-all relative overflow-hidden group flex items-center gap-4",
                      userAnswers[activeQuestion] === idx 
                        ? "bg-aether-accent/10 border-aether-accent text-aether-accent shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)]" 
                        : "bg-zinc-900/50 border-white/5 text-zinc-400 hover:border-white/10 hover:bg-zinc-900"
                    )}
                   >
                     <div className={cn(
                       "w-8 h-8 rounded-lg border flex items-center justify-center font-bold text-[10px] shrink-0",
                       userAnswers[activeQuestion] === idx 
                        ? "bg-aether-accent text-white border-transparent" 
                        : "bg-black border-white/10"
                     )}>
                        {String.fromCharCode(65 + idx)}
                     </div>
                     <span className="text-sm">{option}</span>
                     
                     {userAnswers[activeQuestion] === idx && (
                       <motion.div 
                        layoutId="active-option-indicator"
                        className="absolute left-0 top-0 h-full w-1 bg-aether-accent"
                       />
                     )}
                   </button>
                 ))}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-12 flex justify-between items-center">
               <div className="flex gap-1.5">
                  {currentQuiz.questions.map((_, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "h-1.5 w-6 rounded-full transition-all",
                        i === activeQuestion ? "bg-aether-accent w-12" : i < activeQuestion ? "bg-emerald-500/50" : "bg-white/5"
                      )} 
                    />
                  ))}
               </div>
               
               <button 
                onClick={handleNextQuestion}
                disabled={userAnswers[activeQuestion] === -1}
                className="bg-white text-zinc-950 px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-zinc-200 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
               >
                 <span>{activeQuestion === currentQuiz.questions.length - 1 ? "Submit Intel" : "Proceed"}</span>
                 <ChevronRight className="w-4 h-4" />
               </button>
            </div>
          </motion.div>
        )}

        {step === "results" && (
           <motion.div 
            key="results"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col h-full gap-8 overflow-y-auto no-scrollbar pb-12"
           >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 {/* Score Card */}
                 <div className="lg:col-span-1 bento-card border-emerald-500/20 bg-zinc-950/40 p-8 flex flex-col items-center text-center justify-center min-h-[400px]">
                    <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 border border-emerald-500/20 relative">
                       <Trophy className="w-10 h-10 text-emerald-500" />
                       <motion.div 
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 bg-emerald-500 rounded-full"
                       />
                    </div>
                    <span className="tech-label text-emerald-500 mb-2">Neural Coherence Score</span>
                    <h2 className="text-7xl font-black text-white mb-2">
                       {Math.round((userAnswers.reduce((acc, ans, idx) => ans === currentQuiz?.questions[idx].correctAnswer ? acc + 1 : acc, 0) / (currentQuiz?.questions.length || 1)) * 100)}%
                    </h2>
                    <p className="text-zinc-500 text-xs font-mono uppercase tracking-widest">
                       {userAnswers.reduce((acc, ans, idx) => ans === currentQuiz?.questions[idx].correctAnswer ? acc + 1 : acc, 0)} / {currentQuiz?.questions.length} Correct Inferences
                    </p>
                    
                    <button 
                      onClick={resetQuiz}
                      className="mt-12 group flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-all"
                    >
                      <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" /> Re-Initialize Protocol
                    </button>
                 </div>

                 {/* Leaderboard Card */}
                 <div className="lg:col-span-2 bento-card bg-zinc-950/40 p-0 flex flex-col h-full overflow-hidden">
                    <div className="p-6 border-b border-white/5 flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <BarChart3 className="w-4 h-4 text-aether-accent" />
                          <h3 className="text-xs font-black uppercase tracking-widest">Global Strategic Leaderboard</h3>
                       </div>
                       <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono opacity-50 px-2 py-0.5 bg-white/5 rounded">Live Sync</span>
                       </div>
                    </div>
                    <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-3">
                       {leaderboard.length > 0 ? leaderboard.map((entry, idx) => (
                         <div 
                          key={idx} 
                          className={cn(
                            "p-4 rounded-xl border flex items-center justify-between group transition-all",
                            entry.username === username ? "bg-aether-accent/10 border-aether-accent/30" : "bg-black/40 border-white/5 hover:border-white/10"
                          )}
                         >
                            <div className="flex items-center gap-4">
                               <div className={cn(
                                 "w-10 h-10 rounded-lg flex items-center justify-center font-black text-sm",
                                 idx === 0 ? "bg-yellow-500/20 text-yellow-500 border border-yellow-500/30" : 
                                 idx === 1 ? "bg-zinc-400/20 text-zinc-300 border border-zinc-400/30" :
                                 idx === 2 ? "bg-orange-500/20 text-orange-400 border border-orange-500/30" : "bg-white/5 text-zinc-500"
                               )}>
                                  #{idx + 1}
                               </div>
                               <div>
                                  <div className="flex items-center gap-2">
                                     <span className="text-sm font-bold">{entry.username}</span>
                                     {idx === 0 && <span className="text-[8px] bg-yellow-500/20 text-yellow-500 px-1.5 py-0.5 rounded-full uppercase font-black">Strategic Lead</span>}
                                  </div>
                                  <span className="text-[10px] text-zinc-500 font-mono uppercase">{entry.difficulty} • {new Date(entry.timestamp).toLocaleDateString()}</span>
                               </div>
                            </div>
                            <div className="text-right">
                               <span className="text-xl font-black text-white">{Math.round((entry.score / entry.totalQuestions) * 100)}%</span>
                               <span className="block text-[8px] opacity-40 font-mono">{entry.score}/{entry.totalQuestions} INF</span>
                            </div>
                         </div>
                       )) : (
                         <div className="h-full flex flex-col items-center justify-center opacity-20 py-24">
                            <History className="w-12 h-12 mb-4" />
                            <p>No assessment history recorded in global memory.</p>
                         </div>
                       )}
                    </div>
                 </div>
              </div>

              {/* Review Analysis */}
              <div className="bento-card border-none bg-zinc-950/40 p-8">
                 <h3 className="tech-label text-aether-accent mb-8">Post-Neural Synthesis Analysis</h3>
                 <div className="space-y-6">
                    {currentQuiz?.questions.map((q, idx) => (
                      <div key={idx} className="p-6 rounded-2xl bg-black/40 border border-white/5 flex gap-6">
                         <div className="pt-1">
                            {userAnswers[idx] === q.correctAnswer ? (
                              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                            ) : (
                              <XCircle className="w-6 h-6 text-red-500" />
                            )}
                         </div>
                         <div className="flex-1">
                            <h4 className="text-sm font-bold text-zinc-300 mb-3">{q.question}</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                               {q.options.map((opt, oIdx) => (
                                 <div 
                                  key={oIdx} 
                                  className={cn(
                                    "px-4 py-2 rounded-lg text-[10px] border",
                                    oIdx === q.correctAnswer ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" :
                                    oIdx === userAnswers[idx] ? "bg-red-500/10 border-red-500/30 text-red-500" :
                                    "bg-white/5 border-transparent text-zinc-500"
                                  )}
                                 >
                                    {String.fromCharCode(65 + oIdx)}. {opt}
                                 </div>
                               ))}
                            </div>
                            <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/5">
                               <p className="text-[11px] text-zinc-400 italic leading-relaxed">
                                  <span className="text-aether-accent font-mono font-black not-italic mr-2">LOG:</span>
                                  {q.explanation}
                                </p>
                            </div>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
