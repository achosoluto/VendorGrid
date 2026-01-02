import { GeminiService } from "./gemini";
import { OpenAIService } from "./openai";
import { LMStudioService } from "./lmstudio";
import { LLMService } from "./types";

export function getLLMService(modelId: string | null): LLMService {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY || "";
  const openaiBaseUrl = import.meta.env.VITE_OPENAI_BASE_URL;
  const openaiModel = import.meta.env.VITE_OPENAI_MODEL;
  
  // Check for preferred provider in localStorage
  const preferredProvider = localStorage.getItem('preferred_llm_provider') || 'gemini';

  // Force use of preferred provider if explicitly set
  if (preferredProvider === 'lmstudio') {
    return new LMStudioService();
  }

  if (preferredProvider === 'gemini' || modelId?.toLowerCase().includes("gemini")) {
    if (!geminiKey || geminiKey.trim() === "" || geminiKey === "your_key_here" || 
        geminiKey === "'AIzaSyAUWdnBpoH4ksXTNJVwG0sy1fcrbC9dRts'" || 
        geminiKey === "AIzaSyAUWdnBpoH4ksXTNJVwG0sy1fcrbC9dRts" || 
        (geminiKey.includes("AIzaSy") && geminiKey.length < 39)) {
      throw new Error("Invalid Gemini API key configuration. Please set a valid VITE_GEMINI_API_KEY in your .env.local file.");
    }
    return new GeminiService(geminiKey);
  }

  // Check if LM Studio is explicitly intended (e.g. via local IP or proxy)
  if (openaiBaseUrl?.includes("172.16.0.46") || openaiBaseUrl?.includes("/lmstudio-api")) {
    return new LMStudioService();
  }

  // For OpenAI service, validate API key if it's expected to be used
  if (modelId?.toLowerCase().includes("gpt") || openaiKey) {
    if (!openaiKey || openaiKey.trim() === "" || openaiKey === "your_key_here") {
      throw new Error("Invalid OpenAI API key configuration. Please set a valid VITE_OPENAI_API_KEY in your .env.local file.");
    }
 }

  // Default to OpenAI/LM Studio (standard OpenAI adapter)
  return new OpenAIService(openaiKey, openaiBaseUrl, openaiModel);
}

export { LMStudioService };