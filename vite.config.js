import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ isSsrBuild }) => ({
  // relative paths in the built page, so the site works from any folder or sub-path it is uploaded to
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // the page is one script and one stylesheet: nothing to preload
    modulePreload: false,
    // One plain script rather than a module, and one stylesheet beside it, so dist/index.html also opens
    // straight from a folder (browsers refuse to load modules from file://). scripts/prerender.mjs
    // finishes the job in the HTML.
    cssCodeSplit: false,
    rolldownOptions: isSsrBuild ? {} : { output: { format: 'iife' } },
  },
}));
