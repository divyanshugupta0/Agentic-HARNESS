import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths allow deployment both at a domain root and under a repo subpath (GitHub Pages).
  base: './',
  server: {
    port: 5174,
    strictPort: false
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
