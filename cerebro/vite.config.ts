import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/lmstudio-api': {
          target: 'http://172.16.0.46:1234/v1',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/lmstudio-api/, '')
        },
        '/power-api': {
          target: 'http://172.16.0.46:8000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/power-api/, '')
        },
        '/mcp': {
          target: 'http://localhost:8001',
          changeOrigin: true,
          secure: false,
          ws: true
        }
      }
    },
    plugins: [
      react(),
      wasm(),
      topLevelAwait()
    ],
    define: {
      'process.env': JSON.stringify(env),
      'process.env.API_KEY': JSON.stringify(env.VITE_GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.VITE_GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    optimizeDeps: {
      exclude: ['voy-search'],
      include: ['react-virtualized-auto-sizer', 'react-window']
    },
    worker: {
      format: 'es'
    }
  };
});