import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { photoNames } from "./data/photos";

const services = defineCollection({
  loader: glob({ base: "./src/content/services", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(), // page heading
    label: z.string(), // short name for menus and cards
    seoTitle: z.string(),
    description: z.string(), // meta description
    summary: z.string(), // one line in lists and under the heading
    photo: z.enum(photoNames).optional(), // a name from src/data/photos.ts
    problem: z.boolean().default(false), // true for claim problems rather than types of damage
    order: z.number().default(100),
  }),
});

// Who we help
const clients = defineCollection({
  loader: glob({ base: "./src/content/clients", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
    label: z.string(),
    description: z.string(),
    summary: z.string(),
    photo: z.enum(photoNames).optional(),
    order: z.number().default(100),
  }),
});

const areas = defineCollection({
  loader: glob({ base: "./src/content/areas", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(), // e.g. "Dublin"
    description: z.string(),
    summary: z.string(),
    photo: z.enum(photoNames).optional(),
    order: z.number().default(100),
  }),
});

const guides = defineCollection({
  loader: glob({ base: "./src/content/guides", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    summary: z.string(), // the direct answer, shown at the top of the guide
    short: z.string(), // a few words for the home page list
    photo: z.enum(photoNames).optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    order: z.number().default(100),
    draft: z.boolean().default(false),
  }),
});

export const collections = { services, clients, areas, guides };
