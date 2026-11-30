import { expect, test } from "@playwright/test";

test.describe("What's on: Session types", () => {
	test("renders the three session types from the CMS without JavaScript", async ({ browser }) => {
		const context = await browser.newContext({ javaScriptEnabled: false });
		const page = await context.newPage();
		await page.goto("/");
		const section = page.getByRole("region", { name: "What’s on" });
		await expect(section.getByRole("heading", { level: 3 })).toHaveText(["Shake the Dust®", "Community Circle", "Rest Session"]);
		await expect(section.getByRole("link", { name: /^About / })).toHaveCount(3);
		await context.close();
	});

	test("the View selector is a labelled native select showing Sessions", async ({ page }) => {
		await page.goto("/");
		const select = page.getByRole("combobox", { name: "View" });
		await expect(select).toBeVisible();
		await expect(select).toHaveValue("sessions");
		await expect(select.getByRole("option")).toHaveText(["Sessions", "Schedule"]);
	});
});
