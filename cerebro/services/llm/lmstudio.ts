import { LLMService, Message } from "./types";
import { SystemStats, OllamaModel } from "../../types";

export class LMStudioService implements LLMService {
    private baseUrl: string;

    constructor() {
        // Use environment variable for LM Studio URL, default to localhost
        // Use the Vite proxy path which forwards to the configured backend (local or remote)
        this.baseUrl = "/lmstudio-api";
    }

    async streamResponse(
          messages: Message[],
          onChunk: (text: string) => void,
          systemStats: SystemStats
      ): Promise<void> {
          // Fetch the active model from LM Studio API
          const activeModel = await this.fetchActiveModel();
          const modelToUse = activeModel || systemStats.activeModel || "gpt-oss-20b";
          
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
   
    Context:
    VRAM: ${vramInfo} | GPU: ${gpuPower} | Model: ${modelToUse}
    `.trim();

        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: modelToUse,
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

    async fetchActiveModel(): Promise<string | null> {
        try {
            // Fetch the list of models and determine the active one
            const response = await fetch(`${this.baseUrl}/models`);
            if (!response.ok) {
                throw new Error(`Failed to fetch models: ${response.statusText}`);
            }

            const data = await response.json();
            // Assuming the first model in the list is the active one
            // You may need to adjust this logic based on the actual API response
            const activeModel = data.data.length > 0 ? data.data[0].id : null;
            return activeModel;
        } catch (error) {
            console.error("Error fetching active model from LM Studio", error);
            return null;
        }
    }

    async testConnection(modelName: string): Promise<boolean> {
        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: modelName,
                    messages: [{ role: "user", content: "ping" }],
                    max_tokens: 1
                }),
            });
            return response.ok;
        } catch (error) {
            console.error("LM Studio test connection failed", error);
            return false;
        }
    }
}
