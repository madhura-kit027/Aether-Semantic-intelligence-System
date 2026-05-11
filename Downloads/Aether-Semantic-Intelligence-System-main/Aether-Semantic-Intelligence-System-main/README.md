# Aether: Strategic Knowledge Base (KB) OS

An AI-native Knowledge Base platform that transforms unstructured multimodal data (PDFs, Images, Text) into a structured, interactive strategic command center.

![Aether Interface Preview](https://images.unsplash.com/photo-1639322537228-f710d846310a?q=80&w=2664&auto=format&fit=crop)

## 🚀 Overview

Aether is more than a note-taking app; it's a **Neural Synthesis Engine**. It leverages Google's Gemini Pro AI to ingest disparate documents and automatically build a semantic knowledge graph, identify cross-document trends, and provide real-time strategic insights.

## ✨ Key Features

- **Multimodal AI Synthesis**: Ingest text, PDFs, and images. The system automatically extracts entities, concepts, and relationships.
- **Interactive Knowledge Mapping**: Powered by **D3.js**, the dual-pane interface features a force-directed graph that visualizes the "Semantic DNA" of your data.
- **Strategic Command Center**: A "Bento-style" dashboard providing real-time metrics on:
    - **Neural Capacity**: Stored intelligence vs. processing overhead.
    - **Neural Neighbors**: Density of semantic connections.
    - **Strategic Flow**: Information velocity across the network.
- **Intelligence Hub**: A central log and chat interface to interact with your synthesized knowledge base.
- **Timeline Analysis**: Chronological visualization of extracted events and strategic shifts.

## 🛠 Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS (v4), Motion (Framer Motion).
- **Visualization**: D3.js (Force-directed graphs), Recharts (Strategic analytics).
- **Backend**: Node.js, Express (serving as the API & orchestration layer).
- **AI/ML**: Google Gemini API via `@google/genai` for document synthesis and insight extraction.
- **State Management**: Zustand for high-performance reactive state.
- **File Processing**: `pdf-parse` (PDFs), `mammoth` (Docs), `react-dropzone` (Ingestion).

## 🏃 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Gemini API Key (set in environment)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure your environment variables:
   ```bash
   cp .env.example .env
   # Add your GEMINI_API_KEY to .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## 🧠 Architecture

The system follows a **Strategic Neural Ingestion Pipeline**:
1. **Multimodal Ingest**: User drops files via the `AetherBento` interface.
2. **Atomic Chunking**: Large documents are split into semantic units.
3. **AI Synthesis**: Gemini processes chunks to extract "Neural Nodes" and "Relational Links".
4. **Graph Projection**: D3.js renders the synthesis result in the interactive viewport.
5. **Insights Loop**: The system identifies global trends and "Cyber Insights" based on the total knowledge state.

---

*Build with focus on tactical intelligence and semantic clarity.*
