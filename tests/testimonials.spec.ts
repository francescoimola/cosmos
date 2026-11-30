import { expect, test } from "@playwright/test";
import { PER_PAGE, paginate } from "../src/lib/run-on";

/** Testimonials Run-on (#11): one CMS list, 5 per page on desktop and 3 on mobile, in a scroll-snap strip. */
test.describe("Run-on pages", () => {
	test("the number per page is set in one place", () => {
		expect(PER_PAGE).toEqual({ desktop: 5, mobile: 3 });
	});

	test("splits the list in order, the last page holding the rest", () => {
		expect(paginate([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([[1, 2, 3], [4, 5, 6], [7]]);
		expect(paginate([], 3)).toEqual([]);
	});
});

test.describe("Testimonials", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("each page is one paragraph of quotes, each followed by its initial, in CMS order", async ({ page }, info) => {
		const perPage = info.project.name === "desktop" ? 5 : 3;
		const strip = page.locator(".run-on:visible");
		await expect(strip).toHaveCount(1);
		const first = strip.locator(".run-on__page").first();
		await expect(first).toHaveJSProperty("tagName", "P");
		await expect(first.locator(".run-on__quote")).toHaveCount(perPage);
		await expect(first.locator(".run-on__initial")).toHaveCount(perPage);
		await expect(first.locator(".run-on__quote").first()).toHaveText(/^“I absolutely adored the practice/);
		await expect(first.locator(".run-on__initial").first()).toHaveText("L");
	});

	test("colours cycle by position: Azure, Apricot, Aquamarine, Flamingo, Lime", async ({ page }) => {
		const quotes = page.locator(".run-on:visible .run-on__quote");
		const colours = ["rgb(1, 85, 162)", "rgb(142, 61, 2)", "rgb(5, 97, 79)", "rgb(162, 0, 74)", "rgb(38, 98, 2)"];
		const count = Math.min(await quotes.count(), 5);
		for (let i = 0; i < count; i++) await expect(quotes.nth(i)).toHaveCSS("color", colours[i]);
	});

	test("pages sit side by side in a strip as tall as the tallest page", async ({ page }) => {
		const strip = page.locator(".run-on:visible");
		await expect(strip).toHaveCSS("scroll-snap-type", "x mandatory");
		const heights = await strip.locator(".run-on__page").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
		const widths = await strip.locator(".run-on__page").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
		const stripBox = await strip.boundingBox();
		expect(new Set(heights).size).toBe(1);
		for (const w of widths) expect(w).toBeCloseTo(stripBox?.width ?? 0, 0);
	});

	test("the strip scrolls by keyboard without JavaScript", async ({ browser }, info) => {
		const context = await browser.newContext({
			javaScriptEnabled: false,
			viewport: info.project.name === "desktop" ? { width: 1700, height: 1000 } : { width: 364, height: 800 },
		});
		const page = await context.newPage();
		await page.goto("/");
		const strip = page.locator(".run-on:visible");
		const pages = await strip.locator(".run-on__page").count();
		test.skip(pages < 2, "one page at this width: nothing to scroll");
		await strip.focus();
		await expect(strip).toBeFocused();
		await page.keyboard.press("ArrowRight");
		await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
		await context.close();
	});

	test("the strip spans the full content width", async ({ page }) => {
		const strip = await page.locator(".run-on:visible").boundingBox();
		const width = page.viewportSize()?.width ?? 0;
		const margin = width >= 1024 ? 20 : 16;
		expect(strip?.x).toBeCloseTo(margin, 0);
		expect(strip?.width).toBeCloseTo(width - margin * 2, 0);
	});
});
