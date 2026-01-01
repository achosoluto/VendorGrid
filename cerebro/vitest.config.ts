import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    alias: {
      'voy-search': path.resolve(__dirname, './services/__mocks__/voy-search.ts')
    }
  }
});
