// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// GitHub Pages serves a project site at https://<owner>.github.io/<repo>/.
// The deploy workflow sets SITE and BASE; a custom domain sets BASE=/.
export default defineConfig({
  site: process.env.SITE ?? 'https://eldolor.github.io',
  base: process.env.BASE ?? '/rover-site',
  trailingSlash: 'ignore',
  integrations: [react()],
});
