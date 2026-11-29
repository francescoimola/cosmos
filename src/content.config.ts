import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * FAQ groups. One Markdown file per group, edited in GitCMS (ADR 10).
 * The body is the optional lead paragraph shown above the questions.
 */
const faq = defineCollection({
	loader: glob({ pattern: "*.md", base: "./src/content/faq" }),
	schema: z.object({
		title: z.string(),
		order: z.number(),
		questions: z.array(
			z.object({
				question: z.string(),
				/** Plain text. Leave a blank line between paragraphs. */
				answer: z.string(),
				/** Optional link name for this question (the part after #). Made from the question if left empty. Changing it breaks old links. */
				linkName: z.string().optional(),
			}),
		),
	}),
});

export const collections = { faq };
