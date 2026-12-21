// @ts-check
import process from 'node:process';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: 'https://mr1upmachine.com',
  integrations: [mdx(), sitemap()],

  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare({
    // The end-to-end tests keep their own local KV, apart from the one `npm start` uses.
    persistState: process.env.KV_STATE_DIR ? { path: process.env.KV_STATE_DIR } : undefined,
  }),
});
