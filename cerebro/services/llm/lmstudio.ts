import { LLMService, Message } from "./types";
import { SystemStats, OllamaModel } from "../../types";

export class LMStudioService implements LLMService {
    private baseUrl: string = "/lmstudio-api";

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

Context:
VRAM: ${systemStats.vramUsed}/${systemStats.vramTotal}GB | GPU: ${systemStats.gpuPower}W | Model: ${systemStats.activeModel}
`.trim();

        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: systemStats.activeModel || "experimental-model",
                    messages: [
                        { role: "system", content: systemPrompt },
                        ...messages.map(m => ({
                            role: m.role === 'user' ? 'user' : 'assistant',
                            content: m.text
                        }))
                    ],
                    stream: true,
                }),
            });

            if (!response.ok) {
                throw new Error(`LM Studio error: ${response.statusText}`);
            }

            const reader = response.body?.getReader();
            if (!reader) return;

            const decoder = new TextDecoder();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split("\n").filter(line => line.trim() !== "");

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        if (line.includes("[DONE]")) break;
                        try {
                            const data = JSON.parse(line.slice(6));
                            const content = data.choices[0]?.delta?.content || "";
                            if (content) onChunk(content);
                        } catch (e) {
                            console.error("Error parsing LM Studio stream chunk", e);
                        }
                    }
                }
            }
        } catch (error) {
            console.error("LM Studio connection failed", error);
            throw error;
        }
    }

    async fetchModels(): Promise<OllamaModel[]> {
        try {
            const response = await fetch(`${this.baseUrl}/models`);
            if (!response.ok) {
                throw new Error(`Failed to fetch models: ${response.statusText}`);
            }

            const data = await response.json();
            return data.data.map((m: any) => ({
                id: m.id,
                name: m.id,
                size: "Unknown",
                quantization: "Unknown",
                modified: new Date().toISOString().split('T')[0],
                vramFootprintEstimate: 0,
                status: 'idle',
                isSimulated: false
            }));
        } catch (error) {
            console.error("Error fetching LM Studio models", error);
            return [];
        }
    }
}
