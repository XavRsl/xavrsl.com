import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';

// Static site. Only pages with `prerender = false` (the Diagnostic flash) run as a Netlify function.
// The adapter is left out of `astro dev`: its Netlify emulation applies the strict CSP from
// netlify.toml, which blocks the inline styles Vite uses in development.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site: 'https://xavrsl.com',
  adapter: isDev ? undefined : netlify({ devFeatures: false }),
  build: { inlineStylesheets: 'never' },
});
