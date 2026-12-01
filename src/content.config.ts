import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const url = z.string().url().or(z.literal('')).optional();

const listings = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/listings' }),
  schema: z.object({
    name: z.string(),
    // Location: state abbreviation or name + city name or slug (must exist in src/data/locations.json)
    state: z.string(),
    city: z.string(),
    // Extra city slugs/names in the same state this business also serves (optional)
    serviceAreas: z.array(z.string()).default([]),
    // Exact Google Business Profile category: gcid ("plumber") or name ("Plumber"). Full list: src/data/gbp-categories.json
    gbpCategory: z.string(),
    // Optional secondary GBP categories
    gbpCategories: z.array(z.string()).default([]),
    // Optional: force the city page group (slug from CATEGORIES). Normally worked out from gbpCategory.
    category: z.string().optional(),
    tags: z.array(z.string()).default([]),
    tier: z.enum(['standard', 'featured', 'exclusive']).default('standard'),
    active: z.boolean().default(true),
    // false = showcase listing built from public info, not yet claimed by the business
    claimed: z.boolean().default(true),
    // date the public info was last checked (unclaimed listings)
    verified: z.string().optional(),
    tagline: z.string().optional(),
    description: z.string(),
    phone: z.string().optional(),
    email: z.string().optional(),
    website: url,
    address: z
      .object({
        street: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zip: z.string().optional(),
      })
      .optional(),
    hours: z.array(z.string()).default([]),
    services: z.array(z.string()).default([]),
    logo: z.string().optional(),
    image: z.string().optional(),
    priceRange: z.string().optional(),
    // Social + entity profiles. These become schema.org "sameAs" links.
    social: z
      .object({
        facebook: url,
        instagram: url,
        x: url,
        linkedin: url,
        youtube: url,
        tiktok: url,
        pinterest: url,
        yelp: url,
        gbp: url, // Google Business Profile / Maps share link
        bbb: url,
        other: z.array(z.string().url()).default([]),
      })
      .default({}),
    // Optional per-listing webhook for auto-posting (overrides global webhooks)
    webhooks: z.array(z.string().url()).default([]),
    joined: z.coerce.date().default(new Date('2026-01-01')),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    listing: z.string(), // listing file name without .json
    title: z.string(),
    date: z.coerce.date(),
    image: z.string().optional(),
    link: z.string().url().optional(),
    cta: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { listings, posts };
