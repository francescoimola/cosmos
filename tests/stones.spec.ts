import { expect, test } from "@playwright/test";

/** Stones artwork (#12): the finished (Expanded) arrangement, static. The scroll animation is #21. */
test.describe("Stones", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("is hidden from assistive technology", async ({ page }) => {
		const art = page.locator(".stones");
		await expect(art).toHaveAttribute("aria-hidden", "true");
		await expect(art.locator("svg")).toHaveCount(2);
	});

	test("shows the finished arrangement for this width only", async ({ page }, info) => {
		const shown = info.project.name === "desktop" ? "desktop" : "mobile";
		const hidden = shown === "desktop" ? "mobile" : "desktop";
		await expect(page.locator(`.stones__art[data-only="${shown}"]`)).toBeVisible();
		await expect(page.locator(`.stones__art[data-only="${hidden}"]`)).toBeHidden();
		await expect(page.locator(`.stones__art[data-only="${shown}"] [data-stone]`)).toHaveCount(6);
	});

	test("sits in the box the map draws", async ({ page }, info) => {
		const box = await page.locator(".stones").boundingBox();
		if (!box) throw new Error("no box");
		if (info.project.name === "desktop") {
			// 1257 × 392, centred in the 1660 content width.
			expect(box.width).toBeCloseTo(1257, 0);
			expect(box.height).toBeCloseTo(392, 0);
			expect(box.x).toBeCloseTo(221.5, 0);
		} else {
			// 332 × 110 inside the S margins.
			expect(box.x).toBeCloseTo(16, 0);
			expect(box.width).toBeCloseTo(332, 0);
			expect(box.height).toBeCloseTo(110, 0);
		}
	});

	test("Is this you starts 3XL below the box, its text painted over the stones", async ({ page }, info) => {
		const box = await page.locator(".stones").boundingBox();
		const heading = page.getByRole("heading", { name: "Is this you?" });
		const head = await heading.boundingBox();
		if (!box || !head) throw new Error("missing boxes");
		const module = info.project.name === "desktop" ? 120 : 96;
		expect(head.y - (box.y + box.height)).toBeCloseTo(module, 0);

		// The finished stones spill below their box.
		const art = await page.locator(".stones__art:visible").boundingBox();
		expect((art?.y ?? 0) + (art?.height ?? 0)).toBeGreaterThan(head.y);

		// Wherever a stone lies under the heading, the heading is on top. The stones ignore the pointer,
		// so let them be hit for this check, then sample a grid of points over the heading.
		await page.addStyleTag({ content: ".stones, .stones * { pointer-events: auto !important; }" });
		await heading.scrollIntoViewIfNeeded();
		const misses = await heading.evaluate((h) => {
			const r = h.getBoundingClientRect();
			let count = 0;
			for (let i = 1; i < 10; i++)
				for (let j = 1; j < 4; j++) {
					const el = document.elementFromPoint(r.x + (r.width * i) / 10, r.y + (r.height * j) / 4);
					if (!el || !h.contains(el)) count++;
				}
			return count;
		});
		expect(misses).toBe(0);
	});
});
