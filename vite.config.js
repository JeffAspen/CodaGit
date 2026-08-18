import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { proposalMarkdownPlugin } from './src/vite-plugin-proposal.js';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [proposalMarkdownPlugin(rootDir)],
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 4096,
  },
  server: {
    watch: {
      ignored: ['**/node_modules/**', '**/dist/**'],
    },
  },
});
