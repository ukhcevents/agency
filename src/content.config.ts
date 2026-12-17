import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file } from 'astro/loaders';

const shows = defineCollection({
  loader: file('./src/data/shows.json'),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    venue: z.string(),
    image: z.string(),
  }),
});

const releases = defineCollection({
  loader: file('./src/data/releases.json'),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    image: z.string(),
    bandcamp: z.string().url().optional(),
    spotify: z.string().url().optional(),
    rucktion: z.string().url().optional(),
  }),
});

export const collections = { shows, releases };
