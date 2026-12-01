import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * A photo's focus point: the part that stays in view when the photo is cropped. Two percentages, across from the left
 * then down from the top, for example "50% 30%". Left empty, the photo stays centred.
 */
const focus = z
	.string()
	.regex(/^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/, 'Write two percentages, for example "50% 30%".')
	.optional();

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

/**
 * Copy for single pages, one entry per page (src/content/pages/<page>.yaml).
 * `metaTitle` and `description` are what search results, browser tabs and link previews show. `metaTitle` is used as
 * written, with no site name added.
 */
const faqPage = defineCollection({
	loader: file("./src/content/pages/faq.yaml"),
	schema: z.object({
		metaTitle: z.string(),
		description: z.string(),
	}),
});

const accessPage = defineCollection({
	loader: file("./src/content/pages/access.yaml"),
	schema: z.object({
		metaTitle: z.string(),
		title: z.string(),
		description: z.string(),
		limitationsTitle: z.string(),
		limitations: z.array(z.object({ title: z.string(), text: z.string() })),
		limitationsClosing: z.string(),
		resourcesButton: z.string(),
		workButton: z.string(),
		adjustmentTitle: z.string(),
		adjustment: z.string(),
	}),
});

const aboutPage = defineCollection({
	loader: file("./src/content/pages/about.yaml"),
	schema: ({ image }) => z.object({
		metaTitle: z.string(),
		description: z.string(),
		lead: z.string(),
		peopleTitle: z.string(),
		peopleIntro: z.string(),
		/**
		 * `portrait` is optional: until one is set, a placeholder box shows. `portraitFocus` is its focus point, and
		 * `portraitMobileFocus` the one on phones, if the crop there needs a different one (see `focus` above).
		 */
		people: z.array(
			z.object({
				name: z.string(),
				bio: z.string(),
				portrait: image().optional(),
				portraitFocus: focus,
				portraitMobileFocus: focus,
			}),
		),
		workTitle: z.string(),
		work: z.string(),
		workUpdated: z.string(),
		/** Leave href empty while the address is unknown: the button links to "#" until then. */
		workButtons: z.array(z.object({ label: z.string(), href: z.string() })),
		rootsTitle: z.string(),
		roots: z.string(),
		lineageLabel: z.string(),
		lineage: z.array(z.object({ name: z.string(), note: z.string() })),
		inspirationsLabel: z.string(),
		inspirations: z.string(),
		deeperTitle: z.string(),
		deeperIntro: z.string(),
		deeper: z.array(z.object({ question: z.string(), answer: z.string() })),
	}),
});

/** A link card or button: leave href empty while the address is unknown (it renders as a placeholder link). */
const link = z.object({ title: z.string(), href: z.string() });
const offer = z.object({ price: z.string(), unit: z.string(), button: z.string(), href: z.string() });

/** Homepage copy (ticket #7). Pricing tiers and their booking links live here too. */
const homePage = defineCollection({
	loader: file("./src/content/pages/home.yaml"),
	schema: z.object({
		description: z.string(),
		tagline: z.string(),
		whatsOnTitle: z.string(),
		firstSessionTitle: z.string(),
		/** The promo card (#10). One switch and one code, shared with the Pricing note. */
		promo: z.object({ show: z.boolean(), label: z.string(), code: z.string() }),
		isThisYouTitle: z.string(),
		isThisYou: z.array(z.string()),
		isThisYouClosing: z.string(),
		comparisonTitle: z.string(),
		/** One row per topic: cosmos first, then wellness as usual. */
		comparison: z.array(z.object({ label: z.string(), cosmos: z.string(), usual: z.string() })),
		testimonialsTitle: z.string(),
		/** In the order shown. Plain text without quote marks; the initial follows each quote. */
		testimonials: z.array(z.object({ quote: z.string(), initial: z.string() })),
		expectTitle: z.string(),
		/** Shown as a list: three columns on desktop, read row by row. */
		expect: z.array(z.string()),
		needTitle: z.string(),
		need: z.string(),
		warningTitle: z.string(),
		warning: z.string(),
		accessCard: link,
		bookCard: link,
		pricingTitle: z.string(),
		dropInLabel: z.string(),
		dropIn: offer,
		/** Shown before the promo code under Drop-in; left out when the promo is off. */
		dropInNote: z.string(),
		membershipLabel: z.string(),
		includesLabel: z.string(),
		includes: z.array(z.string()),
		/** In order: Reduced, Standard, Supporter. */
		tiers: z.array(offer.extend({ name: z.string(), description: z.string() })),
		pricingNotes: z.string(),
		newsletterTitle: z.string(),
		newsletterButton: z.string(),
		/** The Moon mail form (#13, #22). `error` shows when the address is missing or not valid; `success` once Kit
		 * accepts it; `failed` when Kit refuses it or can't be reached. */
		moonMail: z.object({
			title: z.string(),
			intro: z.string(),
			noSpam: z.string(),
			label: z.string(),
			placeholder: z.string(),
			button: z.string(),
			error: z.string(),
			success: z.string(),
			failed: z.string(),
		}),
	}),
});

/**
 * Session types (What's on, ticket #8): one Markdown file each. The body is the description shown in the
 * Session type panel. `name` joins each type to the Junocal feed, so it must match Junocal exactly (ADR 8).
 */
const sessionTypes = defineCollection({
	loader: glob({ pattern: "*.md", base: "./src/content/session-types" }),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			/** Shown in the Schedule's Type column, for example "Movement". */
			type: z.string(),
			order: z.number(),
			frequency: z.string(),
			time: z.string(),
			/** Optional photo. Until one is set, a placeholder box shows. */
			image: image().optional(),
			/** The photo's focus point; `imageMobileFocus` on phones, if the crop there needs a different one. See `focus` above. */
			imageFocus: focus,
			imageMobileFocus: focus,
		}),
});

export const collections = { faq, faqPage, access, accessPage, aboutPage, homePage, sessionTypes };
