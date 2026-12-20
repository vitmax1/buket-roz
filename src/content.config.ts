import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const bouquets = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/bouquets' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),
    price: z.number(),
    oldPrice: z.number().optional(),
    hue: z.number().default(0),
    badge: z.string().optional(),
    featured: z.boolean().default(false),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    hue: z.number().default(0),
  }),
});

export const collections = { bouquets, posts };
