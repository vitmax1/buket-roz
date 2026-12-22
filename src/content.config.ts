import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Четыре коммерческие страницы: строго 25, 51, 75 и 101 роза.
const roseCounts = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/rose-counts' }),
  schema: z.object({
    title: z.string(),
    count: z.coerce.number(),
    seoTitle: z.string(),
    seoDescription: z.string(),
    price: z.number(),
    oldPrice: z.number().optional(),
    hue: z.number().default(0),
    badge: z.string().optional(),
    images: z.array(z.string()).default([]),
    intro: z.string(),
    occasions: z.string(),
    care: z.string(),
    variants: z
      .array(z.object({ name: z.string(), hue: z.number() }))
      .default([]),
    faq: z
      .array(z.object({ question: z.string(), answer: z.string() }))
      .default([]),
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

export const collections = { roseCounts, posts };
