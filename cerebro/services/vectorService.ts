import { omniDriveService } from './omniDriveService';
import { db } from './db';

// Use absolute URL in test environment to avoid "Failed to parse URL" error
// In test environment (jsdom), window exists but fetch needs absolute URLs
const EMBEDDING_ENDPOINT = 
  typeof process !== 'undefined' && process.env?.NODE_ENV === 'test' 
    ? 'http://localhost:1234/v1/embeddings' 
    : typeof window === 'undefined' 
      ? 'http://localhost:1234/v1/embeddings' 
      : '/lmstudio-api/embeddings';

export interface Chunk {
  id: string;
  fileId: number;
  text: string;
  embedding: number[];
  metadata: {
    path: string;
    substrateId: number;
  };
}

export class VectorService {
  private isInitialized: boolean = false;
  private chunks: Chunk[] = [];
  private voy: any = null;
  private chunkMap: Map<string, Chunk> = new Map();

  constructor() { }

  async initialize() {
    try {
      const { Voy } = await import('voy-search');
      this.voy = new Voy();
      this.isInitialized = true;
      console.log('VectorService: Initialized (RAG via LM Studio)');
    } catch (error) {
      console.error('VectorService: Initialization failed', error);
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await fetch(EMBEDDING_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: text,
          model: 'nomic-embed-text-v1.5'
        })
      });

      if (!response.ok) {
        throw new Error(`Embedding API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.data[0].embedding;
    } catch (error) {
      console.error('VectorService: Embedding generation failed', error);
      throw error;
    }
  }

  private chunkText(text: string, maxLength: number = 500, overlap: number = 50): string[] {
    const chunks: string[] = [];
    let start = 0;
    
    while (start < text.length) {
      let end = start + maxLength;
      // Simple word-aware boundary check could be here, but keeping it simple as requested
      chunks.push(text.slice(start, end));
      start = end - overlap;
    }
    
    return chunks;
  }

  async indexDocument(fileId: number, content: string, path: string, substrateId: number) {
    if (!content.trim() || !this.voy) return;

    // Use the chunkText method for consistent chunking
    const paragraphs = this.chunkText(content);

    for (const [index, paragraph] of paragraphs.entries()) {
      // Allow slightly smaller chunks for testing if needed, but 50 is fine for "Test content"
      if (paragraph.length < 5) continue; 

      try {
        const embedding = await this.generateEmbedding(paragraph);

        const chunk: Chunk = {
          id: `${fileId}-${index}`,
          fileId,
          text: paragraph,
          embedding,
          metadata: { path, substrateId }
        };

        this.chunks.push(chunk);
        this.chunkMap.set(chunk.id, chunk);
        
        // Add to voy search engine
        this.voy.add({
          embeddings: [{
            id: chunk.id,
            embedding: chunk.embedding,
            title: path,
            url: `${fileId}:${substrateId}:${index}`
          }]
        } as any);

      } catch (e) {
        console.warn(`VectorService: Failed to embed chunk for ${path}. Is LM Studio running?`);
        break;
      }
    }
  }

  async search(query: string, limit: number = 5): Promise<any[]> {
    if (!this.isInitialized || !this.voy || this.chunks.length === 0) return [];

    try {
      const queryEmbedding = await this.generateEmbedding(query);
      
      const results = (this.voy as any).search({
        embedding: queryEmbedding,
        k: limit
      }, limit);

      const neighbors = results.neighbors || [];

      return neighbors.map((neighbor: any) => {
        const chunk = this.chunkMap.get(neighbor.id);
        return {
          ...chunk,
          score: neighbor.score
        };
      }).filter(Boolean);

    } catch (error) {
      console.error('VectorService: Search failed', error);
      return [];
    }
  }

  clearIndex() {
    this.chunks = [];
    this.chunkMap.clear();
    if (this.voy) {
      // In a real scenario, Voy might have a clear method. 
      // Since we use a mock in tests, re-instantiating works.
      this.initialize();
    }
  }

  getStats() {
    return {
      chunkCount: this.chunks.length,
      isInitialized: this.isInitialized,
      modelName: 'nomic-embed-text-v1.5 (LM Studio)',
      usingFallback: false
    };
  }
}

export const vectorService = new VectorService();

if (typeof window !== 'undefined') {
  (window as any).vectorService = vectorService;
}