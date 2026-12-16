import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Lab-notebook articles. Each one is converted from a project write-up
// (a Claude artifact); sourceArtifact keeps the link back to the original.
const notebook = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notebook' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    sourceArtifact: z.string().optional(),
    // A short entry: its full story is on the Articles page of the same slug
    // (the owner, 2026-12-16; STORY-GUIDE.md "Short entries").
    short: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

// Articles: whole-project write-ups in the author's voice, each also posted
// elsewhere (LinkedIn). Not part of the notebook's chapters or reading order.
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    alsoOn: z.object({ name: z.string(), url: z.string().url() }).optional(),
    // TL;DR: two to five short lines shown above the article.
    tldr: z.array(z.string()).min(2).max(5),
    draft: z.boolean().default(false),
  }),
});

export const collections = { notebook, articles };
