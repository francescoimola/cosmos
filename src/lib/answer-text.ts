import site from "../data/site.json";

/** Named link targets editors can use instead of a URL: [text](support-resources). */
const namedLinks: Record<string, string> = {
	"support-resources": site.supportResourcesUrl,
};

export type Segment = { text: string; href?: string };

/** Splits answer text into paragraphs (blank line between them). */
export const paragraphs = (text: string) =>
	text
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean);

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
		const [, label, target, email] = match;
		if (email) out.push({ text: email, href: `mailto:${email}` });
		else out.push({ text: label, href: (target in namedLinks ? namedLinks[target] : target) || undefined });
		last = match.index + match[0].length;
	}
	if (last < paragraph.length) out.push({ text: paragraph.slice(last) });
	return out;
}
