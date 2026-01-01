import { vectorService } from './vectorService';
import { RAGSource } from '../types';

export interface RAGResult {
  contextBlock: string;
  sources: RAGSource[];
}

export class RAGService {
  private isAvailable: boolean = true;

  /**
   * Retrieves relevant context for a query and formats it into a structured block.
   */
  async getAugmentedContext(query: string, limit: number = 3): Promise<RAGResult> {
    try {
      const results = await vectorService.search(query, limit);

      if (!results || results.length === 0) {
        return { contextBlock: '', sources: [] };
      }

      const sources: RAGSource[] = [];
      let contextBlock = '\n<CONTEXT_RESOURCES>\n';

      results.forEach((result: any, index: number) => {
        const sourceTitle = result.title || 'Unknown Source';

        sources.push({
          title: sourceTitle,
          text: result.text,
          score: result.score
        });

        contextBlock += `[RESOURCE ${index + 1}: ${sourceTitle}]\n`;
        contextBlock += `${result.text}\n\n`;
      });

      contextBlock += '</CONTEXT_RESOURCES>\n';

      return { contextBlock, sources };
    } catch (error) {
      console.error('RAGService: Error during context retrieval:', error);
      // We don't throw here to allow the chat to continue without RAG if it fails
      return { contextBlock: '', sources: [] };
    }
  }

  /**
   * Augments a system prompt or user message with retrieved context.
   */
  augmentSystemPrompt(basePrompt: string, contextBlock: string): string {
    if (!contextBlock) return basePrompt;

    return `${basePrompt}\n\nUse the following context to answer the user's question. If the information is not in the context, say you don't know based on the provided resources, but you can still answer using your general knowledge if appropriate, while clearly distinguishing between the two.\n\n${contextBlock}`;
  }

  /**
   * Check if the RAG system is healthy
   */
  async checkHealth(): Promise<boolean> {
    try {
      // Basic check if vectorService is initialized or can be initialized
      await vectorService.initialize();
      return true;
    } catch (e) {
      this.isAvailable = false;
      return false;
    }
  }
}

export const ragService = new RAGService();
