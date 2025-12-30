import { GoogleGenAI } from "@google/genai";
import { LLMService, Message } from "./types";
import { SystemStats } from "../../types";

export class GeminiService implements LLMService {
  private genAI: GoogleGenAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenAI(apiKey);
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
  }
}
