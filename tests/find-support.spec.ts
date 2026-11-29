import { expect, test } from "@playwright/test";

test.describe("Find support", () => {
	test("exactly one Find support heading is exposed", async ({ page }) => {
		await page.goto("/faq/");
		await expect(page.getByRole("heading", { name: "Find support beyond cosmos" })).toHaveCount(1);
	});

	test("the section is named by its heading", async ({ page }) => {
		await page.goto("/faq/");
		await expect(page.getByRole("region", { name: "Find support beyond cosmos" })).toBeVisible();
	});

	test("if the card links somewhere, the link has a name", async ({ page }) => {
		await page.goto("/faq/");
		const links = page.getByRole("region", { name: "Find support beyond cosmos" }).getByRole("link");
		for (const link of await links.all()) {
			await expect(link).toHaveAccessibleName(/\S/);
		}
	});
});
