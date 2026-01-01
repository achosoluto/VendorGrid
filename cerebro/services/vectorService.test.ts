import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VectorService } from './vectorService';

// Mock fetch globally for the test
global.fetch = vi.fn();

describe('VectorService', () => {
  let service: VectorService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new VectorService();
    
    // Mock successful embedding response
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [{ embedding: [0.1, 0.2, 0.3] }]
      })
    });
  });

  describe('initialize', () => {
    it('should initialize the service successfully', async () => {
      await service.initialize();
      expect(service).toBeDefined();
    });
  });

  describe('generateEmbedding', () => {
    it('should generate an embedding for given text', async () => {
      const embedding = await service.generateEmbedding('test text');
      expect(embedding).toEqual([0.1, 0.2, 0.3]);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('embeddings'),
        expect.any(Object)
      );
    });
  });

  describe('chunkText', () => {
    it('should chunk text into smaller pieces', () => {
      const text = 'This is a long text that should be chunked into smaller pieces for indexing.';
      // Using any cast to access private method for testing
      const chunks = (service as any).chunkText(text, 20, 5);
      expect(chunks.length).toBeGreaterThan(1);
      expect(chunks[0]).toContain('This is a long');
    });
  });

  describe('indexDocument', () => {
    it('should index document chunks', async () => {
      await service.initialize();
      await service.indexDocument(1, 'This is test content for indexing.', 'test.txt', 1);
      
      // Check that voy.add was called
      expect((service as any).voy.add).toHaveBeenCalled();
    });
  });

  describe('search', () => {
    it('should perform semantic search and return relevant results', async () => {
      await service.initialize();
      
      // Setup mock return for this specific test
      (service as any).voy.search.mockReturnValue({
        neighbors: [
          { id: '1-0', score: 0.9 }
        ]
      });

      // Index some content first
      await service.indexDocument(1, 'The quick brown fox jumps over the lazy dog. This is about animals.', 'animals.txt', 1);

      const results = await service.search('fox jumps');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('text');
      expect(results[0].text).toContain('quick brown fox');
    });

    it('should return empty array if no results', async () => {
      await service.initialize();
      (service as any).voy.search.mockReturnValue({ neighbors: [] });
      
      const results = await service.search('unrelated query');
      expect(results).toEqual([]);
    });
  });

  describe('clearIndex', () => {
    it('should clear the vector index', async () => {
      await service.initialize();
      // Add a chunk first to verify clearing
      await service.indexDocument(1, 'Test content', 'test.txt', 1);
      expect((service as any).chunks.length).toBeGreaterThan(0);
      
      service.clearIndex();
      // Re-initialize is called inside clearIndex in our implementation
      expect((service as any).voy).toBeDefined();
      expect((service as any).chunks.length).toBe(0);
      expect((service as any).chunkMap.size).toBe(0);
    });
  });
});
