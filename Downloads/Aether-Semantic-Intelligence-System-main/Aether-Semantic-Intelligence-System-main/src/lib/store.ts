import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Node {
  id: string;
  group: "concept" | "entity" | "group" | "anomaly" | "tech";
  value: number;
}

interface Link {
  source: string;
  target: string;
  value: number;
}

interface Chunk {
  id: string;
  content: string;
  embeddings: number[];
}

interface Document {
  id: string;
  name: string;
  type: string;
  content: string;
  chunks: Chunk[];
  timestamp: string;
}

interface Insight {
  type: "trend" | "risk" | "action" | "extraction";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  timestamp: string;
}

interface Event {
  date: string;
  event: string;
  impact: number;
}

interface CyberIndicator {
  label: string;
  status: string;
  value: number;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index of options
  explanation: string;
}

interface Quiz {
  id: string;
  title: string;
  questions: QuizQuestion[];
  difficulty: "easy" | "medium" | "hard";
  timeLimit: number; // in seconds
}

interface LeaderboardEntry {
  username: string;
  score: number;
  totalQuestions: number;
  difficulty: string;
  timestamp: string;
}

interface AetherState {
  documents: Document[];
  graph: { nodes: Node[]; links: Link[] };
  insights: Insight[];
  timelineEvents: Event[];
  cyberInsights: CyberIndicator[];
  messages: ChatMessage[];
  isProcessing: boolean;
  activeAgent: string | null;
  selectedNodeId: string | null;
  logs: string[];
  
  // Quiz State
  currentQuiz: Quiz | null;
  leaderboard: LeaderboardEntry[];
  
  addDocument: (doc: Document) => void;
  removeDocument: (id: string) => void;
  updateGraph: (graph: { nodes: Node[]; links: Link[] }) => void;
  setInsights: (insights: Insight[]) => void;
  setTimelineEvents: (events: Event[]) => void;
  setCyberInsights: (insights: CyberIndicator[]) => void;
  addMessage: (msg: ChatMessage) => void;
  setProcessing: (val: boolean) => void;
  setActiveAgent: (id: string | null) => void;
  setSelectedNodeId: (id: string | null) => void;
  deleteNode: (id: string) => void;
  addLog: (msg: string) => void;
  
  // Quiz Actions
  setCurrentQuiz: (quiz: Quiz | null) => void;
  addLeaderboardEntry: (entry: LeaderboardEntry) => void;
  
  reset: () => void;
}

export const useStore = create<AetherState>()(
  persist(
    (set) => ({
      documents: [],
      graph: { 
        nodes: [
          { id: "Aether OS", group: "tech", value: 10 },
          { id: "Neural Synthesis", group: "tech", value: 6 },
          { id: "Data Lake", group: "group", value: 8 },
          { id: "Intelligence Hub", group: "tech", value: 9 },
          { id: "Strategic Analysis", group: "concept", value: 7 }
        ], 
        links: [
          { source: "Aether OS", target: "Neural Synthesis", value: 5 },
          { source: "Neural Synthesis", target: "Intelligence Hub", value: 4 },
          { source: "Intelligence Hub", target: "Data Lake", value: 3 }
        ] 
      },
      insights: [
        { type: "extraction", title: "Strategic Synthesis Active", description: "The intelligence hub is currently scaling to accommodate new multimodal ingestion streams.", impact: "high" }
      ],
      timelineEvents: [
        { date: "Day 0", event: "Aether Strategic Hub Online", impact: 100 }
      ],
      cyberInsights: [
        { label: "Network Integrity", status: "Stable", value: 98 },
        { label: "Anomaly Detection", status: "Stable", value: 85 }
      ],
      messages: [
        { 
          role: "assistant", 
          content: "Aether Strategic Hub online. I am prepared to synthesize your intelligence data. Please upload documents or logs to begin.", 
          timestamp: new Date().toISOString() 
        }
      ],
      isProcessing: false,
      activeAgent: null,
      selectedNodeId: null,
      logs: ["Aether Strategic Kernel Initialized.", "Ready for Multimodal Ingestion..."],

      // Quiz Initialization
      currentQuiz: null,
      leaderboard: [],

      addDocument: (doc) => set((state) => ({ documents: [...state.documents, doc] })),
      removeDocument: (id) => set((state) => ({ 
        documents: state.documents.filter(d => d.id !== id),
        graph: { nodes: [], links: [] },
        insights: [],
        timelineEvents: [],
        cyberInsights: [],
        messages: [],
        activeAgent: null,
      })),
      updateGraph: (graph) => set({ graph }),
      setInsights: (insights) => set({ insights }),
      setTimelineEvents: (timelineEvents) => set({ timelineEvents }),
      setCyberInsights: (cyberInsights) => set({ cyberInsights }),
      addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
      setProcessing: (val) => set({ isProcessing: val }),
      setActiveAgent: (activeAgent) => set({ activeAgent }),
      setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
      deleteNode: (id) => set((state) => ({
        graph: {
          nodes: state.graph.nodes.filter(n => n.id !== id),
          links: state.graph.links.filter(l => l.source !== id && l.target !== id && (typeof l.source === 'object' ? (l.source as any).id !== id : l.source !== id) && (typeof l.target === 'object' ? (l.target as any).id !== id : l.target !== id))
        },
        selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId
      })),
      addLog: (msg) => set((state) => ({ logs: [msg, ...state.logs].slice(0, 50) })),
      
      setCurrentQuiz: (currentQuiz) => set({ currentQuiz }),
      addLeaderboardEntry: (entry) => set((state) => ({ 
        leaderboard: [entry, ...state.leaderboard].sort((a,b) => b.score - a.score).slice(0, 100) 
      })),

      reset: () => set({ 
        documents: [], 
        graph: { nodes: [], links: [] }, 
        insights: [], 
        messages: [], 
        timelineEvents: [], 
        cyberInsights: [], 
        activeAgent: null, 
        selectedNodeId: null,
        currentQuiz: null,
        leaderboard: []
      }),
    }),
    {
      name: "aether-intelligence-storage",
    }
  )
);
