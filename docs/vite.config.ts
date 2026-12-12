/// <reference types="node" />
import mdx from '@mdx-js/rollup';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';
import { defineConfig } from 'vite';

// The docs site: a Vite + React app whose pages are MDX files. It imports
// the kit from its source (src/index.ts) under the package's own name, so
// every example shows the import an app would write, and a change in src/
// shows up in the docs at once.
//
//   npm run docs:dev      dev server on http://127.0.0.1:6100
//   npm run docs:build    static site into docs/dist
//   npm run docs:preview  serves docs/dist on http://127.0.0.1:6107

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  root: here('.'),
  // Relative asset paths and hash routes: the built site works from any
  // folder or sub-path (a static host, GitHub Pages, a file server).
  base: './',
  plugins: [{ enforce: 'pre', ...mdx({ remarkPlugins: [remarkGfm] }) }, react({ include: /\.(mdx|tsx?)$/ })],
  resolve: {
    alias: [
      { find: /^@wargasipil\/san-ui-kit\/theme$/, replacement: here('../src/theme/index.ts') },
      { find: /^@wargasipil\/san-ui-kit$/, replacement: here('../src/index.ts') },
    ],
  },
  server: { host: '127.0.0.1', port: 6100, strictPort: true },
  preview: { host: '127.0.0.1', port: 6107, strictPort: true },
  build: {
    outDir: here('dist'),
    emptyOutDir: true,
    target: 'es2022',
    // The main chunk holds the kit, Chakra and every live example (they render on
    // the pages and in the example frames); the pages themselves load on demand.
    chunkSizeWarningLimit: 1500,
  },
});
