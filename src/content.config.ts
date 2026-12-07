import { defineCollection, type SchemaContext } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

/*
 * The content schema. Lauren and Ami edit these files in GitCMS (ADR 10); the GitCMS config in
 * .gitcms/sites/site/ gives each field its label and help text, so keep the two in step.
 * GitCMS can save an emptied field as "", so optional fields read an empty string as unset.
 */

type ImageFn = SchemaContext["image"];

/** An empty string from the editor counts as unset. */
const blank = (value: unknown) => (typeof value === "string" && value.trim() === "" ? undefined : value);

const optionalText = z.preprocess(blank, z.string().optional());

/** A full web address. Anything else fails the build with `error`, a plain message. */
const httpsAddress = (error: string) => z.url({ protocol: /^https$/, error });

/** A booking page or the schedule on Junocal. */
const webAddress = httpsAddress("Write the full web address, starting https://, for example https://junocal.com/cosmos.");
const optionalWebAddress = z.preprocess(blank, webAddress.optional());

/**
 * A photo's focus point: the part that stays in view when the photo is cropped. Two percentages, across from the left
 * then down from the top, for example "50% 30%". The whole line from focalpointgenerator.dev,
 * "object-position: 50% 30%;", works too: the rest is stripped. Left empty, the photo stays centred.
 */
const focus = z.preprocess(
	(value) =>
		typeof value === "string"
			? blank(
					value
						.replace(/^\s*object-position\s*:/i, "")
						.replace(/;\s*$/, "")
						.replace(/\s+/g, " ")
						.trim(),
				)
			: value,
	z
		.string()
		.regex(
			/^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/,
			'Write two percentages, for example "50% 30%", or paste the whole line from focalpointgenerator.dev.',
		)
		.optional(),
);

/** A photo ready to show: the image, its description (alt text) and its focus points. */
export interface Photo {
	src: ImageMetadata;
	alt: string;
	/** The focus point (see `focus`), used on desktop, and on phones too unless `mobileFocus` is set. */
	focus?: string;
	mobileFocus?: string;
}

/**
 * Every photo field: the image with its required description (ADR 5, amended 7 December 2026) and focus points.
 * Build photo fields with this helper only, so a photo can't be added without a description.
 * `optional`: the photo may be left out, and a placeholder box shows until one is set. A description is still
 * required once an image is chosen.
 */
function photo(image: ImageFn): z.ZodType<Photo>;
function photo(image: ImageFn, options: { optional: true }): z.ZodType<Photo | undefined>;
function photo(image: ImageFn, { optional = false } = {}): z.ZodType<Photo | undefined> {
	const fields = z
		.object({
			image: z.preprocess(blank, image().optional()),
			alt: optionalText,
			focus,
			mobileFocus: focus,
		})
		.transform((p, ctx): Photo | undefined => {
			if (!p.image) {
				if (optional) return undefined;
				ctx.addIssue({ code: "custom", path: ["image"], message: "Choose a photo for this place." });
				return z.NEVER;
			}
			if (!p.alt) {
				ctx.addIssue({
					code: "custom",
					path: ["alt"],
					message: "Every photo needs a description (alt text): one short sentence saying what it shows.",
				});
				return z.NEVER;
			}
			return { src: p.image, alt: p.alt.trim(), focus: p.focus, mobileFocus: p.mobileFocus };
		});
	return optional ? fields.optional() : fields;
}

/**
 * Search and sharing, per page: the title and description that search results, browser tabs and link previews
 * show, and the picture a link preview shows. An empty field falls back to the site's defaults. The title is
 * used as written, with no site name added.
 */
const search = (image: ImageFn) =>
	z
		.object({
			title: optionalText,
			description: optionalText,
			image: z.preprocess(blank, image().optional()),
		})
		.default({});

/** One plain line in a list. */
const line = z.object({ text: z.string() });

/**
 * A list with a set number of items (ADR 12). GitCMS can't stop editors adding or removing list items, so a list
 * the layout was designed around fails the build with a plain message naming the field as GitCMS labels it.
 * `exactly`: edit only. `atMost`: edit and remove, but not add. The field's GitCMS help text gives the same rule.
 */
function limitedList<T extends z.ZodType>(item: T, label: string, limit: { exactly: number } | { atMost: number }) {
	return z.array(item).superRefine((items, ctx) => {
		const n = items.length;
		if ("exactly" in limit && n !== limit.exactly) {
			ctx.addIssue({
				code: "custom",
				message: `"${label}" needs exactly ${limit.exactly} items, and it has ${n}. The layout was designed for ${limit.exactly}, so edit the items rather than adding or removing them.`,
			});
		}
		if ("atMost" in limit && n > limit.atMost) {
			ctx.addIssue({
				code: "custom",
				message: `"${label}" can have at most ${limit.atMost} items, and it has ${n}. The layout was designed for up to ${limit.atMost}, so please remove ${n - limit.atMost === 1 ? "the extra one" : `the extra ${n - limit.atMost}`}.`,
			});
		}
	});
}

