import { z, defineCollection } from "astro:content";

// Case studies: src/content/work/*.md
const workSchema = z.object({
    title: z.string(),
    // One line that states the result.
    summary: z.string(),
    role: z.string(),
    // Only set when the dates are known.
    period: z.string().optional(),
    stack: z.array(z.string()).default([]),
    // Headline figure shown on cards and at the top of the case study, and
    // what it measures. Use a figure that is stated in the case study text.
    metric: z.string().optional(),
    metricLabel: z.string().optional(),
    // Card image on /work/ and the home page: a path under public/, usually the
    // case study's architecture diagram. coverAlt describes it for screen readers.
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    // Group on /work/ and the home page: "AI" is listed first, then "Cloud".
    // Within a group, entries are ordered by `order`.
    area: z.enum(['AI', 'Cloud']),
    order: z.number(),
    draft: z.boolean().default(false),
});

// Posts: src/content/writing/*.{md,mdx}
const writingSchema = z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    badge: z.string().optional(),
    tags: z.array(z.string()).refine(items => new Set(items).size === items.length, {
        message: 'tags must be unique',
    }).optional(),
    draft: z.boolean().default(false),
});

export type WorkSchema = z.infer<typeof workSchema>;
export type WritingSchema = z.infer<typeof writingSchema>;

const workCollection = defineCollection({ type: 'content', schema: workSchema });
// Korean translations of the case studies: src/content/work-ko/*.md, same file names as work/.
const workKoCollection = defineCollection({ type: 'content', schema: workSchema });
const writingCollection = defineCollection({ type: 'content', schema: writingSchema });

export const collections = {
    'work': workCollection,
    'work-ko': workKoCollection,
    'writing': writingCollection,
}
