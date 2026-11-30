import { expect, test } from "@playwright/test";

test.describe("Homepage", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("the tagline is the only h1", async ({ page }) => {
		const h1 = page.getByRole("heading", { level: 1 });
		await expect(h1).toHaveCount(1);
		await expect(h1).toHaveText(/^cosmos hosts movement and rest sessions/);
		await expect(h1).toBeVisible();
	});

	test("has the sections in the agreed order", async ({ page }) => {
		await expect(page.getByRole("heading", { level: 2 })).toHaveText([
			"What’s on",
			"Your first session’s on us",
			"Is this you?",
			"Not your regular downward dog",
			"We swear these aren’t paid endorsements",
			"What to expect",
			"Pricing",
			"Find support beyond cosmos",
			"Stay in the loop",
		]);
	});

	test("the comparison is a table: cosmos first, one row per topic", async ({ page }) => {
		const table = page.getByRole("table", { name: "Not your regular downward dog" });
		await expect(table.getByRole("columnheader")).toHaveText(["cosmos", "Wellness as usual"]);
		await expect(table.getByRole("rowheader")).toHaveText(["Guidance", "Movement", "Rest", "Your body", "The point"]);
		await expect(table.getByRole("row").nth(1).getByRole("cell")).toHaveText([/^We offer a structure/, /^The teacher demonstrates/]);
	});

	test("What to expect lists its six items", async ({ page }) => {
		const section = page.getByRole("region", { name: "What to expect" });
		await expect(section.getByRole("list").first().getByRole("listitem")).toHaveCount(6);
	});

	test("pricing shows drop-in and the three tiers, each with its booking link", async ({ page }) => {
		const pricing = page.getByRole("region", { name: "Pricing" });
		for (const name of ["Book a session", "Join at £15", "Join at £29", "Join at £55"]) {
			await expect(pricing.getByRole("link", { name })).toHaveAttribute("href", /.+/);
		}
		await expect(pricing.getByRole("heading", { level: 4 })).toHaveText(["Reduced", "Standard", "Supporter"]);
	});

	test("one-size-only images are hidden (never fetched) at the other size", async ({ page }, info) => {
		const hidden = info.project.name === "desktop" ? "mobile" : "desktop";
		const others = page.locator(`[data-only="${hidden}"]`);
		expect(await others.count()).toBeGreaterThan(0);
		for (const el of await others.all()) await expect(el).toBeHidden();
	});
});