/** A link card or button: leave href empty while the address is unknown (it renders as a placeholder link). */
const link = z.object({ title: z.string(), href: z.string() });
const offer = z.object({ price: z.string(), unit: z.string(), button: z.string(), href: z.string() });

/**
 * One of the footer's Social links. How many there are is advice in the GitCMS help text, not a check (ADR 12).
 */
const socialLink = z.object({
	label: z.string().trim().min(1, 'Social links: give every link a "Name", for example Instagram.'),
	url: httpsAddress(
		'Social links: write the full "Web address", starting https://, for example https://www.instagram.com/we__are__cosmos.',
	),
});

/**
 * Site settings (src/data/site.json). Other modules import the JSON directly for plain values; this collection
 * checks it and turns the default share image into an image. `name`, the navigation lists and `designerUrl` are
 * locked (not in GitCMS).
 */
const siteSettings = defineCollection({
	loader: file("./src/data/site.json", { parser: (text) => ({ site: JSON.parse(text) }) }),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			defaultTitle: z.string(),
			defaultDescription: z.string(),
			defaultShareImage: image(),
			email: z.email(),
			socialLinks: z.preprocess(blank, z.array(socialLink).default([])),
			termsUrl: z.string(),
			designerUrl: z.string(),
			supportResourcesUrl: z.string(),
			/** The whole schedule on Junocal: "Full schedule", the Schedule fallback and the Session type panel fallback. */
			fullScheduleUrl: webAddress,
			/** The Find support banner on the homepage and the FAQ. The whole banner is one link, so its text has none. */
			findSupport: z.object({ title: z.string(), text: z.string() }),
			/** The footer's invitation, and the link after it that opens an email to `email`. */
			footerPitch: z.object({ text: z.string(), link: z.string() }),
			footerNavigation: z.array(z.object({ label: z.string(), href: z.string() })),
			navigation: z.array(z.object({ label: z.string(), href: z.string() })),
		}),
});

/**
 * One track in the music player. Editors paste Bandcamp's embed code whole; the site only needs the track id in it
 * (`track=1234567890`), which becomes `id`. A code without one, such as a whole album's, fails the build.
 */
const track = z
	.object({ embedCode: z.string(), title: z.string(), artist: z.string() })
	.transform(({ embedCode, title, artist }, ctx) => {
		const id = /\btrack=(\d+)/.exec(embedCode)?.[1];
		if (!id) {
			ctx.addIssue({
				code: "custom",
				path: ["embedCode"],
				message: `Music player, "${title}": there's no track in the "Bandcamp embed code". On Bandcamp, open the page for that one track (not the whole album), choose Share / Embed, and paste the whole embed code.`,
			});
			return z.NEVER;
		}
		return { id, title, artist };
	});

/**
 * The music player, shown on every page: one entry (src/content/music-player/playlist.md) holding the tracks, with
 * the note under the playlist as its body. An entry rather than site data, because GitCMS can only reorder lists in
 * entries. Load it with getPlaylist() in src/lib/collections.ts, which checks there is exactly one.
 * Six tracks at most is advice in the GitCMS help text, not a check (ADR 12).
 */
const musicPlayer = defineCollection({
	loader: glob({ pattern: "*.md", base: "./src/content/music-player" }),
	schema: z.object({ tracks: z.array(track) }),
});

/**
 * A group of questions and answers. One Markdown file per group, edited in GitCMS (ADR 10).
 * The body is the optional lead paragraph shown above the questions.
 * The groups are fixed (ADR 12): load them with getQuestionGroups() in src/lib/collections.ts, which checks the count.
 */
