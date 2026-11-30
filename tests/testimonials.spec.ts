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
		// A sixth testimonial gives desktop a second page, so its pagination shows.
		expect(paginate([1, 2, 3, 4, 5, 6], PER_PAGE.desktop)).toHaveLength(2);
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

/** Pagination (#20): Previous and Next move the strip a page at a time; the current page is announced. */
test.describe("Testimonials pagination", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("moves between pages and announces the current one", async ({ page }) => {
		const group = page.locator(".run-on-group:visible");
		const pages = await group.locator(".run-on__page").count();
		test.skip(pages < 2, "one page at this width: no controls");
		const strip = group.locator(".run-on");
		const previous = group.getByRole("button", { name: "Previous testimonials" });
		const next = group.getByRole("button", { name: "Next testimonials" });
		const status = group.getByRole("status");

		await expect(status).toHaveText(`Page 1 of ${pages}`);
		await expect(previous).toHaveAttribute("aria-disabled", "true");
		await expect(next).toHaveAttribute("aria-disabled", "false");

		await next.click();
		const width = await strip.evaluate((el) => el.clientWidth);
		await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeCloseTo(width, -1);
		await expect(status).toHaveText(`Page 2 of ${pages}`);
		await expect(previous).toHaveAttribute("aria-disabled", "false");

		await previous.click();
		await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeLessThan(2);
		await expect(status).toHaveText(`Page 1 of ${pages}`);
	});

	test("a disabled control keeps focus and does nothing", async ({ page }) => {
		const group = page.locator(".run-on-group:visible");
		test.skip((await group.locator(".run-on__page").count()) < 2, "one page at this width: no controls");
		const previous = group.getByRole("button", { name: "Previous testimonials" });
		await previous.focus();
		await previous.press("Enter");
		await expect(previous).toBeFocused();
		expect(await group.locator(".run-on").evaluate((el) => el.scrollLeft)).toBe(0);
	});

	test("scrolling the strip by hand updates the page", async ({ page }) => {
		const group = page.locator(".run-on-group:visible");
		const pages = await group.locator(".run-on__page").count();
		test.skip(pages < 2, "one page at this width: no controls");
		await group.locator(".run-on").evaluate((el) => el.scrollTo({ left: el.clientWidth }));
		await expect(group.getByRole("status")).toHaveText(`Page 2 of ${pages}`);
	});

	test("with one page, or without JavaScript, there are no controls", async ({ page, browser }, info) => {
		const group = page.locator(".run-on-group:visible");
		if ((await group.locator(".run-on__page").count()) < 2) await expect(group.locator(".pagination")).toBeHidden();

		const context = await browser.newContext({
			javaScriptEnabled: false,
			viewport: info.project.name === "desktop" ? { width: 1700, height: 1000 } : { width: 364, height: 800 },
		});
		const noJs = await context.newPage();
		await noJs.goto("/");
		await expect(noJs.locator(".pagination:visible")).toHaveCount(0);
		await context.close();
	});
});
