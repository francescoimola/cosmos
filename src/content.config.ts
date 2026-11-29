import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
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

/** Copy for single pages, one entry per page (src/content/pages/<page>.yaml). */
const accessPage = defineCollection({
	loader: file("./src/content/pages/access.yaml"),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		limitationsTitle: z.string(),
		limitations: z.array(z.object({ title: z.string(), text: z.string() })),
		limitationsClosing: z.string(),
		principlesButton: z.string(),
		workButton: z.string(),
		adjustmentTitle: z.string(),
		adjustment: z.string(),
	}),
});

export const collections = { faq, access, accessPage };