const questionGroup = z.object({
	title: z.string(),
	order: z.number(),
	questions: z.array(
		z.object({
			question: z.string(),
			/** Rich text (Markdown): paragraphs, links and bold. Email addresses become links. See src/lib/answer-text.ts. */
			answer: z.string(),
			/** Optional link name for this question (the part after #). Made from the question if left empty. Locked: not in GitCMS. */
			linkName: optionalText,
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

/* Copy for single pages, one entry per page (src/content/pages/<page>.yaml). Fields named as paragraphs are rich text. */

const faqPage = defineCollection({
	loader: file("./src/content/pages/faq.yaml"),
	schema: ({ image }) =>
		z.object({
			search: search(image),
			title: z.string(),
			/** After the last group: the invitation to email a question. */
			more: z.string(),
			resourcesButton: z.string(),
			accessButton: z.string(),
		}),
});

const accessPage = defineCollection({
	loader: file("./src/content/pages/access.yaml"),
	schema: ({ image }) =>
		z.object({
			search: search(image),
			title: z.string(),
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
	schema: ({ image }) =>
		z.object({
			search: search(image),
			lead: z.string(),
			peopleTitle: z.string(),
			peopleIntro: z.string(),
			people: limitedList(
				z.object({
					name: z.string(),
					bio: z.string(),
					portrait: photo(image, { optional: true }),
				}),
				"People",
				{ exactly: 2 },
			),
			workTitle: z.string(),
			work: z.string(),
			workUpdated: z.string(),
			/** href: a full web address, or a page such as /access/. Empty while unknown: the button links to "#". */
			workButtons: limitedList(z.object({ label: z.string(), href: z.string() }), "Our work: buttons", { exactly: 2 }),
			/**
			 * The three photos by Our work. Desktop shows them in a row inside the section (wide, middle, right); phones
			 * show each on its own between sections: `right` before Our work, `wide` after it, `middle` after Our roots.
			 */
			workPhotos: z.object({ wide: photo(image), middle: photo(image), right: photo(image) }),
			rootsTitle: z.string(),
			roots: z.string(),
			lineageLabel: z.string(),
			lineage: z.array(z.object({ name: z.string(), note: z.string() })),
			inspirationsLabel: z.string(),
			inspirations: z.string(),
			deeperTitle: z.string(),
			deeperIntro: z.string(),
			deeper: limitedList(z.object({ question: z.string(), answer: z.string() }), "Go deeper: questions", {
				atMost: 5,
			}),
		}),
});

/** Homepage copy (ticket #7). Pricing tiers and their booking links live here too. */
const homePage = defineCollection({
	loader: file("./src/content/pages/home.yaml"),
	schema: ({ image }) =>
		z.object({
			search: search(image),
			tagline: z.string(),
			whatsOnTitle: z.string(),
			/** The link shown in the Schedule view until the schedule loads, or if it can't. */
			scheduleFallback: z.string(),
			/** A One-off session in the Schedule: its Type column label, and the tooltip on its name. */
			oneOff: z.object({ label: z.string(), tooltip: z.string() }),
			firstSessionTitle: z.string(),
			/** The promo card (#10). One switch and one code, shared with the Pricing note. */
			promo: z.object({ show: z.boolean(), label: z.string(), code: z.string(), photo: photo(image) }),
			isThisYouTitle: z.string(),
			isThisYou: limitedList(line, "Is this you: lines", { atMost: 5 }),
			isThisYouClosing: z.string(),
			/**
			 * The row of three photos after Is this you. Desktop shows all three there; phones show `left` there and
			 * `middle` and `right` inside What to expect.
			 */
			photoRow: z.object({ left: photo(image), middle: photo(image), right: photo(image) }),
			comparisonTitle: z.string(),
			/** The second column's heading. The first is the cosmos logo. */
			comparisonUsual: z.string(),
			/** One row per topic: cosmos first, then wellness as usual. */
			comparison: limitedList(
				z.object({ label: z.string(), cosmos: z.string(), usual: z.string() }),
				"Comparison: rows",
				{
					exactly: 5,
				},
			),
			testimonialsTitle: z.string(),
			/** In the order shown. Plain text without quote marks; the initial follows each quote. */
			testimonials: z.array(z.object({ quote: z.string(), initial: z.string() })),
			/** The full-width photo between Testimonials and What to expect. */
			mainPhoto: photo(image),
			expectTitle: z.string(),
			/** Shown as a list: three columns on desktop, read row by row. */
			expect: limitedList(line, "What to expect: list", { exactly: 6 }),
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
			includes: z.array(line),
			/** In order: Reduced, Standard, Supporter. */
			tiers: limitedList(offer.extend({ name: z.string(), description: z.string() }), "Membership tiers", {
				exactly: 3,
			}),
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
 * At most three (ADR 12): load them with getSessionTypes() in src/lib/collections.ts, which checks the count.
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
			/** Where the Session type panel's Book button goes. Empty: the full schedule (`fullScheduleUrl`). */
			bookingUrl: optionalWebAddress,
			/** Optional: until one is set, a placeholder box shows. */
			photo: photo(image, { optional: true }),
		}),
});

export const collections = { siteSettings, musicPlayer, faq, faqPage, access, accessPage, aboutPage, homePage, sessionTypes };
