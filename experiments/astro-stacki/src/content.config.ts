// Typed content for the homepage. Each section of the page is one JSON entry in src/content/home;
// the category router's cards are their own flat collection so Stacki's CMS panel can edit them as
// forms (Stacki documents string/number/boolean/enum/array-of-string/reference/image fields; nested
// arrays of objects, like the other blocks use, are not in its documented field list).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const source = z.object({ type: z.string(), srcset: z.string(), media: z.string().optional() });
const picture = z.object({ sources: z.array(source), src: z.string(), alt: z.string(), width: z.number().optional(), height: z.number().optional() });
const heading = z.object({ level: z.number().int().min(1).max(6), text: z.string(), id: z.string().optional() });
const link = z.object({ label: z.string(), href: z.string() });
const media = z.union([z.object({ image: picture }), z.object({ video: z.string(), poster: picture })]);

const block = z.discriminatedUnion('type', [
  z.object({ type: z.literal('router-marquee'), variant: z.string(), slides: z.array(z.object({
    eyebrow: z.string(), title: z.string(), body: z.string(), primary: link.nullable(), secondary: link.nullable(),
    icon: z.string().optional(), cardLabel: link, image: picture.nullable() })) }),
  z.object({ type: z.literal('rich-content-heading'), classes: z.array(z.string()), eyebrow: z.string().optional(), heading, body: z.array(z.string()) }),
  z.object({ type: z.literal('rich-content-hero'), classes: z.array(z.string()), heading, body: z.array(z.string()), cta: link.extend({ fill: z.enum(['fill', 'outline']) }) }),
  z.object({ type: z.literal('category-router'), classes: z.array(z.string()), cards: z.literal('category-cards') }),
  z.object({ type: z.literal('base-card'), classes: z.array(z.string()), views: z.array(z.object({
    viewport: z.string(),
    copy: z.object({ icon: z.object({ src: z.string(), label: z.string() }).nullable(), heading, body: z.string(), cta: link.nullable() }).nullable(),
    media: media.nullable() })) }),
  z.object({ type: z.literal('news'), classes: z.array(z.string()), icon: z.string(), heading, items: z.array(z.object({
    heading, body: z.string(), link: z.object({ label: z.string(), ariaLabel: z.string(), href: z.string() }) })) }),
  z.object({ type: z.literal('product-card'), icon: z.string(), heading, body: z.string(), href: z.string(), image: picture }),
  z.object({ type: z.literal('testimonial-carousel'), name: z.string(), label: z.string() }),
  z.object({ type: z.literal('testimonial'), classes: z.array(z.string()), quote: heading, name: z.string(), role: z.string(), cta: link.nullable() }),
]);

const home = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/home' }),
  schema: z.object({
    order: z.number(),
    style: z.array(z.string()),
    background: z.union([z.object({ color: z.string() }), z.object({ pictures: z.array(picture) })]).nullable(),
    extra: z.record(z.string(), z.string()).optional(),
    blocks: z.array(block),
  }),
});

const categoryCards = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/category-cards' }),
  schema: z.object({
    /** Position in the router, 1 first. */
    order: z.number().int(),
    /** Product icon (an SVG path). */
    icon: z.string(),
    /** Small label above the title, also the card's link text. */
    eyebrow: z.string(),
    title: z.string(),
    body: z.string(),
    /** Where the card goes. */
    href: z.string(),
    /** Poster image shown before the video plays. */
    poster: z.string(),
    posterLabel: z.string(),
    /** An .mp4 path, or empty for a still card. */
    video: z.string(),
  }),
});

// Build-time test only: synthetic pages (scripts/gen-synthetic.mjs; the folder is gitignored).
const synthetic = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/synthetic' }),
  schema: z.object({ title: z.string(), locale: z.string(), sections: z.array(z.object({
    order: z.number(), style: z.array(z.string()), background: z.any(), extra: z.record(z.string(), z.string()).optional(), blocks: z.array(block) })) }),
});

export const collections = { home, 'category-cards': categoryCards, synthetic };
