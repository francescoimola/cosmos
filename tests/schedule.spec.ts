import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

/** The Schedule (#9) in the browser, with the Junocal feed intercepted and the clock fixed. */
const FEED = "https://junocal.com/api/feeds/cosmos/schedule";
const fixture = readFileSync(new URL("./fixtures/junocal-feed.json", import.meta.url), "utf8");
// Half an hour into the 12 January session, which must not show.
const NOW = new Date("2027-01-12T19:30:00.000Z");

const open = async (page: Page, feed: "ok" | "fail") => {
	await page.clock.setFixedTime(NOW);
	await page.route(FEED, (route) => (feed === "ok" ? route.fulfill({ contentType: "application/json", body: fixture }) : route.abort()));
	await page.goto("/");
	// The Schedule loads when its view is chosen (#18).
	await page.getByRole("combobox", { name: "View" }).selectOption("schedule");
	return page.locator("[data-schedule]");
};

test.describe("Schedule", () => {
	test("shows at most eight sessions, in date order, none already started", async ({ page }) => {
		const schedule = await open(page, "ok");
		const table = schedule.getByRole("table", { name: "Upcoming sessions" });
		await expect(table).toBeVisible();
		const rows = table.getByRole("rowgroup").nth(1).getByRole("row");
		await expect(rows).toHaveCount(8);
		await expect(rows.locator(".schedule__date")).toHaveText([
			"Tue 19 January",
			"Thu 21 January",
			"Tue 26 January",
			"Tue 2 February",
			"Tue 9 February",
			"Tue 16 February",
			"Tue 23 February",
			"Tue 2 March",
		]);
		await expect(rows.first().locator(".schedule__time")).toHaveText("7pm");
		await expect(rows.first().locator(".schedule__duration")).toHaveText("90 min");
		await expect(rows.first().locator(".schedule__type")).toHaveText("Conversation");
	});

	test("the fallback link is gone once the schedule has rendered", async ({ page }) => {
		const schedule = await open(page, "ok");
		await expect(schedule.getByRole("table")).toBeVisible();
		await expect(schedule.locator(".schedule__fallback")).toHaveCount(0);
	});

	test("each session books on Junocal in the same tab", async ({ page }) => {
		const schedule = await open(page, "ok");
		const book = schedule.getByRole("link", { name: "Book Community Circle, Tue 19 January" });
		await expect(book).toHaveAttribute("href", "https://junocal.com/cosmos/classes/community-circle-2027-01-19-19-00");
		await expect(book).not.toHaveAttribute("target", /.*/);
	});

	test("a feed name with no CMS entry still renders, without an About link", async ({ page }) => {
		const schedule = await open(page, "ok");
		const row = schedule.getByRole("row").filter({ hasText: "Full Moon Gathering" });
		await expect(row).toHaveCount(1);
		await expect(row.locator(".schedule__name a")).toHaveCount(0);
		await expect(row.getByRole("link", { name: /^Book Full Moon Gathering/ })).toBeVisible();
		// A known session type links to its entry.
		const known = schedule.getByRole("row").filter({ hasText: "Rest Session" }).first();
		await expect(known.getByRole("link", { name: "Rest Session", exact: true })).toHaveAttribute("href", "#about-rest-session");
	});

	test("the Full schedule link sits below, left-aligned", async ({ page }) => {
		const schedule = await open(page, "ok");
		const full = schedule.getByRole("link", { name: "Full schedule" });
		await expect(full).toHaveAttribute("href", "https://junocal.com/cosmos");
		const table = await schedule.getByRole("table").boundingBox();
		const link = await full.boundingBox();
		expect(link?.x).toBeCloseTo(table?.x ?? 0, 0);
		expect(link?.y ?? 0).toBeGreaterThan((table?.y ?? 0) + (table?.height ?? 0));
	});

	test("when the feed fails, the fallback link stays and nothing else breaks", async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (e) => errors.push(e.message));
		const schedule = await open(page, "fail");
		await expect(schedule).toHaveAttribute("data-state", "fallback");
		await expect(schedule.getByRole("link", { name: "See the schedule and book on Junocal" })).toHaveAttribute("href", "https://junocal.com/cosmos");
		await expect(schedule.getByRole("table")).toHaveCount(0);
		await expect(page.locator('[data-view="sessions"] h3')).toHaveCount(3);
		expect(errors).toEqual([]);
	});

	test("without JavaScript, the fallback link is there", async ({ browser }) => {
		const context = await browser.newContext({ javaScriptEnabled: false });
		const page = await context.newPage();
		await page.goto("/");
		await expect(page.getByRole("link", { name: "See the schedule and book on Junocal" })).toBeVisible();
		await context.close();
	});

	test("desktop: one row per session across the eight columns; mobile: details left, Book right", async ({ page }, info) => {
		const schedule = await open(page, "ok");
		const row = schedule.getByRole("row").filter({ hasText: "Tue 19 January" });
		const name = await row.locator(".schedule__name").boundingBox();
		const book = await row.locator(".schedule__book").boundingBox();
		const image = row.locator(".schedule__image-cell");
		if (!name || !book) throw new Error("missing boxes");
		expect(book.x).toBeGreaterThan(name.x);
		if (info.project.name === "desktop") {
			await expect(image).toBeVisible();
			await expect(schedule.locator(".schedule__head")).toBeVisible();
			const date = await row.locator(".schedule__date").boundingBox();
			expect(Math.abs((date?.y ?? 0) - name.y)).toBeLessThan(4);
		} else {
			await expect(image).toBeHidden();
			const date = await row.locator(".schedule__date").boundingBox();
			expect(date?.y ?? 0).toBeGreaterThan(name.y);
		}
	});
});
