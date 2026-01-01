import { vi } from 'vitest';

// Mock voy-search to avoid dependency resolution issues in test environment
vi.mock('voy-search', () => {
  return {
    Voy: class {
      add = vi.fn();
      search = vi.fn(() => ({ neighbors: [] }));
    }
  };
});

// Mock @xenova/transformers
vi.mock('@xenova/transformers', () => ({
  pipeline: vi.fn(() => Promise.resolve(vi.fn(() => Promise.resolve({ data: [0.1, 0.2, 0.3] })))),
  env: {
    allowLocalModels: false,
    allowRemoteModels: true,
    remoteHost: 'https://huggingface.co'
  }
}));
