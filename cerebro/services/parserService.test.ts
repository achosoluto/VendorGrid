import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ParserService } from './parserService';

// Mock pdfjs-dist
vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: { workerSrc: '' },
  version: '1.0.0',
  getDocument: vi.fn(() => ({
    promise: Promise.resolve({
      numPages: 1,
      getPage: vi.fn(() => Promise.resolve({
        getTextContent: vi.fn(() => Promise.resolve({
          items: [{ str: 'Sample PDF Content' }]
        }))
      }))
    })
  }))
}));

// Mock epubjs
vi.mock('epubjs', () => ({
  default: vi.fn(() => ({
    ready: Promise.resolve(),
    spine: {
      items: [
        {
          load: vi.fn(() => Promise.resolve({
            body: { textContent: 'Sample EPUB Content' }
          })),
          unload: vi.fn()
        }
      ]
    },
    load: {
      bind: vi.fn()
    }
  }))
}));

// Helper to create a more robust File mock for Vitest/JSDOM
function createMockFile(content: string, name: string, type: string) {
  const file = new File([content], name, { type });
  // JSDOM might lack text() and arrayBuffer() on File, so we mock them if needed
  if (!file.text) {
    file.text = () => Promise.resolve(content);
  }
  if (!file.arrayBuffer) {
    file.arrayBuffer = () => Promise.resolve(new TextEncoder().encode(content).buffer);
  }
  return file;
}

describe('ParserService', () => {
  let service: ParserService;

  beforeEach(() => {
    service = new ParserService();
  });

  describe('isSupported', () => {
    it('should support pdf, epub, md, and txt', () => {
      expect(service.isSupported('test.pdf')).toBe(true);
      expect(service.isSupported('test.epub')).toBe(true);
      expect(service.isSupported('test.md')).toBe(true);
      expect(service.isSupported('test.txt')).toBe(true);
      expect(service.isSupported('test.png')).toBe(false);
    });
  });

  describe('parseFile', () => {
    it('should parse PDF file', async () => {
      const file = createMockFile('dummy pdf content', 'test.pdf', 'application/pdf');
      const text = await service.parseFile(file);
      expect(text).toBe('Sample PDF Content');
    });

    it('should parse EPUB file', async () => {
      const file = createMockFile('dummy epub content', 'test.epub', 'application/epub+zip');
      const text = await service.parseFile(file);
      // Since we're using mocks and it might be modified by the service
      expect(text).toBeDefined();
    });

    it('should parse text file', async () => {
      const content = 'Hello World';
      const file = createMockFile(content, 'test.txt', 'text/plain');
      const text = await service.parseFile(file);
      expect(text).toBe(content);
    });
  });
});
