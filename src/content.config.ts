import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    topic: z.enum(['Sécurité', 'IA', 'Outils']),
    date: z.coerce.date(),
    // Position in the list for articles published on the same day
    order: z.number().default(0),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
