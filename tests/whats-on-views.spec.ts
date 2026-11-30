import { expect, test } from "@playwright/test";

/** What's on (#18): the View selector switches views in place; About opens the Session type panel. */
test.describe("View selector", () => {
	test.beforeEach(async ({ page }) => {
		await page.route("https://junocal.com/api/feeds/cosmos/schedule", (route) => route.abort());
		await page.goto("/");
	});

	test("Sessions is the default; Schedule replaces it in place, without a reload, and is announced", async ({ page }) => {
		const sessions = page.locator('[data-view="sessions"]');
		const schedule = page.locator('[data-view="schedule"]');
		await expect(sessions).toBeVisible();
		await expect(schedule).toBeHidden();

		await page.evaluate(() => {
			(window as unknown as { marker: boolean }).marker = true;
		});
		await page.getByRole("combobox", { name: "View" }).selectOption("schedule");
		await expect(schedule).toBeVisible();
		await expect(sessions).toBeHidden();
		await expect(page.locator(".whats-on__status")).toHaveText("Showing the schedule");
		expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBe(true);

		await page.getByRole("combobox", { name: "View" }).selectOption("sessions");
		await expect(sessions).toBeVisible();
		await expect(page.locator(".whats-on__status")).toHaveText("Showing session types");
	});

	test("uses the customisable select where supported", async ({ page }) => {
		const supported = await page.evaluate(() => CSS.supports("appearance", "base-select"));
		test.skip(!supported, "appearance: base-select not supported in this browser");
		await expect(page.getByRole("combobox", { name: "View" })).toHaveCSS("appearance", "base-select");
	});
});

test.describe("Session type panel", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("About opens the session type's description in a panel from the left", async ({ page }, info) => {
		const about = page.getByRole("link", { name: "About Shake the Dust®" });
		await about.click();
		const panel = page.getByRole("dialog", { name: "Shake the Dust®" });
		await expect(panel).toBeVisible();
		await expect(panel.getByText(/^A journey of continuous movement/)).toBeVisible();
		await expect(panel.getByRole("link", { name: /^Book Shake the Dust®/ })).toHaveAttribute("href", "https://junocal.com/cosmos");
		await expect(panel).toHaveCSS("translate", "none");
		const box = await panel.boundingBox();
		const width = page.viewportSize()?.width ?? 0;
		expect(box?.x).toBeCloseTo(0, 0);
		if (info.project.name === "desktop") expect(box?.width).toBeCloseTo(560, 0);
		else expect(width - (box?.width ?? 0)).toBeGreaterThan(16);
	});

	test("traps focus, closes with Escape and returns focus to its About link", async ({ page }) => {
		const about = page.getByRole("link", { name: "About Community Circle" });
		await about.click();
		const panel = page.getByRole("dialog", { name: "Community Circle" });
		await expect(panel).toBeVisible();
		for (let i = 0; i < 6; i++) {
			await page.keyboard.press("Tab");
			expect(await panel.evaluate((el) => el.contains(document.activeElement))).toBe(true);
		}
		for (let i = 0; i < 6; i++) {
			await page.keyboard.press("Shift+Tab");
			expect(await panel.evaluate((el) => el.contains(document.activeElement))).toBe(true);
		}
		await page.keyboard.press("Escape");
		await expect(panel).toBeHidden();
		await expect(about).toBeFocused();
	});

	test("Close and a click outside both close it", async ({ page }) => {
		await page.getByRole("link", { name: "About Rest Session" }).click();
		const panel = page.getByRole("dialog", { name: "Rest Session" });
		await panel.getByRole("button", { name: "Close" }).click();
		await expect(panel).toBeHidden();

		await page.getByRole("link", { name: "About Rest Session" }).click();
		await expect(panel).toHaveCSS("translate", "none");
		const width = page.viewportSize()?.width ?? 0;
		await page.mouse.click(width - 4, 400);
		await expect(panel).toBeHidden();
	});
});

test.describe("Without JavaScript", () => {
	test("both views are readable, and About shows the description in the page", async ({ browser }, info) => {
		const context = await browser.newContext({
			javaScriptEnabled: false,
			viewport: info.project.name === "desktop" ? { width: 1700, height: 1000 } : { width: 364, height: 800 },
		});
		const page = await context.newPage();
		await page.goto("/");
		await expect(page.locator('[data-view="sessions"]')).toBeVisible();
		await expect(page.locator('[data-view="schedule"]')).toBeVisible();
		await page.getByRole("link", { name: "About Shake the Dust®" }).click();
		await expect(page.getByText(/^A journey of continuous movement/)).toBeVisible();
		await context.close();
	});
});
