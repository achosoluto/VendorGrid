import OpenAI from "openai";
import { LLMService, Message } from "./types";
import { SystemStats } from "../../types";

export class OpenAIService implements LLMService {
  private openai: OpenAI;
  private model: string;

  constructor(apiKey: string, baseURL?: string, model?: string) {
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
VRAM: ${systemStats.vramUsed}/${systemStats.vramTotal}GB | GPU: ${systemStats.gpuPower}W | Model: ${systemStats.activeModel}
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

      throw new Error(
        isNetworkError
          ? `${serviceName} is unreachable. Please check that the service is running and accessible.`
          : `LLM error: ${error?.message || 'Unknown error'}`
      );
    }
  }
}
