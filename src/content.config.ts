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
    draft: z.boolean().default(false),
  }),
});

export const collections = { notebook };
