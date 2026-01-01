import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RAGService } from './ragService';

// Mock vectorService
vi.mock('./vectorService', () => ({
  vectorService: {
    search: vi.fn(),
    initialize: vi.fn()
  }
}));

describe('RAGService', () => {
  let service: RAGService;

  beforeEach(() => {
    service = new RAGService();
  });

  describe('getAugmentedContext', () => {
    it('should retrieve and format context correctly', async () => {
      const mockResults = [
        { title: 'Document1.txt', text: 'This is relevant content from document 1.', score: 0.9 },
        { title: 'Document2.txt', text: 'Additional context from document 2.', score: 0.8 }
      ];

      const { vectorService } = await import('./vectorService');
      vectorService.search.mockResolvedValue(mockResults);

      const result = await service.getAugmentedContext('test query');

      expect(result.contextBlock).toContain('<CONTEXT_RESOURCES>');
      expect(result.contextBlock).toContain('Document1.txt');
      expect(result.contextBlock).toContain('This is relevant content');
      expect(result.sources).toHaveLength(2);
      expect(result.sources[0].title).toBe('Document1.txt');
    });

    it('should return empty result when no search results', async () => {
      const { vectorService } = await import('./vectorService');
      vectorService.search.mockResolvedValue([]);

      const result = await service.getAugmentedContext('unrelated query');

      expect(result.contextBlock).toBe('');
      expect(result.sources).toEqual([]);
    });

    it('should handle search errors gracefully', async () => {
      const { vectorService } = await import('./vectorService');
      vectorService.search.mockRejectedValue(new Error('Search failed'));

      const result = await service.getAugmentedContext('query');

      expect(result.contextBlock).toBe('');
      expect(result.sources).toEqual([]);
    });
  });

  describe('augmentSystemPrompt', () => {
    it('should augment system prompt with context', () => {
      const basePrompt = 'You are an AI assistant.';
      const contextBlock = '\n<CONTEXT_RESOURCES>\n[RESOURCE 1: test.txt]\nRelevant info\n</CONTEXT_RESOURCES>\n';

      const augmented = service.augmentSystemPrompt(basePrompt, contextBlock);

      expect(augmented).toContain(basePrompt);
      expect(augmented).toContain('Use the following context');
      expect(augmented).toContain(contextBlock);
    });

    it('should return base prompt if no context', () => {
      const basePrompt = 'You are an AI assistant.';
      const augmented = service.augmentSystemPrompt(basePrompt, '');

      expect(augmented).toBe(basePrompt);
    });
  });

  describe('checkHealth', () => {
    it('should return true if vectorService initializes', async () => {
      const { vectorService } = await import('./vectorService');
      vectorService.initialize.mockResolvedValue();

      const healthy = await service.checkHealth();

      expect(healthy).toBe(true);
    });

    it('should return false if vectorService fails to initialize', async () => {
      const { vectorService } = await import('./vectorService');
      vectorService.initialize.mockRejectedValue(new Error('Init failed'));

      const healthy = await service.checkHealth();

      expect(healthy).toBe(false);
    });
  });
});