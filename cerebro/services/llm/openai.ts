import OpenAI from "openai";
import { LLMService, Message } from "./types";
import { SystemStats } from "../../types";

export class OpenAIService implements LLMService {
  private openai: OpenAI;
  private model: string;

  constructor(apiKey: string, baseURL?: string, model?: string) {
    // Validate API key before creating the OpenAI instance
    if (!apiKey || apiKey.trim() === "") {
      throw new Error("No API key provided for OpenAI service");
    }
    
    // Check if it's a placeholder key
    if (apiKey === "your_key_here" || apiKey.includes("YOUR_API_KEY") || apiKey.includes("sk-") && apiKey.length < 40) {
      throw new Error("Invalid or placeholder API key provided for OpenAI service");
    }
    
    this.openai = new OpenAI({
      apiKey,
      baseURL,
      dangerouslyAllowBrowser: true
    });
    this.model = model || "gpt-4o";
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
      const stream = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({
            role: m.role === 'user' ? 'user' as const : 'assistant' as const,
            content: m.text
          }))
        ],
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          onChunk(content);
        }
      }
    } catch (error: any) {
      const isNetworkError = error?.code === 'ECONNREFUSED' || error?.message?.includes('fetch failed') || error?.message?.includes('NetworkError');
      const serviceName = this.model.includes('lmstudio') || this.model.includes('local') ? 'LM Studio' : 'LLM service';

      if (error?.message?.includes("API key") || error?.message?.includes("401") || error?.message?.includes("unauthorized")) {
        throw new Error(`Invalid ${serviceName} API key. Please check your VITE_OPENAI_API_KEY in .env.local`);
      }

      throw new Error(
        isNetworkError
          ? `${serviceName} is unreachable. Please check that the service is running and accessible.`
          : `LLM error: ${error?.message || 'Unknown error'}`
      );
    }
  }
}