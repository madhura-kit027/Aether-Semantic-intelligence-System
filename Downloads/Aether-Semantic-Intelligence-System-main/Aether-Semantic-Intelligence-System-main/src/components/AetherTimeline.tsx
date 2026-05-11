import React from "react";
import { motion } from "motion/react";
import { Clock, AlertCircle, CheckCircle2, Zap } from "lucide-react";
import { cn } from "../lib/utils";

interface TimelineEvent {
  date: string;
  event: string;
  impact: number; // 0-100
}

interface AetherTimelineProps {
  events: TimelineEvent[];
}

export default function AetherTimeline({ events }: AetherTimelineProps) {
  return (
    <div className="relative py-12 px-6 h-full overflow-y-auto custom-scrollbar">
      {/* Vertical Line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-aether-border to-transparent -translate-x-1/2" />
      
      <div className="space-y-12 relative z-10">
        {events.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className={cn(
              "flex items-center justify-between w-full gap-8",
              idx % 2 === 0 ? "flex-row" : "flex-row-reverse"
            )}
          >
            {/* Content Side */}
            <div className="w-[45%] group">
              <div className={cn(
                "bento-card p-5 hover:scale-105 transition-transform duration-500",
                item.impact > 70 ? "border-red-500/20 bg-red-500/5" : "border-aether-border bg-zinc-900/40"
              )}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-aether-accent font-bold uppercase tracking-widest">{item.date}</span>
                  {item.impact > 80 && <Zap className="w-3 h-3 text-red-500 animate-pulse" />}
                </div>
                <h4 className="text-sm font-bold leading-tight group-hover:text-white transition-colors">{item.event}</h4>
                <div className="mt-4 h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.impact}%` }}
                    className={cn(
                      "h-full",
                      item.impact > 70 ? "bg-red-500" : "bg-aether-accent"
                    )}
                  />
                </div>
                <div className="mt-2 flex justify-between items-center text-[10px] font-mono text-aether-muted uppercase opacity-50">
                  <span>Impact Profile</span>
                  <span>{item.impact}%</span>
                </div>
              </div>
            </div>

            {/* Pointer Side (Middle Dot) */}
            <div className="relative flex items-center justify-center">
              <div className={cn(
                "w-12 h-12 rounded-full border bg-aether-bg flex items-center justify-center transition-all duration-300 z-20 group-hover:scale-110",
                item.impact > 70 ? "border-red-500 text-red-500 shadow-[0_0_15px_-3px_rgba(239,68,68,0.5)]" : "border-aether-accent text-aether-accent"
              )}>
                <Clock className="w-5 h-5" />
              </div>
              {/* Pulse effect for high impact */}
              {item.impact > 70 && (
                <div className="absolute inset-0 rounded-full border border-red-500 animate-ping opacity-20" />
              )}
            </div>

            {/* Empty space for balance */}
            <div className="w-[45%]" />
          </motion.div>
        ))}

        {!events.length && (
          <div className="flex flex-col items-center justify-center h-full opacity-20 py-24">
            <Clock className="w-12 h-12 mb-4" />
            <p className="text-sm">No temporal events detected in current knowledge buffer.</p>
          </div>
        )}
      </div>
    </div>
  );
}
