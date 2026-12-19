// La version en simple <script src> : `dist/mdlayout.iife.js`, qui pose le global `mdlayout` (node scripts : `npm run build`).
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  build: {
    outDir: fileURLToPath(new URL('./dist', import.meta.url)),
    emptyOutDir: true,
    lib: {
      entry: fileURLToPath(new URL('./src/browser.js', import.meta.url)),
      name: 'mdlayout',
      formats: ['iife'],
      fileName: () => 'mdlayout.iife.js',
    },
  },
});
