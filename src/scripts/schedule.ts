/**
 * The Schedule (#9, ADR 8, docs/integrations/junocal.md): upcoming sessions fetched live from Junocal's feed.
 * Plain TypeScript, no framework. Junocal owns when; the CMS owns what, joined by exact name (® included).
 * The container ships with a plain Junocal link, replaced only once rendering has succeeded.
 */

import { newTab } from "../lib/todo-link";
import { tooltip } from "./tooltip";

export const FEED = "https://junocal.com/api/feeds/cosmos/schedule";
const MAX_SESSIONS = 8;

interface Session {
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

const isRecord = (raw: unknown): raw is Record<string, unknown> =>
	typeof raw === "object" && raw !== null;

/** A feed item is named when its name is a non-empty string. */
const named = (item: Record<string, unknown>): item is Record<string, unknown> & { name: string } =>
	typeof item.name === "string" && item.name.trim() !== "";

/** A feed item can be booked when its start parses and its booking URL is https. */
const bookable = (item: Record<string, unknown>, start: Date) =>
	!Number.isNaN(start.getTime()) && isHttps(item.bookingUrl);

/** The session's end, or null when the feed gives none that parses. */
const endOf = (item: Record<string, unknown>): Date | null => {
	if (!item.endsAt) return null;
	const end = new Date(String(item.endsAt));
	return Number.isNaN(end.getTime()) ? null : end;
};

/** One feed item in our own shape, or null when it can't be shown safely. Everything else reads only this. */
const normalize = (raw: unknown): Session | null => {
	if (!isRecord(raw)) return null;
	const start = new Date(String(raw.startsAt));
	if (!named(raw) || !bookable(raw, start)) return null;
	return {
		name: raw.name,
		start,
		end: endOf(raw),
		bookingUrl: raw.bookingUrl as string,
	};
};

/** Sessions not yet started, in date order, at most `limit`. */
const upcoming = (sessions: (Session | null)[], now: Date, limit = MAX_SESSIONS): Session[] =>
	sessions
		.filter((s): s is Session => s !== null && s.start > now)
		.sort((a, b) => a.start.getTime() - b.start.getTime())
		.slice(0, limit);

/** "Tue 5 January", in the feed's timezone. */
const formatDate = (date: Date, timeZone: string) => {
	const parts = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone }).formatToParts(date);
	const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
	return `${part("weekday")} ${part("day")} ${part("month")}`;
};

/** "7pm" or "8.15pm", in the feed's timezone. */
const formatTime = (date: Date, timeZone: string) => {
	const parts = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone }).formatToParts(date);
	const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
	const minute = part("minute");
	const period = part("dayPeriod").replace(/\W/g, "").toLowerCase();
	return `${part("hour")}${minute === "00" ? "" : `.${minute}`}${period}`;
};

/** "7–8.15pm", or "11am–12.15pm" across midday. Just the start when the feed gives no end. */
const formatTimes = ({ start, end }: Session, timeZone: string) => {
	const from = formatTime(start, timeZone);
	if (!end) return from;
	const to = formatTime(end, timeZone);
	// "am" or "pm" is written once when both times share it.
	return `${from.slice(-2) === to.slice(-2) ? from.slice(0, -2) : from}–${to}`;
};

/** One page of the feed, checked for the shape we join on. */
const page = async (url: string) => {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Feed returned ${res.status}`);
	const data: { timezone?: unknown; classes?: unknown; next?: unknown } = await res.json();
	if (!Array.isArray(data?.classes)) throw new Error("Unexpected feed format");
	return data;
};

/** The feed's timezone when it gives one, otherwise what we already have. */
const timezoneOf = (data: { timezone?: unknown }, fallback: string) =>
	typeof data.timezone === "string" ? data.timezone : fallback;

/** The next page's URL, or null (`next` is null today; follow it if Junocal starts paginating). */
const nextOf = (feed: string, data: { next?: unknown }): string | null =>
	typeof data.next === "string" ? new URL(data.next, feed).href : null;

const load = async (feed = FEED) => {
	let url: string | null = feed;
	let timezone = "Europe/London";
	const items: unknown[] = [];
	for (let i = 0; url && i < 20; i++) {
		const data = await page(url);
		timezone = timezoneOf(data, timezone);
		items.push(...(data.classes as unknown[]));
		url = nextOf(feed, data);
	}
	return { timezone, sessions: items.map(normalize) };
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, text?: string) => {
	const node = document.createElement(tag);
	for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
	if (text !== undefined) node.textContent = text;
	return node;
};

/** The table head: an empty decorative cell, the named columns, and a screen-reader-only Book header. */
const head = () => {
	const row = el("tr", { class: "schedule__head", role: "row" });
	// The image column is decorative, so its header cell is empty; the Book column's header is for screen readers only.
	row.append(el("td", { class: "schedule__image-cell", role: "cell" }));
	for (const [label, cls] of [
		["Session", "schedule__name"],
		["Date", "schedule__date"],
		["Time", "schedule__time"],
		["Type", "schedule__type"],
	]) {
		row.append(el("th", { scope: "col", role: "columnheader", class: cls }, label));
	}
	const bookHeader = el("th", { scope: "col", role: "columnheader", class: "schedule__book" });
	bookHeader.append(el("span", { class: "visually-hidden" }, "Booking"));
	row.append(bookHeader);
	return row;
};

/** The decorative image cell: the session type's photo when the CMS has one, an empty box otherwise. */
const imageCell = (info: SessionTypeInfo | undefined) => {
	const cell = el("td", { class: "schedule__image-cell", role: "cell" });
	cell.append(
		info?.image
			? el("img", { class: "schedule__image", src: info.image, alt: "", loading: "lazy", style: `object-position: ${info.focus ?? "50% 50%"}` })
			: el("span", { class: "schedule__image" }),
	);
	return cell;
};

/** A One-off session's name: a button, with the CMS's tooltip text as its description (#52). */
const oneOffName = (name: string, text: string, tipId: string) => {
	const button = el("button", { type: "button", class: "link-quiet schedule__one-off", "aria-describedby": tipId }, name);
	const tip = el("span", { class: "tip", role: "tooltip", id: tipId }, text);
	return tooltip(button, tip);
};

/** The name cell: a session type's name opens its Session type panel (#18); a One-off session's shows a tooltip. */
const nameCell = (s: Session, info: SessionTypeInfo | undefined, tooltipText: string, tipId: string) => {
	const cell = el("td", { class: "schedule__name", role: "cell" });
	cell.append(
		info ? el("a", { class: "link-quiet", href: `#about-${info.id}` }, s.name) : oneOffName(s.name, tooltipText, tipId),
	);
	return cell;
};

