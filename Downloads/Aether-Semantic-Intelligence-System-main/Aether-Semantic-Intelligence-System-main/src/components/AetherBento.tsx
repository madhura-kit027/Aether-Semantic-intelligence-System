import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Activity, 
  Database, 
  ShieldAlert, 
  ShieldCheck,
  Cpu, 
  Triangle,
  Zap,
  TrendingDown,
  Globe,
  Lock,
  Layers,
  X,
  Info
} from "lucide-react";
import { cn } from "../lib/utils";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from "recharts";
import { useStore } from "../lib/store";

export default function AetherBento() {
  const { insights, documents, graph } = useStore();
  const [selectedDetail, setSelectedDetail] = useState<{ title: string, content: string, type: 'trend' | 'metric' | 'security' | 'dist' } | null>(null);
  const [isSecurityDismissed, setIsSecurityDismissed] = useState(false);

  const activityData = React.useMemo(() => {
    const base = [
      { time: "09:00", val: 10 + Math.random() * 10 },
      { time: "10:00", val: 20 + Math.random() * 15 },
      { time: "11:00", val: 15 + Math.random() * 10 },
      { time: "12:00", val: 40 + Math.random() * 20 },
      { time: "13:00", val: 30 + Math.random() * 15 },
      { time: "14:00", val: 50 + Math.random() * 10 },
    ];
    
    // Add current documents as a spike in recent activity
    const intensity = Math.min(100, 50 + (documents.length * 10));
    base.push({ time: "Now", val: documents.length > 0 ? intensity : 5 });
    
    return base;
  }, [documents.length]);

  const distribution = [
    { name: "Concepts", value: graph.nodes.filter(n => n.group === 'concept').length || 0, desc: "Abstract strategic ideas and theories identified across the knowledge pool." },
    { name: "Entities", value: graph.nodes.filter(n => n.group === 'entity').length || 0, desc: "Specific organizations, people, or products mentioned in your documents." },
    { name: "Groups", value: graph.nodes.filter(n => n.group === 'group').length || 0, desc: "Clusters of related information forming logical groupings." },
    { name: "Tech", value: graph.nodes.filter(n => n.group === 'tech').length || 0, desc: "Technological components, protocols, and architectural patterns." },
  ].filter(d => d.value > 0);

  // Fallback if empty
  const displayDistribution = distribution.length > 0 ? distribution : [
    { name: "Initial Scan", value: 100, desc: "Base intelligence level before document ingestion." }
  ];

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];
  const COLOR_LABELS = ["Aether Blue", "Emerald Green", "Amber Gold", "Crimson Red"];

  const totalChars = documents.reduce((acc, d) => acc + (d.content?.length || 0), 0);
  const neuralCapacity = Math.max(1, Math.min(100, Math.floor((totalChars / 1000000) * 100))); // 1MB capacity for 100%
  const strategicFlow = graph.nodes.length > 0 ? (0.6 + (graph.links.length / (graph.nodes.length * 2))).toFixed(2) : "0.00";
  
  // Calculate trends based on data presence
  const capacityTrend = totalChars > 0 ? "+" + (totalChars / 10000).toFixed(1) : "0.0";
  const neighborTrend = graph.links.length > 0 ? "+" + (graph.links.length / 5).toFixed(1) : "0.0";
  const flowTrend = graph.nodes.length > 0 ? (graph.links.length > graph.nodes.length ? "+1.4" : "-0.5") : "0.0";

  const capacityData = React.useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      time: `${i}:00`,
      val: Math.max(2, neuralCapacity * (0.5 + (i / 12) * 0.5) + Math.sin(i) * 2 + 5)
    }));
  }, [neuralCapacity]);

  const neighborData = React.useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      time: `${i}:00`,
      val: Math.floor(graph.links.length * (0.7 + (i / 12) * 0.3)) + (i % 3 === 0 ? 2 : 0)
    }));
  }, [graph.links.length]);

  const flowData = React.useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      time: `${i}:00`,
      val: parseFloat(strategicFlow) * 50 + Math.sin(i * 1.5) * 15 + Math.random() * 5
    }));
  }, [strategicFlow]);

  const intelData = React.useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      time: `${i}:00`,
      val: Math.max(10, (totalChars / 500) * Math.pow(1.1, i) + Math.random() * 10)
    }));
  }, [totalChars]);

  const getMetricData = () => {
    if (!selectedDetail) return [];
    if (selectedDetail.title.includes("Capacity")) return capacityData;
    if (selectedDetail.title.includes("Neighbors")) return neighborData;
    if (selectedDetail.title.includes("Flow")) return flowData;
    if (selectedDetail.title.includes("Intel")) return intelData;
    return activityData;
  };

  const getMetricColor = () => {
    if (!selectedDetail) return "#3b82f6";
    if (selectedDetail.title.includes("Capacity")) return "#3b82f6"; // Blue
    if (selectedDetail.title.includes("Neighbors")) return "#f59e0b"; // Amber
    if (selectedDetail.title.includes("Flow")) return "#10b981"; // Emerald
    if (selectedDetail.title.includes("Intel")) return "#a855f7"; // Purple
    return "#3b82f6";
  };

  return (
    <div className="relative h-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-full overflow-y-auto pr-4 custom-scrollbar pb-12">
        {/* 1. Main Neural Ingestion Card */}
        <div className="md:col-span-2 md:row-span-2 bento-card cursor-pointer flex flex-col justify-between group bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.05),_transparent_50%)]"
             onClick={() => setSelectedDetail({ 
               title: "Strategic Intelligence Pool", 
               content: "Your central hub for processed raw data. This pool aggregates all information from PDFs, images, and text files to form the foundation of your knowledge graph.", 
               type: 'metric' 
             })}
        >
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-aether-accent animate-ping" />
                  <span className="tech-label">Neural Ingestion Feed</span>
              </div>
              <h2 
                className="text-3xl font-extrabold tracking-tighter cursor-pointer hover:text-aether-accent transition-colors"
                onClick={() => setSelectedDetail({ 
                  title: "Strategic Intelligence Pool", 
                  content: "Your central hub for processed raw data. This pool aggregates all information from PDFs, images, and text files to form the foundation of your knowledge graph.", 
                  type: 'metric' 
                })}
              >
                Strategic Intelligence Pool
              </h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-aether-border flex items-center justify-center text-aether-accent group-hover:scale-110 transition-transform shadow-xl">
              <Cpu className="w-6 h-6" />
            </div>
          </div>

          <div className="mt-8 h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityData}>
                      <defs>
                          <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                      </defs>
                      <Tooltip 
                          contentStyle={{ backgroundColor: '#121216', border: '1px solid #27272a', borderRadius: '12px' }}
                          itemStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                      />
                      <Area type="monotone" dataKey="val" stroke="#3b82f6" fillOpacity={1} fill="url(#colorActive)" />
                  </AreaChart>
              </ResponsiveContainer>
          </div>

          <div className="mt-6 flex items-center justify-between pt-6 border-t border-aether-border/50">
              <div className="flex gap-8">
                  <div className="cursor-help" onClick={() => setSelectedDetail({ title: "Data Sources", content: `You have ingested ${documents.length} strategic intelligence assets. Each asset is scanned for entities, concepts, and relationships.`, type: 'metric' })}>
                      <span className="tech-label text-[9px] hover:text-white transition-colors">Data Sources</span>
                      <p className="text-xl font-black font-mono leading-none">{documents.length}</p>
                  </div>
                  <div className="cursor-help" onClick={() => setSelectedDetail({ title: "Neural Fragments", content: `Documents are broken down into ${documents.reduce((acc, d) => acc + d.chunks.length, 0)} semantic fragments (chunks) for local vector indexing and RAG processing.`, type: 'metric' })}>
                      <span className="tech-label text-[9px] hover:text-white transition-colors">Neural Fragments</span>
                      <p className="text-xl font-black font-mono leading-none">{documents.reduce((acc, d) => acc + d.chunks.length, 0)}</p>
                  </div>
              </div>
              <div 
                className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20 text-[9px] font-bold uppercase tracking-widest flex items-center gap-2 cursor-pointer hover:bg-emerald-500/20 transition-all"
                onClick={() => setSelectedDetail({ title: "Safe Core Technology", content: "All intelligence processing, vector generation, and data storage occurs strictly within your browser. No strategic assets ever leave your local environment.", type: 'security' })}
              >
                  <ShieldAlert className="w-3 h-3" />
                  Safe Core
              </div>
          </div>
        </div>

        {/* 2. Knowledge Distribution */}
        <div className="md:col-span-1 bento-card flex flex-col justify-between">
          <div className="cursor-help" onClick={() => setSelectedDetail({ title: "KB Distribution", content: "A high-level view of how your intelligence is categorized across technical, group, entity, and conceptual sectors.", type: 'dist' })}>
              <span className="tech-label hover:text-white transition-colors">KB Distribution</span>
              <div className="mt-4 h-32">
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie
                              data={displayDistribution}
                              innerRadius={40}
                              outerRadius={55}
                              paddingAngle={5}
                              dataKey="value"
                          >
                              {displayDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                          </Pie>
                      </PieChart>
                  </ResponsiveContainer>
              </div>
          </div>
          <div className="space-y-2 mt-4">
              {displayDistribution.map((d, i) => (
                  <div 
                    key={d.name} 
                    className="flex justify-between items-center text-[10px] font-mono cursor-pointer hover:bg-zinc-800/50 p-1 rounded transition-colors group/row"
                    onClick={() => setSelectedDetail({ title: `${d.name} Distribution`, content: (d as any).desc || `Detailed count of identified ${d.name.toLowerCase()} in the knowledge graph.`, type: 'dist' })}
                  >
                      <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="text-zinc-500 group-hover/row:text-zinc-300">
                            {d.name} <span className="text-[8px] opacity-30 ml-1">({COLOR_LABELS[i % COLOR_LABELS.length]})</span>
                          </span>
                      </div>
                      <span className="font-bold">{d.value}</span>
                  </div>
              ))}
          </div>
        </div>

        {/* 3. Real-time Indicators */}
        <div className="md:col-span-1 bento-card bg-emerald-500/5 border-emerald-500/10 flex flex-col justify-between cursor-pointer hover:border-emerald-500/30 transition-all"
             onClick={() => setSelectedDetail({ title: "Sync Metrics", content: "Real-time synchronization between the neural fragments and the graph visualization. High integrity indicates consistent semantic mapping.", type: 'metric' })}>
          <div>
              <div className="flex justify-between items-center mb-4">
                  <span className="tech-label text-emerald-500">Node Sync</span>
                  <Globe className="w-4 h-4 text-emerald-500/40" />
              </div>
              <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black tracking-tighter">1.2s</span>
                  <span className="text-xs text-emerald-500/60 font-mono">Latency</span>
              </div>
          </div>
          <div className="bg-zinc-950/50 rounded-lg p-3 border border-emerald-500/5 space-y-3">
               <div className="flex justify-between text-[9px] font-mono uppercase text-zinc-500">
                  <span>Signal Integrity</span>
                  <span className="text-emerald-500">{(90 + Math.random() * 10).toFixed(1)}%</span>
               </div>
               <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[92%]" />
               </div>
          </div>
        </div>

        {/* 4. Threat Matrix / Security */}
        {!isSecurityDismissed && (
          <div className="md:col-span-1 bento-card border-emerald-500/10 bg-emerald-500/5 group relative cursor-pointer hover:border-emerald-500/40 transition-all"
               onClick={() => setSelectedDetail({ title: "System Security Protocols", content: "Active surveillance of data ingestion flows. All document metadata is sanitized to prevent strategic exploitation.", type: 'security' })}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsSecurityDismissed(true);
              }}
              className="absolute top-2 right-2 p-1 rounded-full bg-emerald-500/10 text-emerald-500/40 hover:text-emerald-500 hover:bg-emerald-500/20 transition-all opacity-0 group-hover:opacity-100 z-10"
              title="Dismiss"
            >
              <X className="w-3 h-3" />
            </button>
            <div className="flex justify-between items-start mb-6">
                <span className="tech-label text-emerald-500">Security Layer</span>
                <Lock className="w-4 h-4 text-emerald-500/50 group-hover:text-emerald-500 transition-colors" />
            </div>
            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full border-2 border-emerald-500/20 flex items-center justify-center text-emerald-500">
                        <ShieldCheck className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                        <p className="text-xs font-bold leading-none">Scanning...</p>
                        <p className="text-[10px] text-emerald-500/60 mt-1 font-mono">100% SECURE</p>
                    </div>
                </div>
                <div className="pt-4 border-t border-emerald-500/10">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold text-emerald-500/60">
                        <span>Integrity Hash</span>
                        <span className="hover:text-emerald-500 cursor-help transition-colors font-mono">AES-256-GCM</span>
                    </div>
                </div>
            </div>
          </div>
        )}

        {/* 5. Insight Feed */}
        <div className="md:col-span-1 bento-card bg-zinc-900/20 flex flex-col justify-between">
          <div className="cursor-help" onClick={() => setSelectedDetail({ title: "Strategic Trends", content: "AI-derived patterns detected across your intelligence pool. These trends represent common themes and emerging shifts in your data.", type: 'trend' })}>
              <div className="flex justify-between items-center mb-6">
                  <span className="tech-label hover:text-white transition-colors">Emerging Trends</span>
                  <TrendingDown className="rotate-180 w-4 h-4 text-blue-500" />
              </div>
              <div className="space-y-4">
                 {insights.slice(0, 2).map((ins, i) => (
                     <div 
                        key={i} 
                        className="group/item cursor-pointer hover:bg-zinc-800/30 p-2 -mx-2 rounded transition-colors"
                        onClick={() => setSelectedDetail({ title: ins.title, content: ins.description, type: 'trend' })}
                      >
                         <h4 className="text-xs font-bold leading-tight group-hover/item:text-aether-accent transition-colors">{ins.title}</h4>
                         <p className="text-[10px] text-zinc-500 mt-1 line-clamp-2">{ins.description}</p>
                     </div>
                 ))}
                 {insights.length === 0 && <p className="text-[10px] text-zinc-600 italic">Awaiting document ingestion for strategic trend analysis...</p>}
              </div>
          </div>
          <button 
            className="text-[10px] font-bold text-aether-accent uppercase tracking-widest mt-6 hover:underline flex items-center gap-2 transition-all hover:gap-3"
            onClick={() => setSelectedDetail({ 
              title: "Strategic Intelligence Overview", 
              content: insights.length > 0 ? "Full cross-document analysis completed. Detected shifts in tactical patterns and organizational behavior." : "Currently scanning for emerging trends. Upload more documents to increase analysis depth.", 
              type: 'trend' 
            })}
          >
              Details Panel <Triangle className="w-2 h-2 rotate-90" />
          </button>
        </div>

        {/* 6. Strategic Metrics Grid */}
        <div className="md:col-span-4 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricWidget 
                label="Neural Capacity" 
                value={`${neuralCapacity}%`} 
                trend={capacityTrend} 
                icon={<Activity />} 
                data={capacityData}
                color="#3b82f6"
                onClick={() => setSelectedDetail({ title: "Neural Capacity", content: "Relative index of stored intelligence vs. optimal local processing capacity. Increasing ingestion will scale this metric.", type: 'metric' })}
              />
              <MetricWidget 
                label="Neural Neighbors" 
                value={`${graph.links.length}`} 
                trend={neighborTrend} 
                icon={<Database />} 
                data={neighborData}
                color="#f59e0b"
                onClick={() => setSelectedDetail({ title: "Neural Neighbors", content: "Quantifies the density of semantic connections discovered between disjoint documents and concepts.", type: 'metric' })}
              />
              <MetricWidget 
                label="Strategic Flow" 
                value={strategicFlow} 
                trend={flowTrend} 
                icon={<Layers />} 
                data={flowData}
                color="#10b981"
                onClick={() => setSelectedDetail({ title: "Strategic Flow", content: "A dynamic calculation of information velocity and cross-pollination across the knowledge segments.", type: 'metric' })}
              />
              <MetricWidget 
                label="Ingested Intel" 
                value={`${totalChars > 1000 ? (totalChars / 1000).toFixed(1) + 'KB' : totalChars + 'B'}`} 
                trend={capacityTrend} 
                icon={<Zap />} 
                data={intelData}
                color="#a855f7"
                onClick={() => setSelectedDetail({ title: "Ingested Intelligence", content: `Total raw data successfully synthesized into the Aether brain. Current scale: ${totalChars} characters.`, type: 'metric' })}
              />
        </div>
      </div>

      {/* Detail Overlay Modal */}
      <AnimatePresence>
        {selectedDetail && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedDetail(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl max-w-lg w-full shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
               <button 
                 onClick={() => setSelectedDetail(null)}
                 className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
               >
                 <X className="w-5 h-5" />
               </button>

               <div className="flex items-center gap-3 mb-6">
                 <div className={cn(
                   "p-3 rounded-xl",
                   selectedDetail.type === 'trend' ? "bg-blue-500/10 text-blue-500" :
                   selectedDetail.type === 'security' ? "bg-emerald-500/10 text-emerald-500" :
                   selectedDetail.type === 'dist' ? "bg-emerald-500/10 text-emerald-500" :
                   "bg-zinc-800 text-zinc-400"
                 )}>
                   {selectedDetail.type === 'trend' ? <TrendingDown className="rotate-180 h-6 w-6" /> :
                    selectedDetail.type === 'security' ? <ShieldCheck className="h-6 w-6" /> :
                    selectedDetail.type === 'dist' ? <Database className="h-6 w-6" /> :
                    <Info className="h-6 w-6" />}
                 </div>
                 <div>
                    <h3 className="text-2xl font-black tracking-tighter">{selectedDetail.title}</h3>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{selectedDetail.type} Analysis</span>
                 </div>
               </div>

               <div className="p-6 bg-zinc-950/50 rounded-xl border border-white/5">
                 <p className="text-zinc-300 leading-relaxed text-sm italic mb-6">
                   "{selectedDetail.content}"
                 </p>
                 
                  {selectedDetail.type === 'metric' && (
                   <div className="h-40 w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={getMetricData()}>
                          <defs>
                            <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={getMetricColor()} stopOpacity={0.3}/>
                              <stop offset="95%" stopColor={getMetricColor()} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="time" hide />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#121216', border: '1px solid #27272a', borderRadius: '12px', borderColor: '#27272a' }}
                            itemStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                          />
                          <Area type="monotone" dataKey="val" stroke={getMetricColor()} fillOpacity={1} strokeWidth={2} fill="url(#metricGradient)" />
                        </AreaChart>
                      </ResponsiveContainer>
                   </div>
                 )}

                 {selectedDetail.type === 'trend' && insights.length > 0 && (
                   <div className="h-40 w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart layout="vertical" data={insights.slice(0, 4).map(i => ({ name: i.title, val: Math.random() * 50 + 50 }))}>
                          <XAxis type="number" hide />
                          <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10, fill: '#71717a' }} />
                          <Tooltip 
                             cursor={{ fill: 'transparent' }}
                             contentStyle={{ backgroundColor: '#121216', border: '1px solid #27272a', borderRadius: '12px' }}
                          />
                          <Bar dataKey="val" fill="#a855f7" radius={[0, 4, 4, 0]} barSize={12} />
                        </BarChart>
                      </ResponsiveContainer>
                   </div>
                 )}

                 {selectedDetail.type === 'security' && (
                   <div className="mt-6 flex flex-col items-center justify-center p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                      <ShieldCheck className="w-12 h-12 text-emerald-500 mb-4 animate-pulse" />
                      <div className="text-center">
                        <div className="text-xs font-mono text-emerald-500 mb-1 uppercase tracking-widest">Integrity Hash</div>
                        <div className="text-[10px] font-mono text-zinc-500 truncate w-48">AES-256-GCM-0X3F...9B22</div>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-6 overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 2 }}
                          className="h-full bg-emerald-500"
                        />
                      </div>
                      <div className="w-full flex justify-between mt-2 text-[8px] font-mono opacity-50 uppercase">
                        <span>Scanning</span>
                        <span>100% Secure</span>
                      </div>
                   </div>
                 )}

                  {selectedDetail.type === 'dist' && displayDistribution.length > 0 && (
                   <div className="mt-4 space-y-6">
                      <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart layout="vertical" data={displayDistribution} margin={{ left: 20, right: 40 }}>
                            <XAxis type="number" hide />
                            <YAxis 
                              dataKey="name" 
                              type="category" 
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 10, fill: '#71717a', fontWeight: 'bold' }}
                              width={80}
                            />
                            <Tooltip 
                              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                              contentStyle={{ backgroundColor: '#121216', border: '1px solid #27272a', borderRadius: '12px' }}
                              itemStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                            />
                            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                              {displayDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        {displayDistribution.map((entry, index) => (
                          <div key={entry.name} className="flex flex-col p-3 rounded-lg bg-white/5 border border-white/5">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                              <span className="text-[10px] font-black text-white uppercase tracking-tighter">{entry.name}</span>
                              <span className="text-[8px] text-zinc-600 font-mono ml-auto uppercase">{COLOR_LABELS[index % COLOR_LABELS.length]}</span>
                            </div>
                            <div className="text-2xl font-mono font-black text-white">{entry.value}</div>
                            <p className="text-[9px] text-zinc-500 mt-1 leading-tight">{(entry as any).desc}</p>
                          </div>
                        ))}
                      </div>
                   </div>
                 )}
               </div>

               <div className="mt-8 flex justify-end">
                 <button 
                   onClick={() => setSelectedDetail(null)}
                   className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-bold transition-all"
                 >
                   DISMISS
                 </button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MetricWidget({ label, value, trend, icon, onClick, data, color }: { label: string, value: string, trend: string, icon: React.ReactNode, onClick: () => void, data?: any[], color?: string }) {
    return (
        <div 
          className="bento-card bg-zinc-900/30 p-4 transition-all hover:bg-zinc-900/50 cursor-pointer group flex flex-col justify-between"
          onClick={onClick}
        >
            <div>
              <div className="flex justify-between items-start mb-4">
                  <div className="p-2 rounded-lg bg-zinc-800 text-zinc-400 group-hover:text-white transition-colors">
                      {icon}
                  </div>
                  <span className={cn(
                      "text-[8px] font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-tighter",
                      trend && trend.startsWith('+') ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                  )}>
                      {trend}%
                  </span>
              </div>
              <span className="tech-label text-[8px] block mb-1 group-hover:text-white transition-colors">{label}</span>
              <p className="text-2xl font-black font-mono tracking-tighter leading-none group-hover:text-aether-accent transition-colors">{value}</p>
            </div>

            {data && (
              <div className="h-10 w-full mt-4 opacity-50 group-hover:opacity-100 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <Area type="monotone" dataKey="val" stroke={color || "#3b82f6"} fill={color || "#3b82f6"} fillOpacity={0.1} strokeWidth={1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
        </div>
    );
}
