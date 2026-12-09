import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const pages = readdirSync(__dirname).filter((f) => f.endsWith('.html'));
// Shared header and footer, inserted at build time so every page is complete HTML without JavaScript.
const partials = (): Plugin => {
  let base = '/';
  return {
    name: 'partials',
    configResolved: (c) => void (base = c.base),
    // 'pre': before Vite collects the page's scripts, styles and images, so the partials' ones are built too.
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace(/<!-- @(\w+) -->/g, (_, name) =>
            readFileSync(resolve(__dirname, 'partials', `${name}.html`), 'utf8'),
          )
          .replaceAll('%BASE%', base),
    },
  };
};
export default defineConfig({
  plugins: [partials()],
  base: process.env.BASE_PATH || '/',
  publicDir: 'public',
  build: {
    sourcemap: false,
    rollupOptions: {
      input: Object.fromEntries(pages.map((f) => [f.replace('.html', ''), resolve(__dirname, f)])),
    },
  },
  test: { environment: 'jsdom' },
});
