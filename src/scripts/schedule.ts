/**
 * The Schedule (#9, ADR 8, docs/integrations/junocal.md): upcoming sessions fetched live from Junocal's feed.
 * Plain TypeScript, no framework. Junocal owns when; the CMS owns what, joined by exact name (® included).
 * The container ships with a plain Junocal link, replaced only once rendering has succeeded.
 */

export const FEED = "https://junocal.com/api/feeds/cosmos/schedule";
export const FULL_SCHEDULE = "https://junocal.com/cosmos";
export const MAX_SESSIONS = 8;

export interface Session {
	name: string;
	start: Date;
	end: Date | null;
	bookingUrl: string;
}

/** What the CMS knows about a session type, keyed by its Junocal name. Written into the page at build time. */
export interface SessionTypeInfo {
	id: string;
	type: string;
	image?: string;
	/** The image's focus point, "x% y%" (checked by the content schema). */
	focus?: string;
}

const isHttps = (value: unknown) => {
	if (typeof value !== "string") return false;
	try {
		return new URL(value).protocol === "https:";
	} catch {
		return false;
	}
};

/** One feed item in our own shape, or null when it can't be shown safely. Everything else reads only this. */
export const normalize = (raw: unknown): Session | null => {
	if (!raw || typeof raw !== "object") return null;
	const item = raw as Record<string, unknown>;
	const start = new Date(String(item.startsAt));
	const end = new Date(String(item.endsAt));
	if (typeof item.name !== "string" || !item.name.trim() || Number.isNaN(start.getTime()) || !isHttps(item.bookingUrl)) return null;
	return {
		name: item.name,
		start,
		end: item.endsAt && !Number.isNaN(end.getTime()) ? end : null,
		bookingUrl: item.bookingUrl as string,
	};
};

/** Sessions not yet started, in date order, at most `limit`. */
export const upcoming = (sessions: (Session | null)[], now: Date, limit = MAX_SESSIONS): Session[] =>
	sessions
		.filter((s): s is Session => s !== null && s.start > now)
		.sort((a, b) => a.start.getTime() - b.start.getTime())
		.slice(0, limit);

export const minutes = (s: Session) => (s.end ? Math.round((s.end.getTime() - s.start.getTime()) / 60000) : null);

/** "Tue 5 January", in the feed's timezone. */
export const formatDate = (date: Date, timeZone: string) => {
	const parts = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone }).formatToParts(date);
	const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
	return `${part("weekday")} ${part("day")} ${part("month")}`;
};

/** "7pm" or "8.15pm", in the feed's timezone. */
export const formatTime = (date: Date, timeZone: string) => {
	const parts = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone }).formatToParts(date);
	const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
	const minute = part("minute");
	const period = part("dayPeriod").replace(/\W/g, "").toLowerCase();
	return `${part("hour")}${minute === "00" ? "" : `.${minute}`}${period}`;
};

/** Every page of the feed (`next` is null today; follow it if Junocal starts paginating). */
export const load = async (feed = FEED) => {
	let url: string | null = feed;
	let timezone = "Europe/London";
	const items: unknown[] = [];
	for (let page = 0; url && page < 20; page++) {
		const res: Response = await fetch(url);
		if (!res.ok) throw new Error(`Feed returned ${res.status}`);
		const data: { timezone?: unknown; classes?: unknown; next?: unknown } = await res.json();
		if (!Array.isArray(data?.classes)) throw new Error("Unexpected feed format");
		if (typeof data.timezone === "string") timezone = data.timezone;
		items.push(...data.classes);
		url = typeof data.next === "string" ? new URL(data.next, feed).href : null;
	}
	return { timezone, sessions: items.map(normalize) };
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text?: string) => {
	const node = document.createElement(tag);
	for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
	if (text !== undefined) node.textContent = text;
	return node;
};

/**
 * The Schedule as a table. Explicit roles keep it a table for screen readers when the mobile layout
 * changes the cells' display. A known session type's name opens its Session type panel (#18); a session with no
 * CMS entry shows its feed name without a link.
 */
export const render = (sessions: Session[], timezone: string, types: Record<string, SessionTypeInfo>, arrow: string) => {
	const table = el("table", { class: "schedule__table", role: "table", "aria-label": "Upcoming sessions" });
	const head = el("thead", { role: "rowgroup" });
	const headRow = el("tr", { class: "schedule__head", role: "row" });
	// The image column is decorative, so its header cell is empty; the Book column's header is for screen readers only.
	headRow.append(el("td", { class: "schedule__image-cell", role: "cell" }));
	for (const [label, cls] of [
		["Session", "schedule__name"],
		["Date", "schedule__date"],
		["Time", "schedule__time"],
		["Duration", "schedule__duration"],
		["Type", "schedule__type"],
	]) {
		headRow.append(el("th", { scope: "col", role: "columnheader", class: cls }, label));
	}
	const bookHeader = el("th", { scope: "col", role: "columnheader", class: "schedule__book" });
	bookHeader.append(el("span", { class: "visually-hidden" }, "Booking"));
	headRow.append(bookHeader);
	head.append(headRow);
	const body = el("tbody", { role: "rowgroup" });
	for (const s of sessions) {
		const info = types[s.name];
		const date = formatDate(s.start, timezone);
		const row = el("tr", { class: "schedule__row", role: "row" });

		const imageCell = el("td", { class: "schedule__image-cell", role: "cell" });
		imageCell.append(info?.image ? el("img", { class: "schedule__image", src: info.image, alt: "", loading: "lazy", style: `object-position: ${info.focus ?? "50% 50%"}` }) : el("span", { class: "schedule__image" }));

		const nameCell = el("td", { class: "schedule__name", role: "cell" });
		if (info) nameCell.append(el("a", { href: `#about-${info.id}` }, s.name));
		else nameCell.textContent = s.name;

		const duration = minutes(s);
		const book = el("a", { class: "schedule__book-link", href: s.bookingUrl }, "Book");
		book.append(el("span", { class: "visually-hidden" }, ` ${s.name}, ${date}`));
		book.insertAdjacentHTML("beforeend", arrow);
		const bookCell = el("td", { class: "schedule__book", role: "cell" });
		bookCell.append(book);

		row.append(
			imageCell,
			nameCell,
			el("td", { class: "schedule__date", role: "cell" }, date),
			el("td", { class: "schedule__time", role: "cell" }, formatTime(s.start, timezone)),
			el("td", { class: "schedule__duration", role: "cell" }, duration ? `${duration} min` : ""),
			el("td", { class: "schedule__type", role: "cell" }, info?.type ?? ""),
			bookCell,
		);
		body.append(row);
	}
	table.append(head, body);
	const full = el("a", { class: "schedule__full", href: FULL_SCHEDULE }, "Full schedule");
	return [table, full];
};

/** Fetches, renders and swaps out the fallback. On any failure the fallback stays and nothing else changes. */
export const mount = async (container: HTMLElement) => {
	try {
		const types = JSON.parse(container.querySelector("script[type='application/json']")?.textContent ?? "{}");
		const arrow = container.querySelector("template")?.innerHTML ?? "";
		const { timezone, sessions } = await load(container.dataset.feed || FEED);
		const list = upcoming(sessions, new Date());
		if (!list.length) throw new Error("No upcoming sessions");
		container.querySelector(".schedule__fallback")?.replaceWith(...render(list, timezone, types, arrow));
		container.dataset.state = "ready";
	} catch (err) {
		container.dataset.state = "fallback";
		console.warn("Junocal schedule unavailable, showing the fallback link:", err);
	}
};
