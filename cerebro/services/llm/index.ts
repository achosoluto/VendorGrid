import { GeminiService } from "./gemini";
import { OpenAIService } from "./openai";
import { LLMService } from "./types";

export function getLLMService(modelId: string | null): LLMService {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY || "";
  const openaiBaseUrl = import.meta.env.VITE_OPENAI_BASE_URL;
  const openaiModel = import.meta.env.VITE_OPENAI_MODEL;

  if (modelId?.toLowerCase().includes("gemini")) {
    return new GeminiService(geminiKey);
  }

  // Default to OpenAI/LM Studio
  return new OpenAIService(openaiKey, openaiBaseUrl, openaiModel);
}
