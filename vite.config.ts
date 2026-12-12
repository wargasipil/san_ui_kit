import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

// Library build: ESM only, one module per source file (so apps tree-shake),
// every dependency and peer left external. Types come from tsc (tsconfig.build.json).
// Two entries, matching package.json "exports":
//   dist/index.js        @wargasipil/san-ui-kit
//   dist/theme/index.js  @wargasipil/san-ui-kit/theme (colours without React or Chakra)
const external = [...Object.keys(pkg.peerDependencies), ...Object.keys(pkg.dependencies)];

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: { index: 'src/index.ts', 'theme/index': 'src/theme/index.ts' },
      formats: ['es'],
    },
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    target: 'es2022',
    rollupOptions: {
      external: (id) => external.some((d) => id === d || id.startsWith(`${d}/`)) || id.startsWith('react/'),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});
