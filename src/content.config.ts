import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * A group of questions and answers. One Markdown file per group, edited in GitCMS (ADR 10).
 * The body is the optional lead paragraph shown above the questions.
 */
const questionGroup = z.object({
	title: z.string(),
	order: z.number(),
	questions: z.array(
		z.object({
			question: z.string(),
			/**
			 * Plain text. Leave a blank line between paragraphs. Email addresses become links.
			 * Links: [text](https://…). [text](support-resources) links to the support resources page set in site settings.
			 */
			answer: z.string(),
			/** Optional link name for this question (the part after #). Made from the question if left empty. Changing it breaks old links. */
			linkName: z.string().optional(),
		}),
	),
});

/** FAQ page groups. */
const faq = defineCollection({
	loader: glob({ pattern: "*.md", base: "./src/content/faq" }),
	schema: questionGroup,
});

/** Access page groups (ticket #5). */
const access = defineCollection({
	loader: glob({ pattern: "*.md", base: "./src/content/access" }),
	schema: questionGroup,
});

export const collections = { faq, access };
