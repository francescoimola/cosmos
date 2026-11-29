import { expect, test } from "@playwright/test";

const links = [
	{ name: "What’s on", href: "/#whats-on" },
	{ name: "Pricing", href: "/#pricing" },
	{ name: "What to expect", href: "/#what-to-expect" },
	{ name: "About", href: "/about/" },
	{ name: "FAQs", href: "/faq/" },
	{ name: "Access Information", href: "/access/" },
];

test.describe("main navigation", () => {
	// Hidden on mobile until Menu is used, so look it up including hidden elements.
	test.beforeEach(async ({ page }) => {
		await page.goto("/faq/");
	});

	test("has the six links, each returning 200", async ({ page, request }) => {
		const nav = page.getByRole("navigation", { name: "Main", includeHidden: true });
		for (const { name, href } of links) {
			await expect(nav.getByRole("link", { name, exact: true, includeHidden: true })).toHaveAttribute("href", href);
			const response = await request.get(href.split("#")[0]);
			expect(response.status(), href).toBe(200);
		}
	});

	test("marks FAQs as the current page", async ({ page }) => {
		const nav = page.getByRole("navigation", { name: "Main", includeHidden: true });
		await expect(nav.getByRole("link", { name: "FAQs", exact: true, includeHidden: true })).toHaveAttribute("aria-current", "page");
	});

	test("the skip link moves to the main content", async ({ page }) => {
		await page.keyboard.press("Tab");
		const skip = page.getByRole("link", { name: "Skip to content" });
		await expect(skip).toBeFocused();
		await page.keyboard.press("Enter");
		await expect(page).toHaveURL(/#main$/);
		await expect(page.getByRole("main")).toBeFocused();
	});
});

test.describe("on desktop", () => {
	test("the links are visible without interaction", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== "desktop");
		await page.goto("/faq/");
		const nav = page.getByRole("navigation", { name: "Main" });
		for (const { name } of links) await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
	});
});

test.describe("on mobile without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the links appear once Menu is activated", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== "mobile");
		await page.goto("/faq/");
		const nav = page.getByRole("navigation", { name: "Main", includeHidden: true });
		for (const { name } of links) await expect(nav.getByRole("link", { name, exact: true, includeHidden: true })).toBeHidden();
		await page.getByRole("link", { name: "Menu" }).click();
		for (const { name } of links) await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
	});
});
