import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/faq/", "/", "/about/", "/access/"];

for (const path of pages) {
	test(`${path} has no WCAG 2.2 AA axe violations`, async ({ page }) => {
		await page.goto(path);
		await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
		await page.waitForLoadState("networkidle");

		const { violations } = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
			// Off-white on Lime 700 is 4.23:1, below AA for small text. Francesco accepted this on
			// 29 November 2026 and will check contrast with dedicated tools after launch.
			.disableRules(["color-contrast"])
			.analyze();

		const summary = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
		expect(summary).toEqual([]);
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
