import { getEmbeddings, analyzeMultimodalData } from "./gemini";
import { useStore } from "./store";

// Basic cosine similarity function
function cosineSimilarity(vecA: number[], vecB: number[]) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dotProduct / (magA * magB);
}

// Chunking utility
function chunkText(text: string, size: number = 3000, overlap: number = 300): string[] {
  const chunks: string[] = [];
  if (!text) return chunks;
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + size));
    i += (size - overlap);
    if (i < 0) break; // Safety
    if (i >= text.length) break;
  }
  return chunks;
}

export async function processFile(file: File) {
  const store = useStore.getState();
  store.addLog(`Processing intelligence source: ${file.name}`);
  
  try {
    const base64 = await fileToBase64(file);
    const mimeType = file.type;

    let extractedText = "";
    if (file.type === "application/pdf" || file.type.includes("word")) {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64: base64.split(",")[1], mimeType, fileName: file.name }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      extractedText = data?.text || "";
    } else if (file.type === "text/plain") {
      extractedText = await file.text();
    } else if (file?.type?.startsWith("image/")) {
      const result = await analyzeMultimodalData(
        [{ inlineData: { mimeType: file.type, data: base64.split(",")[1] } }],
        "Extract all meaningful text. Return JSON: { 'text': string }"
      );
      extractedText = result.text;
    }

    if (!extractedText) throw new Error("Could not extract strategic vectors.");

    // 2. Intelligence Chunking & Embedding
    const textChunks = chunkText(extractedText, 10000, 1000); // Larger chunks for fewer API calls
    
    store.addLog(`Chunking [${file.name}] into ${textChunks.length} neural fragments...`);
    
    // Process embeddings in smaller batches to respect rate limits
    const batchSize = 3; 
    const chunks = [];
    
    for (let i = 0; i < textChunks.length; i += batchSize) {
      const batch = textChunks.slice(i, i + batchSize);
      store.addLog(`Ingesting fragment batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(textChunks.length/batchSize)}...`);
      
      const batchResults = await Promise.all(
        batch.map(async (content) => {
          const emb = await getEmbeddings(content);
          return emb ? { id: crypto.randomUUID(), content, embeddings: emb } : null;
        })
      );
      
      chunks.push(...batchResults.filter(Boolean));
      
      // Mandatory cooldown between batches to stay under RPM limits for free tier
      if (i + batchSize < textChunks.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // 3. Save to Store
    const doc = {
      id: crypto.randomUUID(),
      name: file.name,
      type: file.type,
      content: extractedText,
      chunks: chunks as any[],
      timestamp: new Date().toISOString(),
    };
    
    store.addDocument(doc);
    store.addLog(`Intelligence indexed: ${file.name} (${chunks.length} fragments)`);
    
    return doc;
  } catch (err) {
    store.addLog(`ERROR: Failed to process ${file.name}`);
    console.error(err);
    return null;
  }
}

export async function synthesizeKnowledge() {
  const store = useStore.getState();
  const docs = store.documents;
  if (docs.length === 0) return;

  store.setProcessing(true);
  store.addLog("Initializing Neural Orchestration Pipeline...");

  try {
    const combinedContext = docs.map(d => {
      if (!d.content || d.content.trim().length < 10) {
        return `Source: ${d.name}\nWARNING: Content extraction failed.`;
      }
      // Increased sampling for large documents (IEEE papers, etc.)
      // Gemini 1.5 Flash can handle 1M tokens, so we can send a lot.
      // Support for massive documents (IEEE papers, textbooks, etc.)
      // sampled for core strategic synthesis
      if (d.content.length > 500000) {
        const start = d.content.slice(0, 200000);
        const mid = d.content.slice(Math.floor(d.content.length / 2) - 100000, Math.floor(d.content.length / 2) + 100000);
        const end = d.content.slice(-200000);
        return `Source: ${d.name}\n[SECTION 1 - OVERVIEW]: ${start}\n\n[SECTION 2 - CORE INTEL]: ${mid}\n\n[SECTION 3 - CONCLUSION]: ${end}`;
      }
      return `Source: ${d.name}\nContent: ${d.content}`;
    }).join("\n\n---\n\n");
    
    // Unified Synthesis Stage
    store.setActiveAgent("Strategic Kernel");
    store.addLog("Agent [Strategic Kernel]: Initiating unified neural synthesis...");
    
    const unifiedPrompt = `
      Perform a total strategic synthesis of the provided intelligence source material. 
      Output results in a single, strictly valid JSON object.
      
      {
        "graph": {
          "nodes": [{"id": string, "group": "concept"|"entity"|"group"|"anomaly"|"tech", "value": number}],
          "links": [{"source": string, "target": string, "value": number}]
        },
        "insights": [{"type": string, "title": string, "description": string, "impact": "Critical"|"High"|"Medium"}],
        "timeline": [{"date": string, "event": string, "impact": number}],
        "risks": [{"entity": string, "score": number, "level": "Critical"|"Warning"|"Stable"}]
      }

      RULES:
      1. KNOWLEDGE MAP: Extract 15-20 interconnected nodes. Focus on technical concepts and key actors. Do NOT use filenames as nodes.
      2. STRATEGIC INSIGHTS: Identify 4-6 key findings or forward-looking implications from the documents.
      3. TIMELINE: Extract chronological sequences or specific dates if they appear in the intel.
      4. RISK AUDIT: Assess specific components or actors for systemic vulnerabilities mentioned.
    `;

    try {
      const result = await analyzeMultimodalData([{ text: combinedContext }], unifiedPrompt);

      if (result.graph) store.updateGraph(result.graph);
      if (result.insights) store.setInsights(result.insights);
      if (result.timeline) store.setTimelineEvents(result.timeline);
      
      if (result.risks) {
        const cyberMapped = result.risks.map((r: any) => ({
          label: r.entity,
          status: r.level,
          value: r.score
        }));
        store.setCyberInsights(cyberMapped);
      }

      store.addLog("Neural Synthesis complete. Strategic vectors updated.");
    } catch (error: any) {
      if (error?.message?.includes("429") || error?.message?.includes("quota")) {
        store.addLog("SYSTEM WARNING: Neural Engine Quota Exceeded. Cooling down nodes...");
        throw new Error("Neural Engine is currently at capacity (Quota Exceeded). Please wait a few minutes before the next ingestion.");
      }
      console.error("Synthesis failed:", error);
      throw new Error("Could not extract strategic vectors.");
    } finally {
      store.setActiveAgent(null);
      store.setProcessing(false);
    }
  } catch (err) {
    store.addLog("ERROR: Global Synthesis Failure. Knowledge buffer preserved.");
    console.error(err);
  } finally {
    store.setProcessing(false);
  }
}

export async function performRAG(query: string) {
  const store = useStore.getState();
  const docs = store.documents;
  
  if (docs.length === 0) return "No intelligence sources available. Please upload and ingest documents.";

  try {
    const queryEmbedding = await getEmbeddings(query);
    if (!queryEmbedding) return "Failed to generate neural query vectors.";

    // 1. Vector similarity search across all chunks
    const allChunks = docs.flatMap(d => d.chunks.map(c => ({ 
      ...c, 
      sourceName: d.name 
    })));

    const results = allChunks
      .map(chunk => ({
        chunk,
        score: cosineSimilarity(queryEmbedding, chunk.embeddings)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Top 10 matches

    // 2. Always include the "Head" (first fragment) of each relevant document 
    // to provide high-level context ("top of the document")
    const documentHeads = docs.map(d => ({
      sourceName: d.name,
      content: d.chunks[0]?.content || d.content.slice(0, 1000)
    }));

    if (results.length === 0 && documentHeads.length === 0) return "No relevant neural matches found.";

    const similarityContext = results.map(r => 
      `SOURCE: [${r.chunk.sourceName}]\nINTEL FRAGMENT:\n${r.chunk.content}`
    ).join("\n\n---\n\n");

    const globalContext = documentHeads.map(h => 
      `SOURCE OVERVIEW: [${h.sourceName}]\nINITIAL CONTENT:\n${h.content}`
    ).join("\n\n---\n\n");

    return `### STRATEGIC OVERVIEW\n${globalContext}\n\n### RELEVANT FRAGMENTS\n${similarityContext}`;
    
  } catch (err) {
    return "Intelligence retrieval failed due to neural sync error. Verify the Ingestion Pipeline.";
  }
}

export async function generateQuiz(options: { count: number, difficulty: "easy" | "medium" | "hard" }) {
  const store = useStore.getState();
  const docs = store.documents;
  
  if (docs.length === 0) throw new Error("No intelligence sources available for quiz generation.");

  store.setProcessing(true);
  store.setActiveAgent("Quiz Generator");
  store.addLog(`Agent [Quiz Generator]: Generating ${options.count} ${options.difficulty} level intelligence assessments...`);

  try {
    // Select a representative sample of content across all docs
    const context = docs.map(d => `Source: ${d.name}\n${d.content.slice(0, 5000)}`).join("\n\n---\n\n");
    
    const prompt = `
      Based on the provided intelligence context, generate a structured quiz.
      Difficulty: ${options.difficulty} (ensure question complexity matches this level).
      Number of Questions: ${options.count}

      Return a JSON object:
      {
        "id": "unique-quiz-id",
        "title": "Strategic Assessment: ${docs[0].name.slice(0, 30)}...",
        "questions": [
          {
            "id": "q1",
            "question": "string",
            "options": ["opt1", "opt2", "opt3", "opt4"],
            "correctAnswer": number (0-3),
            "explanation": "string"
          }
        ]
      }

      RULES:
      1. Every question MUST be answerable from the context.
      2. Exactly 4 options per question.
      3. Focus on key strategic concepts, technical terms, and core findings.
    `;

    const result = await analyzeMultimodalData([{ text: context }], prompt);
    
    const quiz = {
      ...result,
      difficulty: options.difficulty,
      timeLimit: options.count * (options.difficulty === "easy" ? 30 : options.difficulty === "medium" ? 45 : 60)
    };

    store.setCurrentQuiz(quiz);
    store.addLog("Quiz generated successfully. Neural Assessment Protocol ready.");
    return quiz;
  } catch (err) {
    store.addLog("ERROR: Quiz generation failed.");
    console.error(err);
    throw err;
  } finally {
    store.setActiveAgent(null);
    store.setProcessing(false);
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}
