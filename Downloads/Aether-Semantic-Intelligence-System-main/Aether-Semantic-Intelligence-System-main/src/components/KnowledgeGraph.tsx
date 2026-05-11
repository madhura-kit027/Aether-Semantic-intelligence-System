import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { useStore } from "../lib/store";

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: string;
  value: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  value: number;
}

interface KnowledgeGraphProps {
  data: {
    nodes: Node[];
    links: Link[];
  };
}

export default function KnowledgeGraph({ data }: KnowledgeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const { setSelectedNodeId, selectedNodeId } = useStore();

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !data?.nodes?.length) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Responsive container with Zoom
    // Define Filters for Glow
    const defs = svg.append("defs");
    
    const filter = defs.append("filter")
      .attr("id", "glow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");

    filter.append("feGaussianBlur")
      .attr("stdDeviation", "3.5")
      .attr("result", "coloredBlur");

    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "coloredBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    const g = svg.append("g");
    
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    const simulation = d3.forceSimulation<Node>(data?.nodes || [])
      .force("link", d3.forceLink<Node, Link>(data?.links || []).id((d) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("x", d3.forceX(width / 2).strength(0.1))
      .force("y", d3.forceY(height / 2).strength(0.1))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(50))
      .alphaDecay(0.01) 
      .velocityDecay(0.4); 

    // Initialize node positions to prevent "flying in" from the corner
    (data?.nodes || []).forEach(n => {
      if (n.x === undefined) n.x = width / 2 + (Math.random() - 0.5) * 100;
      if (n.y === undefined) n.y = height / 2 + (Math.random() - 0.5) * 100;
    });

    const link = g.append("g")
      .attr("stroke", "#ffffff")
      .attr("stroke-opacity", 0.1)
      .selectAll("line")
      .data(data?.links || [])
      .join("line")
      .attr("stroke-width", (d) => Math.sqrt(d.value) * 1)
      .attr("class", "transition-all duration-300");

    const nodeGroup = g.append("g")
      .selectAll("g")
      .data(data?.nodes || [])
      .join("g")
      .attr("class", "cursor-pointer")
      .on("click", (event, d) => {
        setSelectedNodeId(d.id === selectedNodeId ? null : d.id);
        highlightNode(d.id);
      })
      .call(drag(simulation) as any);

    const nodes = nodeGroup.append("circle")
      .attr("r", (d) => 8 + d.value * 2)
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .attr("stroke-opacity", 0.5)
      .style("filter", "url(#glow)")
      .attr("fill", (d) => {
        const colors = {
          concept: "#3b82f6",  // Blue
          entity: "#ffffff",   // White
          group: "#10b981",    // Emerald
          anomaly: "#ef4444",  // Red
          tech: "#a855f7"      // Purple
        };
        return colors[d.group as keyof typeof colors] || "#71717a";
      })
      .attr("class", "transition-all duration-300 hover:scale-110");

    const labels = nodeGroup.append("text")
      .attr("dy", (d) => 15 + d.value * 2 + 10)
      .attr("class", "text-[10px] fill-zinc-400 font-bold font-mono pointer-events-none tracking-tighter uppercase")
      .attr("text-anchor", "middle")
      .text((d) => d.id);

    const highlightNode = (id: string | null) => {
      if (!id) {
        nodes.style("opacity", 1).attr("r", (d) => 8 + d.value * 2);
        link.style("opacity", 0.1).attr("stroke", "#ffffff");
        labels.style("opacity", 1);
        return;
      }

      const neighbors = new Set<string>();
      (data?.links || []).forEach(l => {
        if ((l.source as Node).id === id) neighbors.add((l.target as Node).id);
        if ((l.target as Node).id === id) neighbors.add((l.source as Node).id);
      });

      nodes.style("opacity", (d) => (d.id === id || neighbors.has(d.id)) ? 1 : 0.1);
      link.style("opacity", (l) => ((l.source as Node).id === id || (l.target as Node).id === id) ? 0.6 : 0.05)
          .attr("stroke", (l) => ((l.source as Node).id === id || (l.target as Node).id === id) ? "#3b82f6" : "#ffffff");
      labels.style("opacity", (d) => (d.id === id || neighbors.has(d.id)) ? 1 : 0.1)
            .attr("class", (d) => d.id === id ? "text-[10px] fill-white font-black font-mono pointer-events-none tracking-tighter uppercase" : "text-[10px] fill-zinc-500 font-bold font-mono pointer-events-none tracking-tighter uppercase");
    };

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as Node).x!)
        .attr("y1", (d) => (d.source as Node).y!)
        .attr("x2", (d) => (d.target as Node).x!)
        .attr("y2", (d) => (d.target as Node).y!);

      nodeGroup.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    if (selectedNodeId) highlightNode(selectedNodeId);

    function drag(sim: d3.Simulation<Node, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) sim.alphaTarget(0.1).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }
      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }
      function dragended(event: any) {
        if (!event.active) sim.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }
      return d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }
  }, [data, selectedNodeId, setSelectedNodeId]);

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-crosshair">
      <div className="absolute top-6 left-6 z-10 flex flex-wrap gap-4 bg-black/60 backdrop-blur-xl p-4 rounded-2xl border border-white/5 shadow-2xl">
        <LegendItem color="#3b82f6" label="Concept" />
        <LegendItem color="#ffffff" label="Entity" />
        <LegendItem color="#10b981" label="Group" />
        <LegendItem color="#ef4444" label="Anomaly" />
        <LegendItem color="#a855f7" label="Tech" />
      </div>
      <div className="absolute bottom-6 left-6 z-10 tech-label text-zinc-500 bg-black/40 px-3 py-1 rounded">
        Scroll to Zoom • Click to Isolate • Drag to Manipulate
      </div>
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
}

function LegendItem({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]" style={{ backgroundColor: color }} />
      <span className="text-[10px] font-bold uppercase tracking-tighter text-zinc-400">{label}</span>
    </div>
  );
}
