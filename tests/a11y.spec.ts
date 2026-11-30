import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/faq/", "/", "/about/", "/access/"];

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * Contrast failures Francesco accepted on 29 November 2026, to be checked with dedicated tools after launch.
 * Only these elements skip the contrast rule; any other low-contrast text fails.
 * - Off-white on the brand colours in the header and on buttons (Lime 700 4.2:1, Apricot 500, Flamingo 600 3:1)
 * - The Apricot 500 lead statement on About
 * - Light text on Apricot 700 in Our roots on About
 * - Homepage (azure theme): the Azure 500 tagline on mobile (inside .site-header), and light text on the
 *   Drop-in (Azure 500) and Standard (Lime 600) pricing tiers
 * - The same off-white on Azure 500 in the Schedule's heading row (#9, from Figma 126:2513), added 30 November 2026
 */
const acceptedContrast = [".site-header", ".button", ".intro__lead", ".roots", ".tier", ".schedule__head"];

const summarise = (violations: { id: string; nodes: { target: unknown[] }[] }[]) =>
	violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);

for (const path of pages) {
	test(`${path} has no WCAG 2.2 AA axe violations`, async ({ page }) => {
		await page.goto(path);
		await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
		await page.waitForLoadState("networkidle");

		const everythingElse = await new AxeBuilder({ page }).withTags(tags).disableRules(["color-contrast"]).analyze();
		let contrast = new AxeBuilder({ page }).withRules(["color-contrast"]);
		for (const selector of acceptedContrast) contrast = contrast.exclude(selector);
		const contrastResult = await contrast.analyze();

		expect([...summarise(everythingElse.violations), ...summarise(contrastResult.violations)]).toEqual([]);
	});
}

test.describe("FAQ structure", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/faq/");
	});

	test("has one h1", async ({ page }) => {
		await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Frequently asked questions");
	});

	test("has the h2s in order", async ({ page }) => {
		await expect(page.getByRole("heading", { level: 2 })).toHaveText([
			"Our sessions",
			"In a session",
			"Is cosmos for me?",
			"Prices and booking",
			"Find support beyond cosmos",
		]);
	});

	test("has the expected landmarks", async ({ page }) => {
		await expect(page.getByRole("banner")).toHaveCount(1);
		await expect(page.getByRole("main")).toHaveCount(1);
		await expect(page.getByRole("contentinfo")).toHaveCount(1);
		await expect(page.getByRole("navigation", { name: "Main", includeHidden: true })).toHaveCount(1);
	});
});
