import { expect, type Locator, test } from "@playwright/test";

/** The y of an element's first baseline: the top of its first text's box plus the font's ascent. */
const baseline = (el: Locator) =>
	el.evaluate((node) => {
		const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
			acceptNode: (t) => (t.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
		});
		const text = walker.nextNode();
		if (!text?.parentElement) throw new Error("no text");
		const range = document.createRange();
		range.selectNodeContents(text);
		const top = range.getClientRects()[0].top;
		const ctx = document.createElement("canvas").getContext("2d");
		if (!ctx) throw new Error("no canvas");
		ctx.font = getComputedStyle(text.parentElement).font;
		return top + ctx.measureText("x").fontBoundingBoxAscent;
	});

test.describe("Desktop alignment", () => {
	test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "desktop layout only");

	for (const path of ["/faq/", "/access/"]) {
		test(`${path}: each h2 shares a baseline with the first line beside it`, async ({ page }) => {
			await page.goto(path);
			// Find support is a banner with its own layout, so it is left out.
			const sections = page.locator("main h2:not(.find-support__title) + *");
			const count = await sections.count();
			expect(count).toBeGreaterThan(0);
			for (let i = 0; i < count; i++) {
				const next = sections.nth(i);
				const heading = next.locator("xpath=preceding-sibling::h2[1]");
				const first = next.locator("summary, p, h3").first();
				const label = (await heading.textContent())?.trim();
				expect(Math.abs((await baseline(heading)) - (await baseline(first))), label).toBeLessThan(1.5);
			}
		});

		test(`${path}: accordions end on column 9`, async ({ page }) => {
			await page.goto(path);
			const nav = await page.locator(".site-nav__list li").nth(4).boundingBox();
			const summary = await page.locator("summary").first().boundingBox();
			if (!nav || !summary) throw new Error("missing boxes");
			// Column 10 starts where the third nav column does; column 9 ends one gutter before it.
			expect(summary.x + summary.width).toBeLessThan(nav.x);
			expect(nav.x - (summary.x + summary.width)).toBeLessThan(40);
		});
	}
});
