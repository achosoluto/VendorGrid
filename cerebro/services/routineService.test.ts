import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { RoutineService } from './routineService';
import { toolService } from './toolService';
import { omniDriveService } from './omniDriveService';
import { getLLMService } from './llm/index';
import { LLMService } from './llm/types';

// Mock the dependencies
vi.mock('./toolService', () => ({
  toolService: {
    executeMCPTool: vi.fn()
  }
}));

vi.mock('./omniDriveService', () => ({
  omniDriveService: {
    getSubstrates: vi.fn(),
    writeFile: vi.fn(),
    scanSubstrate: vi.fn()
  }
}));

vi.mock('./llm/index', () => ({
  getLLMService: vi.fn()
}));

describe('RoutineService', () => {
  let routineService: RoutineService;
  let mockToolService: any;
  let mockOmniDriveService: any;
  let mockLLMService: any;

 beforeEach(() => {
    // Create new instance to ensure clean state
    routineService = new (RoutineService as any)();
    mockToolService = vi.mocked(toolService);
    mockOmniDriveService = vi.mocked(omniDriveService);
    mockLLMService = {
      streamResponse: vi.fn()
    };
    
    // Mock the LLM service
    vi.mocked(getLLMService).mockReturnValue(mockLLMService as any);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('runResearchRoutine', () => {
    it('should execute the complete research routine with progress updates', async () => {
      const topic = 'test topic';
      const mockProgressCallback = vi.fn();
      
      // Mock substrates
      vi.mocked(mockOmniDriveService.getSubstrates).mockResolvedValue([
        { id: 1, name: 'test-substrate', handle: {} as any, lastSynced: Date.now() }
      ]);
      
      // Mock tool service responses
      vi.mocked(mockToolService.executeMCPTool)
        .mockResolvedValueOnce({ // context7 response
          results: [{ title: 'Test Doc', content: 'Test content' }]
        })
        .mockResolvedValueOnce({ status: 'navigated' }) // playwright navigate
        .mockResolvedValueOnce({ content: 'Web content' }); // playwright snapshot
      
      // Mock LLM synthesis
      const mockSynthesizedContent = '# Test Research\n\nFindings and insights';
      vi.mocked(mockLLMService.streamResponse).mockImplementation(async (_, onChunk) => {
        onChunk(mockSynthesizedContent);
      });

      const result = await routineService.runResearchRoutine(topic, mockProgressCallback);

      // Verify progress updates were called
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Initializing Routine...');
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Gathering data from external sources...');
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Querying context7 for documentation...');
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Scraping web resources via Playwright...');
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Synthesizing findings...');
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Persisting to knowledge base...');
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Updating RAG database...');
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Research complete.');

      // Verify the result
      expect(result).toBe(mockSynthesizedContent);
    });

    it('should handle errors during the research routine', async () => {
      const topic = 'test topic';
      const mockProgressCallback = vi.fn();
      
      // Mock substrates
      vi.mocked(mockOmniDriveService.getSubstrates).mockResolvedValue([
        { id: 1, name: 'test-substrate', handle: {} as any, lastSynced: Date.now() }
      ]);
      
      // Mock an error that occurs outside the try-catch blocks in gatherData
      // For example, if toolService.executeMCPTool throws an error that isn't caught properly
      // Actually, looking at the implementation, all tool calls are caught in try-catch blocks
      // So the only way to make the routine fail during gathering is if something else throws
      // Let's simulate an unexpected error in the tool service that propagates up
      vi.mocked(mockToolService.executeMCPTool).mockRejectedValueOnce(new Error('Unexpected network error'));

      // We need to make sure the first call throws the error, but we need to account for 
      // the fact that gatherData catches errors in try-catch blocks.
      // Looking more carefully at the implementation, it seems gatherData won't throw errors
      // but will return error objects instead. So the only way runResearchRoutine can fail
      // is if persistToSubstrate or reindexSubstrate fails.
      
      // Actually, let me look at this differently. The only way runResearchRoutine will fail
      // after gatherData is if persistToSubstrate fails (no substrate) or if synthesizeData fails
      // Let me mock the LLM service to throw an error during synthesis
      vi.mocked(mockLLMService.streamResponse).mockRejectedValue(new Error('LLM synthesis failed'));

      await expect(routineService.runResearchRoutine(topic, mockProgressCallback))
        .rejects.toThrow('LLM synthesis failed');
      
      // Verify error progress was called
      expect(mockProgressCallback).toHaveBeenCalledWith('[RESEARCH] Error occurred during research.');
    });

    it('should handle errors when no substrate is mounted', async () => {
      const topic = 'test topic';
      const mockProgressCallback = vi.fn();
      
      // Mock empty substrates
      vi.mocked(mockOmniDriveService.getSubstrates).mockResolvedValue([]);
      
      // Mock tool service responses to complete the gathering steps
      vi.mocked(mockToolService.executeMCPTool)
        .mockResolvedValueOnce({ results: [{ title: 'Test Doc', content: 'Test content' }] })
        .mockResolvedValueOnce({ status: 'navigated' })
        .mockResolvedValueOnce({ content: 'Web content' });
      
      // Mock LLM synthesis
      const mockSynthesizedContent = '# Test Research\n\nFindings and insights';
      vi.mocked(mockLLMService.streamResponse).mockImplementation(async (_, onChunk) => {
        onChunk(mockSynthesizedContent);
      });

      await expect(routineService.runResearchRoutine(topic, mockProgressCallback))
        .rejects.toThrow('No substrate mounted. Please mount a substrate first.');
    });
  });

  describe('gatherData', () => {
    it('should gather data from context7 and playwright tools', async () => {
      const topic = 'test topic';
      const mockProgressCallback = vi.fn();
      
      // Mock tool service responses
      const mockContext7Result = { results: [{ title: 'Test Doc', content: 'Test content' }] };
      const mockPlaywrightNavigateResult = { status: 'navigated' };
      const mockPlaywrightSnapshotResult = { content: 'Web content' };
      
      vi.mocked(mockToolService.executeMCPTool)
        .mockResolvedValueOnce(mockContext7Result) // context7 response
        .mockResolvedValueOnce(mockPlaywrightNavigateResult) // playwright navigate
        .mockResolvedValueOnce(mockPlaywrightSnapshotResult); // playwright snapshot

      // @ts-ignore - accessing private method for testing
      const result = await routineService.gatherData(topic, mockProgressCallback);

      expect(result).toEqual({
        context7: mockContext7Result,
        playwright: mockPlaywrightSnapshotResult
      });
      
      expect(mockToolService.executeMCPTool).toHaveBeenNthCalledWith(1, 'context7', 'query-docs', {
        query: `Documentation and examples for ${topic}`,
        libraryId: '/unknown/library'
      });
      
      expect(mockToolService.executeMCPTool).toHaveBeenNthCalledWith(2, 'playwright', 'navigate', {
        url: `https://example.com/search?q=${encodeURIComponent(topic)}`
      });
      
      expect(mockToolService.executeMCPTool).toHaveBeenNthCalledWith(3, 'playwright', 'snapshot', {});
    });

    it('should handle errors when context7 tool fails', async () => {
      const topic = 'test topic';
      const mockProgressCallback = vi.fn();
      
      // Mock context7 error
      vi.mocked(mockToolService.executeMCPTool)
        .mockRejectedValueOnce(new Error('Context7 error'))
        .mockResolvedValueOnce({ status: 'navigated' }) // playwright navigate
        .mockResolvedValueOnce({ content: 'Web content' }); // playwright snapshot

      // @ts-ignore - accessing private method for testing
      const result = await routineService.gatherData(topic, mockProgressCallback);

      expect(result).toEqual({
        context7: { error: 'Failed to query context7' },
        playwright: { content: 'Web content' }
      });
    });

    it('should handle errors when playwright tool fails', async () => {
      const topic = 'test topic';
      const mockProgressCallback = vi.fn();
      
      // Mock playwright error
      vi.mocked(mockToolService.executeMCPTool)
        .mockResolvedValueOnce({ results: [{ title: 'Test Doc', content: 'Test content' }] }) // context7 response
        .mockRejectedValueOnce(new Error('Playwright error')); // playwright error

      // @ts-ignore - accessing private method for testing
      const result = await routineService.gatherData(topic, mockProgressCallback);

      expect(result).toEqual({
        context7: { results: [{ title: 'Test Doc', content: 'Test content' }] },
        playwright: { error: 'Failed to scrape web resources' }
      });
    });
  });

  describe('synthesizeData', () => {
    it('should synthesize data using LLM service', async () => {
      const topic = 'test topic';
      const mockData = { context7: { results: [{ content: 'Test content' }] } };
      
      const expectedPrompt = expect.stringContaining(topic);
      const mockSynthesizedContent = '# Synthesized Content\n\nFindings and insights';
      vi.mocked(mockLLMService.streamResponse).mockImplementation(async (messages, onChunk) => {
        onChunk(mockSynthesizedContent);
      });

      // @ts-ignore - accessing private method for testing
      const result = await routineService.synthesizeData(topic, mockData);

      expect(vi.mocked(getLLMService)).toHaveBeenCalledWith('gemini');
      expect(mockLLMService.streamResponse).toHaveBeenCalledWith(
        expect.arrayContaining([
          { role: 'user', text: expectedPrompt }
        ]),
        expect.any(Function),
        expect.objectContaining({
          vramUsed: 0,
          vramTotal: 24.0,
          gpuPower: 0,
          gpuTemp: 0,
          activeModel: null,
          timestamp: expect.any(Number),
          isSimulated: true
        })
      );
      expect(result).toBe(mockSynthesizedContent);
    });

    it('should return error message when synthesis fails', async () => {
      const topic = 'test topic';
      const mockData = { context7: { results: [{ content: 'Test content' }] } };
      
      // Mock empty response
      vi.mocked(mockLLMService.streamResponse).mockImplementation(async (_, onChunk) => {
        // Don't call onChunk to simulate failure
      });

      // @ts-ignore - accessing private method for testing
      const result = await routineService.synthesizeData(topic, mockData);

      expect(result).toBe('Synthesis failed - no content generated');
    });
  });

  describe('persistToSubstrate', () => {
    it('should write file to substrate with correct filename', async () => {
      const topic = 'test topic';
      const content = '# Test Content\nFindings';
      
      // Mock substrates
      vi.mocked(mockOmniDriveService.getSubstrates).mockResolvedValue([
        { id: 1, name: 'test-substrate', handle: {} as any, lastSynced: Date.now() }
      ]);
      
      await routineService['persistToSubstrate'](topic, content);

      const expectedFilename = expect.stringContaining(`Research_test_topic_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`);
      expect(mockOmniDriveService.writeFile).toHaveBeenCalledWith('1', expectedFilename, content);
    });

    it('should sanitize topic for filename', async () => {
      const topic = 'test-topic with/special@chars!';
      const content = '# Test Content\nFindings';
      
      // Mock substrates
      vi.mocked(mockOmniDriveService.getSubstrates).mockResolvedValue([
        { id: 1, name: 'test-substrate', handle: {} as any, lastSynced: Date.now() }
      ]);
      
      await routineService['persistToSubstrate'](topic, content);

      // The sanitize function in the generateFilename method replaces non-alphanumeric characters with underscores
      // Looking at the implementation: topic.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
      // So "test-topic with/special@chars!" becomes "testtopic withspecialchars" then "testtopic_withspecialchars"
      const expectedFilename = expect.stringMatching(/^Research_testtopic_withspecialchars_\d{8}\.md$/);
      expect(mockOmniDriveService.writeFile).toHaveBeenCalledWith('1', expectedFilename, content);
    });
  });

  describe('reindexSubstrate', () => {
    it('should scan substrate when substrates exist', async () => {
      const mockSubstrate = { id: 1, name: 'test-substrate', handle: {} as any, lastSynced: Date.now() };
      vi.mocked(mockOmniDriveService.getSubstrates).mockResolvedValue([mockSubstrate]);

      await routineService['reindexSubstrate']();

      expect(mockOmniDriveService.scanSubstrate).toHaveBeenCalledWith(mockSubstrate);
    });

    it('should not scan substrate when no substrates exist', async () => {
      vi.mocked(mockOmniDriveService.getSubstrates).mockResolvedValue([]);

      await routineService['reindexSubstrate']();

      expect(mockOmniDriveService.scanSubstrate).not.toHaveBeenCalled();
    });
  });

  describe('generateFilename', () => {
    it('should generate correct filename with sanitized topic and date', () => {
      const topic = 'test topic';
      const result = routineService['generateFilename'](topic);
      
      const expectedPattern = /^Research_test_topic_\d{8}\.md$/;
      expect(result).toMatch(expectedPattern);
    });

    it('should sanitize special characters in topic', () => {
      const topic = 'test-topic with/special@chars!';
      const result = routineService['generateFilename'](topic);
      
      // Looking at the implementation in routineService.ts line 158:
      // const sanitizedTopic = topic.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
      // This replaces non-alphanumeric characters (except spaces) with empty string, then spaces with underscores
      // So "test-topic with/special@chars!" becomes "testtopic withspecialchars" then "testtopic_withspecialchars"
      const expectedPattern = /^Research_testtopic_withspecialchars_\d{8}\.md$/;
      expect(result).toMatch(expectedPattern);
    });
  });
});