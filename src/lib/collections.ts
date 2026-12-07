import { getCollection } from "astro:content";

/*
 * Collections with a set number of entries (ADR 12). GitCMS can't stop editors adding or deleting entries, and a
 * single entry's schema can't count its collection, so the pages load these collections here and the build fails
 * with a plain message when the count is wrong. The GitCMS help text for each collection gives the same rule.
 */

/** Session types, in their What's on order. At most three: What's on is laid out for three. */
export async function getSessionTypes() {
	const types = await getCollection("sessionTypes");
	if (types.length > 3) {
		throw new Error(
			`Session types: there are ${types.length}. The site shows at most three session types, as it was designed for the sessions cosmos launched with. Adding a fourth or more is possible, but it needs layout changes. Please ask Francesco.`,
		);
	}
	return types.sort((a, b) => a.data.order - b.data.order);
}

const groupCounts = {
	faq: { page: "FAQ", count: 4 },
	access: { page: "Access", count: 1 },
} as const;

/** A page's question groups, in order. The groups are fixed: FAQ has four and Access has one. */
export async function getQuestionGroups(collection: keyof typeof groupCounts) {
	const groups = await getCollection(collection);
	const { page, count } = groupCounts[collection];
	if (groups.length !== count) {
		throw new Error(
			`${page} question groups: there are ${groups.length}, and the ${page} page needs exactly ${count}. The groups are fixed, so questions are added and removed inside them. Please put back or remove groups to make ${count}, or ask Francesco.`,
		);
	}
	return groups.sort((a, b) => a.data.order - b.data.order);
}

/** The music player's playlist. There is exactly one, and its tracks are edited inside it. */
export async function getPlaylist() {
	const playlists = await getCollection("musicPlayer");
	const [playlist] = playlists;
	if (!playlist || playlists.length !== 1) {
		throw new Error(
			`Music player: there are ${playlists.length} playlists, and the site needs exactly 1. Change the tracks inside one playlist, rather than adding or deleting playlists. Please put back or remove playlists to make 1, or ask Francesco.`,
		);
	}
	return playlist;
}
