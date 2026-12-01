import site from "../data/site.json";

/** Named link targets editors can use instead of a URL: [text](support-resources). */
const namedLinks: Record<string, string> = {
	"support-resources": site.supportResourcesUrl,
};

type Segment = { text: string; href?: string };

/** Splits answer text into paragraphs (blank line between them). */
export const paragraphs = (text: string) =>
	text
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean);

/** The URL for a link target: named links resolve through the site's list, anything else is used as written. */
export const linkUrl = (target: string) => (target in namedLinks ? namedLinks[target] : target) || undefined;

/** The segment for one match: a bare email becomes a mailto link, anything else is a link. */
const segment = (label: string | undefined, target: string | undefined, email: string | undefined): Segment =>
	email
		? { text: email, href: `mailto:${email}` }
		: { text: label ?? "", href: target ? linkUrl(target) : undefined };

/**
 * Splits one paragraph into text and links: [text](url) links, named links, and bare email addresses.
 * A named link with no URL set yet renders as plain text.
 */
export function segments(paragraph: string): Segment[] {
	const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
	const out: Segment[] = [];
	let last = 0;
	for (const match of paragraph.matchAll(pattern)) {
		if (match.index > last) out.push({ text: paragraph.slice(last, match.index) });
		out.push(segment(match[1], match[2], match[3]));
		last = match.index + match[0].length;
	}
	if (last < paragraph.length) out.push({ text: paragraph.slice(last) });
	return out;
}
