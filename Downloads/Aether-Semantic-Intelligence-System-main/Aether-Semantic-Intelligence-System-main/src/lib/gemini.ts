import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn("VITE_GEMINI_API_KEY is missing. AI features will be disabled.");
}

// Initialize with the correct pattern for @google/genai
export const ai = new GoogleGenAI({ apiKey: API_KEY || "" });

export const MODELS = {
  flash: "gemini-3-flash-preview",
  pro: "gemini-3.1-pro-preview",
  embedding: "gemini-embedding-2-preview"
} as const;

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isQuotaError = error?.message?.includes("429") || 
                        error?.status === 429 || 
                        error?.message?.toLowerCase().includes("quota") ||
                        error?.message?.toLowerCase().includes("limit");
    
    if (isQuotaError && retries > 0) {
      console.warn(`Quota exceeded. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function getEmbeddings(text: string) {
  if (!API_KEY) throw new Error("GEMINI_API_KEY is not configured.");
  
  return withRetry(async () => {
    const response = await ai.models.embedContent({
      model: MODELS.embedding,
      contents: [{ parts: [{ text }] }],
    });
    return response.embeddings?.[0]?.values || [];
  });
}

export async function analyzeMultimodalData(parts: any[], systemInstruction: string) {
  if (!API_KEY) throw new Error("GEMINI_API_KEY is not configured.");

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODELS.flash,
      contents: parts,
      config: {
        responseMimeType: "application/json",
        systemInstruction: systemInstruction
      }
    });
    return JSON.parse(response.text || "{}");
  });
}

export async function chatWithKnowledge(message: string, context: string, history: any[]) {
  if (!API_KEY) throw new Error("GEMINI_API_KEY is not configured.");

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODELS.flash,
      contents: [
        ...history,
        { role: "user", parts: [{ text: `CONTEXT:\n${context} \n\nUSER QUESTION: ${message}` }] }
      ],
      config: {
        systemInstruction: "You are the Aether Strategic Assistant, a high-level intelligence orchestration AI. " +
                  "Your objective is to synthesize answers based ON THE PROVIDED CONTEXT. " +
                  "1. If the CONTEXT contains relevant data, answer precisely and cite sources in brackets like [Source-A.pdf]. " +
                  "2. If the CONTEXT is empty or mentions 'No intelligence sources available', explain that the Knowledge Base is currently empty and the user needs to upload and 'Ingest' documents to provide context. " +
                  "3. If the question is outside the scope of the provided context, state that clearly but try to be helpful based on general knowledge ONLY if you can relate it to the theme of strategic analysis. " +
                  "4. Maintain a professional, high-clearance military/tech operative persona."
      }
    });
    return response.text || "";
  });
}
