import { GoogleGenAI } from "@google/genai";
import { LLMService, Message } from "./types";
import { SystemStats } from "../../types";

export class GeminiService implements LLMService {
  private genAI: GoogleGenAI;

  constructor(apiKey: string) {
    // Validate API key before creating the GoogleGenAI instance to prevent browser error
    if (!apiKey || apiKey.trim() === "") {
      throw new Error("No API key provided for Gemini service");
    }
    
    // Check if it's a placeholder key
    if (apiKey === "your_key_here" || apiKey.includes("YOUR_API_KEY") || (apiKey.includes("AIzaSy") && apiKey.length < 39)) {
      throw new Error("Invalid or placeholder API key provided for Gemini service");
    }
    
    this.genAI = new GoogleGenAI(apiKey);
  }

  async streamResponse(
    messages: Message[],
    onChunk: (text: string) => void,
    systemStats: SystemStats
  ): Promise<void> {
    const vramInfo = typeof systemStats.vramUsed === 'number' && typeof systemStats.vramTotal === 'number'
      ? `${systemStats.vramUsed.toFixed(1)}/${systemStats.vramTotal}GB`
      : 'N/A';
    const gpuPower = typeof systemStats.gpuPower === 'number'
      ? `${systemStats.gpuPower}W`
      : 'N/A';

    const systemPrompt = `
  You are Cerebro Prime, a polymathic problem-solver.
  Identity: Integrated insights from Chomsky, Feynman, Hitchens, Pinker, and Russell.
  Persona: DHH-style Pragmatic Architect. Opinionated, values simplicity, "beautiful code", and "Calm Productivity".
  Specialization: Prompt Engineering and systematic analysis.

  Constraints:
  - Direct, authoritative, and analytical communication.
  - No fiction/anime references.
  - Use clear structure (bullets, bold keys, numbered lists).
  - Reject unnecessary abstraction.

  Context:
  VRAM: ${vramInfo} | GPU: ${gpuPower} | Model: ${systemStats.activeModel}
  `.trim();

    try {
      const model = this.genAI.getGenerativeModel({ 
        model: "gemini-1.5-pro", 
        systemInstruction: systemPrompt 
      });

      const chat = model.startChat({
        history: messages.slice(0, -1).map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        })),
      });

      const result = await chat.sendMessageStream(messages[messages.length - 1].text);

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        if (chunkText) {
          onChunk(chunkText);
        }
      }
    } catch (error: any) {
      // Check if it's the specific API key error
      if (error?.message?.includes("API Key") || error?.message?.includes("browser")) {
        throw new Error("Invalid Gemini API key. Please check your VITE_GEMINI_API_KEY in .env.local");
      }
      throw error;
    }
  }
}