import { GeminiService } from "./gemini";
import { OpenAIService } from "./openai";
import { LMStudioService } from "./lmstudio";
import { LLMService } from "./types";

export function getLLMService(modelId: string | null): LLMService {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY || "";
  const openaiBaseUrl = import.meta.env.VITE_OPENAI_BASE_URL;
  const openaiModel = import.meta.env.VITE_OPENAI_MODEL;

  if (modelId?.toLowerCase().includes("gemini")) {
    return new GeminiService(geminiKey);
  }

  // Check if LM Studio is explicitly intended (e.g. via local IP or proxy)
  if (openaiBaseUrl?.includes("172.16.0.46") || openaiBaseUrl?.includes("/lmstudio-api")) {
    return new LMStudioService();
  }

  // Default to OpenAI/LM Studio (standard OpenAI adapter)
  return new OpenAIService(openaiKey, openaiBaseUrl, openaiModel);
}

export { LMStudioService };
