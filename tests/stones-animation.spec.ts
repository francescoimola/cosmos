import { expect, type Page, test } from "@playwright/test";

/** Stones scroll animation (#21): bunched together, spreading to the finished arrangement as the section scrolls. */
const stone = (page: Page, name: string) => page.locator(`.stones__art:visible [data-stone="${name}"]`);
const transform = (page: Page, name: string) => stone(page, name).evaluate((el) => getComputedStyle(el).transform);

/** The area all six stones cover together, as drawn now (they spread sideways on desktop, downwards on mobile). */
const spread = (page: Page) =>
	page.locator(".stones__art:visible [data-stone]").evaluateAll((els) => {
		const rects = els.map((el) => el.getBoundingClientRect());
		const width = Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left));
		const height = Math.max(...rects.map((r) => r.bottom)) - Math.min(...rects.map((r) => r.top));
		return width * height;
	});

const settle = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/** Scrolls so the Stones box sits in the middle of the viewport: past the end of the animation. */
const toMiddle = async (page: Page) => {
	await page.locator(".stones").evaluate((el) => {
		const r = el.getBoundingClientRect();
		window.scrollTo({ top: window.scrollY + r.top - (innerHeight - r.height) / 2 + 40, behavior: "instant" });
	});
	await settle(page);
};

test.describe("Stones animation", () => {
	test("starts bunched before the section scrolls in, and ends in the finished arrangement", async ({ page }) => {
		await page.goto("/");
		await settle(page);
		expect(await transform(page, "pink")).not.toBe("none");
		const bunched = await spread(page);
		await toMiddle(page);
		await expect.poll(() => transform(page, "pink")).toMatch(/none|matrix\(1, 0, 0, 1, 0, 0\)/);
		expect(await spread(page)).toBeGreaterThan(bunched * 1.5);
	});

	test("reduced motion shows the finished arrangement", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
		await settle(page);
		for (const name of ["orange", "blue", "red", "yellow", "green", "pink"]) expect(await transform(page, name)).toBe("none");
		expect(await page.locator(".stones").evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
	});

	test("works without scroll-driven animation through the script", async ({ page }) => {
		await page.addInitScript(() => {
			const supports = CSS.supports.bind(CSS);
			CSS.supports = ((...args: [string, string?]) =>
				String(args.join(":")).includes("animation-timeline") ? false : supports(...(args as [string]))) as typeof CSS.supports;
		});
		await page.goto("/");
		await expect(page.locator(".stones")).toHaveAttribute("data-fallback", "");
		await settle(page);
		expect(await transform(page, "pink")).not.toBe("none");
		await toMiddle(page);
		await expect.poll(() => transform(page, "pink")).toMatch(/none|matrix\(1, 0, 0, 1, 0, 0\)/);
	});
});
