import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import topics from './content/topics.json';
import { groups } from './config';

const url = z.string().url();
const publications = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/publications' }),
  schema: z.object({
    title: z.string().min(1),
    authors: z.array(z.string().min(1)).min(1),
    year: z.number().int(),
    venue: z.string().min(1),
    doi: z.string(),
    topics: z.array(z.string().refine(id => topics.some(t => t.id === id))).min(1),
    links: z.record(url),
    featured: z.boolean(),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/team' }),
  schema: ({ image }) => z.object({
    name: z.string().min(1),
    group: z.enum(groups),
    order: z.number().int().positive().default(100),
    department: z.string().optional(),
    role: z.string().min(1),
    institution: z.string().optional(),
    avatar: image().optional(),
    email: z.string().email().optional(),
    website: url.startsWith('https://sheffield.ac.uk/').optional(),
    googleScholar: url.regex(/^https:\/\/scholar\.google\.com\/citations\?user=[\w-]+(&.*)?$/).optional(),
  }),
});

export const collections = { publications, team };
