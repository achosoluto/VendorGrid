import { toolService } from './toolService';
import { getLLMService } from './llm/index';
import { Message } from './llm/types';
import { omniDriveService } from './omniDriveService';
import { Substrate, SystemStats } from '../types';
import { eventBus } from './eventBus';

/**
 * RoutineService - Coordinates the cognitive research routine.
 * Implements the research pipeline: gather, synthesize, persist, and re-index.
 */
export class RoutineService {
  private static instance: RoutineService;

  private constructor() { }

  static getInstance(): RoutineService {
    if (!RoutineService.instance) {
      RoutineService.instance = new RoutineService();
    }
    return RoutineService.instance;
  }

  /**
   * Runs the complete research routine for a given topic.
   * @param topic - The research topic
   * @param onProgress - Callback for progress updates
   * @returns Promise resolving to the synthesized Markdown content
   */
  async runResearchRoutine(topic: string, onProgress: (msg: string) => void): Promise<string> {
    try {
      onProgress('[RESEARCH] Initializing Routine...');

      // Step 1: Gather data from tools
      onProgress('[RESEARCH] Gathering data from external sources...');
      eventBus.publish({
        id: `research-gather-${Date.now()}`,
        source: 'Web',
        title: 'Deep Web Scan',
        summary: `Initiating multi-vector data gathering for: ${topic}`,
        tags: ['Research', 'Web', 'Gathering'],
        timestamp: new Date(),
        memoryWeight: 0.7,
        isSimulated: false
      });
      const gatheredData = await this.gatherData(topic, onProgress);

      // Step 2: Synthesize with LLM
      onProgress('[RESEARCH] Synthesizing findings...');
      eventBus.publish({
        id: `research-synth-${Date.now()}`,
        source: 'Local',
        title: 'Cognitive Synthesis',
        summary: 'Compiling findings into knowledge artifact...',
        tags: ['Research', 'Synthesis', 'LLM'],
        timestamp: new Date(),
        memoryWeight: 0.8,
        isSimulated: false
      });
      const synthesizedContent = await this.synthesizeData(topic, gatheredData);

      // Step 3: Persist to substrate
      onProgress('[RESEARCH] Persisting to knowledge base...');
      await this.persistToSubstrate(topic, synthesizedContent);

      // Step 4: Re-index
      onProgress('[RESEARCH] Updating RAG database...');
      await this.reindexSubstrate();

      onProgress('[RESEARCH] Research complete.');

      return synthesizedContent;
    } catch (error) {
      console.error('RoutineService: Error during research routine:', error);
      onProgress('[RESEARCH] Error occurred during research.');
      throw error;
    }
  }

  private async gatherData(topic: string, onProgress: (msg: string) => void): Promise<any> {
    const results: any = {};

    // Query context7 for documentation
    onProgress('[RESEARCH] Querying context7 for documentation...');
    try {
      results.context7 = await toolService.executeMCPTool('context7', 'query-docs', {
        query: `Documentation and examples for ${topic}`,
        libraryId: '/unknown/library' // Placeholder
      });
    } catch (error) {
      console.warn('Failed to query context7:', error);
      results.context7 = { error: 'Failed to query context7' };
    }

    // Use playwright for web search
    onProgress('[RESEARCH] Scraping web resources via Playwright...');
    try {
      // Simulate navigating to a search page
      await toolService.executeMCPTool('playwright', 'navigate', {
        url: `https://example.com/search?q=${encodeURIComponent(topic)}`
      });

      // Get page content
      results.playwright = await toolService.executeMCPTool('playwright', 'snapshot', {});
    } catch (error) {
      console.warn('Failed to scrape with playwright:', error);
      results.playwright = { error: 'Failed to scrape web resources' };
    }

    return results;
  }

  private async synthesizeData(topic: string, data: any): Promise<string> {
    const llmService = getLLMService('gemini'); // Use Gemini for synthesis

    const prompt = `You are a research assistant synthesizing information into structured knowledge.

Topic: ${topic}

Raw Data from Sources:
${JSON.stringify(data, null, 2)}

Please synthesize this information into a structured Markdown document with the following sections:

## Findings
- List factual data points and raw information gathered from the sources.

## Insights
- Provide analysis of how this information impacts the system or the user's goals.
- Draw connections and implications.

## Sources
- List citations and links to the original data sources.

Ensure the document is well-organized, objective, and useful for future reference.`;

    const messages: Message[] = [{ role: 'user', text: prompt }];
    let accumulated = '';

    const systemStats: SystemStats = {
      vramUsed: 0,
      vramTotal: 24.0,
      gpuPower: 0,
      gpuTemp: 0,
      activeModel: null,
      timestamp: Date.now(),
      isSimulated: true
    };

    await llmService.streamResponse(messages, (chunk) => { accumulated += chunk; }, systemStats);
    return accumulated || 'Synthesis failed - no content generated';
  }

  private async persistToSubstrate(topic: string, content: string): Promise<void> {
    const substrates = await omniDriveService.getSubstrates();
    if (substrates.length === 0) {
      throw new Error('No substrate mounted. Please mount a substrate first.');
    }

    // Use the first mounted substrate (as per convention)
    const substrate = substrates[0];
    const filename = this.generateFilename(topic);

    await omniDriveService.writeFile(substrate.id!.toString(), filename, content);
  }

  private async reindexSubstrate(): Promise<void> {
    const substrates = await omniDriveService.getSubstrates();
    if (substrates.length === 0) {
      return; // No substrates to re-index
    }

    // Re-index the first substrate
    const substrate = substrates[0];
    await omniDriveService.scanSubstrate(substrate);
  }

  private generateFilename(topic: string): string {
    const sanitizedTopic = topic.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    return `Research_${sanitizedTopic}_${dateStr}.md`;
  }
}

export const routineService = RoutineService.getInstance();