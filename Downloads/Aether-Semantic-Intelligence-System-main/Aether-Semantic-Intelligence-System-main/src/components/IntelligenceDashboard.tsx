import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Network, 
  BrainCircuit, 
  Target, 
  AlertCircle, 
  TrendingUp,
  ArrowRight
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useStore } from "../lib/store";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from "recharts";

interface Insight {
  type: "trend" | "risk" | "action" | "extraction";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
}

interface IntelligenceDashboardProps {
  insights: Insight[];
}

export default function IntelligenceDashboard({ insights }: IntelligenceDashboardProps) {
  const { documents, graph } = useStore();
  
  const chartData = React.useMemo(() => [
    { name: "Strategic", val: insights?.length > 0 ? 80 + Math.random() * 20 : 0 },
    { name: "Operational", val: documents?.length > 0 ? 40 + Math.random() * 40 : 0 },
    { name: "Data Density", val: documents?.length > 0 ? Math.min(100, documents.length * 20) : 0 },
    { name: "Coherence", val: graph?.nodes?.length > 0 ? Math.min(100, 70 + ((graph?.links?.length || 0) / 2)) : 0 },
  ], [insights, documents, graph]);

  const totalTokens = (documents || []).reduce((acc, d) => acc + (d.content?.length || 0), 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full overflow-y-auto pr-2 custom-scrollbar pb-12">
      {/* Hero Insight */}
      <div className="md:col-span-2 bento-card flex flex-col justify-between group">
        <div>
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className="tech-label">Synthesis Engine</span>
              <h2 className="text-2xl font-bold mt-1 tracking-tight">Active Intelligence Overview</h2>
            </div>
            <div className="p-2 bg-blue-500/10 rounded-lg text-aether-accent">
              <BrainCircuit className="w-5 h-5" />
            </div>
          </div>
          
          <div className="h-[200px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis 
                  dataKey="name" 
                  stroke="#71717a" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(59,130,246,0.05)' }} 
                  contentStyle={{ backgroundColor: '#121216', border: '1px solid #27272a', borderRadius: '8px' }}
                />
                <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 3 ? '#3b82f6' : '#27272a'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm text-aether-muted max-w-[70%]">
            Our neural synthesis model has indexed your multimodal data pool with a coherence score of {chartData[3].val.toFixed(0)}%.
          </p>
          <button className="flex items-center gap-2 text-xs font-medium text-aether-accent hover:underline">
            View Analytics <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Real-time Status */}
      <div className="bento-card bg-emerald-500/5 border-emerald-500/20">
        <span className="tech-label text-emerald-500">System Status</span>
        <div className="mt-4 flex items-end gap-3">
          <span className="text-4xl font-bold tracking-tighter">99.8%</span>
          <span className="text-xs text-emerald-500/80 mb-2 font-mono">Uptime</span>
        </div>
        <div className="mt-8 space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="text-zinc-400">Memory Pressure</span>
            <span className="font-mono">{(totalTokens / 1024 / 1024).toFixed(2)} MB / 256 MB</span>
          </div>
          <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-[15%]" />
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-zinc-400">Tokens Processed</span>
            <span className="font-mono">{Math.floor(totalTokens / 4).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Dynamic Insights */}
      <div className="md:col-span-3 space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-zinc-400">Derived Strategic Insights</h3>
          <span className="text-[10px] font-mono text-aether-muted italic">Updated 2m ago</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {(insights || []).map((insight, idx) => (
              <motion.div
                key={insight.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bento-card p-5 group flex flex-col justify-between"
              >
                <div>
                  <div className={cn(
                    "p-2 w-fit rounded-lg mb-4",
                    insight.type === 'trend' && "bg-blue-500/10 text-blue-500",
                    insight.type === 'risk' && "bg-red-500/10 text-red-500",
                    insight.type === 'action' && "bg-amber-500/10 text-amber-500",
                    insight.type === 'extraction' && "bg-emerald-500/10 text-emerald-500",
                  )}>
                    {insight.type === 'trend' && <TrendingUp className="w-4 h-4" />}
                    {insight.type === 'risk' && <AlertCircle className="w-4 h-4" />}
                    {insight.type === 'action' && <Target className="w-4 h-4" />}
                    {insight.type === 'extraction' && <Network className="w-4 h-4" />}
                  </div>
                  <h4 className="font-bold text-sm leading-tight group-hover:text-aether-accent transition-colors">
                    {insight.title}
                  </h4>
                  <p className="text-xs text-aether-muted mt-2 line-clamp-3 leading-relaxed">
                    {insight.description}
                  </p>
                </div>
                
                <div className="mt-6 flex items-center justify-between border-t border-aether-border pt-4">
                  <span className={cn(
                    "tech-label",
                    insight.impact === 'high' && "text-red-400",
                    insight.impact === 'medium' && "text-amber-400",
                  )}>
                    {insight.impact} impact
                  </span>
                  <span className="text-[10px] font-mono text-zinc-600">ID: INS-{idx + 100}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
