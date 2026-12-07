import site from "../data/site.json";

/*
 * Rich text from GitCMS (tested in #47): Markdown, with a blank line between paragraphs, links as [text](url) from
 * the toolbar, and bold as **text**. Markdown typed by hand is escaped (\[text]\(url)), and an escaped character
 * shows as written. The site renders paragraphs, links and emphasis only: headings, lists and quotes are
 * flattened to their text (a numbered item keeps its number), and images are dropped.
 */

/** Named link targets editors can use instead of a URL: [text](support-resources). */
const namedLinks: Record<string, string> = {
	"support-resources": site.supportResourcesUrl,
};

export type Segment = { text: string; href?: string; strong?: boolean; em?: boolean };

/** A line's block marker (heading, bullet, quote), which the site doesn't render. Numbers in a list stay as text. */
const BLOCK_MARKER = /^\s{0,3}(?:#{1,6}\s+|[-*+]\s+|>\s?)/;

/** Splits rich text into paragraphs (blank line between them), with block markers flattened. */
export const paragraphs = (text: string) =>
	text
		.split(/\n\s*\n/)
		.map((p) =>
			p
				.split("\n")
				.map((line) => line.replace(BLOCK_MARKER, "").replace(/\\$/, ""))
				.join("\n")
				.trim(),
		)
		.filter(Boolean);

/**
 * The URL for a link target: named links resolve through the site's list, anything else is used as written.
 * The editor's link button may tidy a bare name into an address ("https://support-resources/"), so a named
 * link is recognised in that form too.
 */
export const linkUrl = (target: string) => {
	const name = target.replace(/^https?:\/\//, "").replace(/\/$/, "");
	return (name in namedLinks ? namedLinks[name] : target) || undefined;
};

/** A backslash before punctuation: the character shows as written. */
const ESCAPE = /\\([!-/:-@[-`{-~])/;

/*
 * One pass over a paragraph, leftmost match first. In order: an escaped character, an image (dropped), a link,
 * a bare email address, bold italic, bold, then italic. Escapes come first so escaped brackets never start a link; emails
 * come before italic so an underscore in an address isn't read as emphasis. An address straight after "mailto:"
 * or "/" is part of a link written out as text, so it isn't linked on its own.
 */
const INLINE = new RegExp(
	[
		ESCAPE.source,
		/!\[(?:\\.|[^\]\\])*\]\([^)]*\)/.source,
		/\[((?:\\.|[^\]\\])+)\]\(([^)\s]+)\)/.source,
		/(?<![\w.+\-:/])([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/.source,
		/\*\*\*(?=\S)(.+?)\*\*\*/.source,
		/\*\*(?=\S)(.+?)\*\*|__(?=\S)(.+?)__/.source,
		/\*(?=\S)([^*]+?)\*|(?<![\w\\])_(?=\S)([^_]+?)_(?!\w)/.source,
	].join("|"),
	"g",
);

/**
 * Splits one paragraph into text, links and emphasis. A named link with no URL set yet renders as plain text.
 * A link's words and emphasised words are split again, so bold words can be a link and a link can hold bold words.
 */
export function segments(paragraph: string): Segment[] {
	const out: Segment[] = [];
	const same = (a: Segment, b: Segment) => a.href === b.href && !!a.strong === !!b.strong && !!a.em === !!b.em;
	const push = (segment: Segment) => {
		const previous = out.at(-1);
		if (previous && same(previous, segment)) previous.text += segment.text;
		else if (segment.text) out.push(segment);
	};
	let last = 0;
	for (const match of paragraph.matchAll(INLINE)) {
		push({ text: paragraph.slice(last, match.index) });
		const [whole, escaped, label, target, email, boldItalic, boldStars, boldUnderscores, italicStar, italicUnderscore] =
			match;
		if (escaped) push({ text: escaped });
		else if (whole.startsWith("!")) {
			// An image: dropped.
		} else if (label) {
			const href = linkUrl(target);
			for (const inner of segments(label)) push(href ? { ...inner, href } : inner);
		} else if (email) push({ text: email, href: `mailto:${email}` });
		else if (boldItalic) {
			for (const inner of segments(boldItalic)) push({ ...inner, strong: true, em: true });
		} else if (boldStars ?? boldUnderscores) {
			for (const inner of segments(boldStars ?? boldUnderscores)) push({ ...inner, strong: true });
		} else for (const inner of segments(italicStar ?? italicUnderscore)) push({ ...inner, em: true });
		last = match.index + whole.length;
	}
	push({ text: paragraph.slice(last) });
	return out;
}

/** Groups a paragraph's segments into runs that share a link (or have none), so a link with some bold words stays one link. */
export function runs(paragraph: string) {
	const out: { href?: string; parts: Segment[] }[] = [];
	for (const segment of segments(paragraph)) {
		const previous = out.at(-1);
		if (previous && previous.href === segment.href) previous.parts.push(segment);
		else out.push({ href: segment.href, parts: [segment] });
	}
	return out;
}
