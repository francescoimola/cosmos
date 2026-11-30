import { expect, test } from "@playwright/test";

for (const path of ["/faq/", "/"]) {
	test.describe(`Find support on ${path}`, () => {
		test("exactly one Find support heading is exposed", async ({ page }) => {
			await page.goto(path);
			await expect(
				page.getByRole("heading", { name: "Find support beyond cosmos" }),
			).toHaveCount(1);
		});

		test("the section is named by its heading", async ({ page }) => {
			await page.goto(path);
			await expect(
				page.getByRole("region", { name: "Find support beyond cosmos" }),
			).toBeVisible();
		});

		test("the whole banner is one link, starting with its title", async ({
			page,
		}) => {
			await page.goto(path);
			const links = page
				.getByRole("region", { name: "Find support beyond cosmos" })
				.getByRole("link");
			await expect(links).toHaveCount(1);
			await expect(links).toHaveAccessibleName(/^Find support beyond cosmos/);
		});
	});
}
