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

/** A backslash before punctuation shows the character as written. */
const unescape = (text: string) => text.replace(/\\([!-/:-@[-`{-~])/g, "$1");

/*
 * One pass over a paragraph, leftmost match first. In order: an escaped character, an image (dropped), a link,
 * a bare email address, bold, then italic. Escapes come first so escaped brackets never start a link; emails
 * come before italic so an underscore in an address isn't read as emphasis. An address straight after "mailto:"
 * or "/" is part of a link written out as text, so it isn't linked on its own.
 */
const INLINE = new RegExp(
	[
		/\\([!-/:-@[-`{-~])/.source,
		/!\[(?:\\.|[^\]\\])*\]\([^)]*\)/.source,
		/\[((?:\\.|[^\]\\])+)\]\(([^)\s]+)\)/.source,
		/(?<![\w.+\-:/])([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/.source,
		/\*\*(?=\S)(.+?)\*\*|__(?=\S)(.+?)__/.source,
		/\*(?=\S)([^*]+?)\*|(?<![\w\\])_(?=\S)([^_]+?)_(?!\w)/.source,
	].join("|"),
	"g",
);

/**
 * Splits one paragraph into text, links and emphasis. A named link with no URL set yet renders as plain text.
 * Emphasis inside a link, or a link inside emphasis, shows as plain text inside the outer one.
 */
export function segments(paragraph: string): Segment[] {
	const out: Segment[] = [];
	const push = (segment: Segment) => {
		const previous = out.at(-1);
		const plain = (s: Segment) => !s.href && !s.strong && !s.em;
		if (previous && plain(previous) && plain(segment)) previous.text += segment.text;
		else if (segment.text) out.push(segment);
	};
	let last = 0;
	for (const m of paragraph.matchAll(INLINE)) {
		push({ text: paragraph.slice(last, m.index) });
		const [whole, escaped, label, target, email, bold, bold2, italic, italic2] = m;
		if (escaped) push({ text: escaped });
		else if (whole.startsWith("!")) {
			// An image: dropped.
		} else if (label) push({ text: unescape(label), href: linkUrl(target) });
		else if (email) push({ text: email, href: `mailto:${email}` });
		else if (bold ?? bold2) push({ text: unescape(bold ?? bold2), strong: true });
		else push({ text: unescape(italic ?? italic2), em: true });
		last = m.index + whole.length;
	}
	push({ text: paragraph.slice(last) });
	return out;
}
