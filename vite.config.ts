import { defineConfig, type Plugin } from 'vite';

// Preload the above-the-fold latin font files (hashed by Vite) so the masthead doesn't reflow on font swap.
const PRELOAD_FONTS = [
  /bricolage-grotesque-latin-wdth-normal-.*\.woff2$/,
  /instrument-serif-latin-400-normal-.*\.woff2$/,
  /jetbrains-mono-latin-wght-normal-.*\.woff2$/,
];
function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => PRELOAD_FONTS.some((re) => re.test(f)));
        return files.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', href: `./${f}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head' as const,
        }));
      },
    },
  };
}

// base './' so the build works on GitHub Pages project paths and any static host.
export default defineConfig({
  base: './',
  build: { target: 'es2022', cssMinify: true },
  plugins: [preloadFonts()],
});
