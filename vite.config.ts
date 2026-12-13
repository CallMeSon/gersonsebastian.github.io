import { defineConfig } from 'vite';

// base './' so the build works on GitHub Pages project paths and any static host.
export default defineConfig({
  base: './',
  build: { target: 'es2022', cssMinify: true },
});