/** One session's row. A name matching no session type makes it a One-off session. `index` keeps tooltip ids apart. */
const row = (s: Session, index: number, timezone: string, { types, arrow, oneOff }: Prepared) => {
	const info = types[s.name];
	const date = formatDate(s.start, timezone);
	const tr = el("tr", { class: "schedule__row", role: "row" });

	const book = el("a", { class: "schedule__book-link", href: s.bookingUrl, ...newTab(s.bookingUrl) }, "Book");
	book.append(el("span", { class: "visually-hidden" }, ` ${s.name}, ${date}`));
	book.insertAdjacentHTML("beforeend", arrow);
	const bookCell = el("td", { class: "schedule__book", role: "cell" });
	bookCell.append(book);

	tr.append(
		imageCell(info),
		nameCell(s, info, oneOff.tooltip, `one-off-tip-${index}`),
		el("td", { class: "schedule__date", role: "cell" }, date),
		el("td", { class: "schedule__time", role: "cell" }, formatTimes(s, timezone)),
		el("td", { class: "schedule__type", role: "cell" }, info ? info.type : oneOff.label),
		bookCell,
	);
	return tr;
};

/**
 * The Schedule as a table. Explicit roles keep it a table for screen readers when the mobile layout
 * changes the cells' display.
 */
const render = (sessions: Session[], timezone: string, page: Prepared) => {
	const { fullSchedule } = page;
	const table = el("table", { class: "schedule__table", role: "table", "aria-label": "Upcoming sessions" });
	const thead = el("thead", { role: "rowgroup" });
	thead.append(head());
	const body = el("tbody", { role: "rowgroup" });
	body.append(...sessions.map((s, i) => row(s, i, timezone, page)));
	table.append(thead, body);
	const full = el("a", { class: "schedule__full", href: fullSchedule, ...newTab(fullSchedule) }, "Full schedule");
	return [table, full];
};

/** The CMS session types, written into the page at build time as JSON. */
const typesJson = (container: HTMLElement) =>
	container.querySelector("script[type='application/json']")?.textContent ?? "{}";

/** The arrow markup from the template. */
const arrowMarkup = (container: HTMLElement) => container.querySelector("template")?.innerHTML ?? "";

/**
 * What the container carries from the page, written in at build time: the CMS session types, the arrow template,
 * the full schedule's address and the One-off session texts.
 */
const prepared = (container: HTMLElement) => ({
	types: JSON.parse(typesJson(container)) as Record<string, SessionTypeInfo>,
	arrow: arrowMarkup(container),
	fullSchedule: container.dataset.fullSchedule ?? "",
	oneOff: { label: container.dataset.oneOffLabel ?? "", tooltip: container.dataset.oneOffTooltip ?? "" },
});

type Prepared = ReturnType<typeof prepared>;

/** Swap the fallback link for the rendered table. */
const swapIn = (container: HTMLElement, nodes: Node[]) => {
	container.querySelector(".schedule__fallback")?.replaceWith(...nodes);
	container.dataset.state = "ready";
};

/** Fetches, renders and swaps out the fallback. On any failure the fallback stays and nothing else changes. */
// Used by WhatsOn.astro's <script> block, which static import analysis does not reach.
// fallow-ignore-next-line unused-export
export const mount = async (container: HTMLElement) => {
	try {
		const page = prepared(container);
		const { timezone, sessions } = await load(container.dataset.feed || FEED);
		const list = upcoming(sessions, new Date());
		if (!list.length) throw new Error("No upcoming sessions");
		swapIn(container, render(list, timezone, page));
	} catch (err) {
		container.dataset.state = "fallback";
		console.warn("Junocal schedule unavailable, showing the fallback link:", err);
	}
};
