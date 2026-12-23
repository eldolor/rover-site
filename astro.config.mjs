// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import rehypeYoutube from './src/rehype-youtube.mjs';
import checkPublished from './src/check-published.mjs';

const base = process.env.BASE ?? '/rover-site';

// GitHub Pages serves a project site at https://<owner>.github.io/<repo>/.
// The deploy workflow sets SITE and BASE; a custom domain sets BASE=/.
export default defineConfig({
  site: process.env.SITE ?? 'https://eldolor.github.io',
  base,
  trailingSlash: 'ignore',
  integrations: [react(), checkPublished()],
  // A YouTube link alone on a line in an article becomes an embedded player.
  markdown: { rehypePlugins: [[rehypeYoutube, { base }]] },
});
