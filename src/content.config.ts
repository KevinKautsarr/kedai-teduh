import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const CATEGORIES = ['kopi', 'non-kopi', 'makanan', 'camilan'] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_LABELS: Record<Category, string> = {
  kopi: 'Kopi',
  'non-kopi': 'Non-Kopi',
  makanan: 'Makanan',
  camilan: 'Camilan',
};

const menu = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/menu' }),
  schema: ({ image }) =>
    z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      name: z.string(),
      category: z.enum(CATEGORIES),
      price: z.number().int().positive(),
      description: z.string().max(120),
      image: image(),
      tags: z.array(z.string()).default([]),
      available: z.boolean().default(true),
    }),
});

export const collections = { menu };
