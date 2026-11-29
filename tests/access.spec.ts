import { expect, test } from "@playwright/test";

test.describe("Access page", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/access/");
	});

	test("has one h1 and the section headings in order", async ({ page }) => {
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Access");
		await expect(page.getByRole("heading", { level: 2 })).toHaveText([
			"Good to knows",
			"What we can’t do yet",
			"Asking for an adjustment",
		]);
	});

	test("lists the limitations as h3s", async ({ page }) => {
		await expect(page.getByRole("heading", { level: 3 })).toHaveText([
			"Deaf and hard of hearing access",
			"Music",
			"Times",
			"Language",
		]);
	});

	test("Good to knows open like the FAQ, each with a unique id", async ({ page }) => {
		const items = page.locator("details");
		expect(await items.count()).toBeGreaterThan(0);
		const ids = await items.evaluateAll((els) => els.map((el) => el.id));
		expect(new Set(ids).size).toBe(ids.length);
		await page.getByText("Do I need to watch the screen?").click();
		await expect(page.getByText(/We guide mostly with spoken cues/)).toBeVisible();
	});

	test("the principles button comes before the work button", async ({ page }) => {
		const principles = page.getByRole("link", { name: "More about cosmos’ principles" });
		const work = page.getByRole("link", { name: /work is imperfect/ });
		await expect(principles).toHaveAttribute("href", "/about/");
		const [a, b] = await Promise.all([principles.boundingBox(), work.boundingBox()]);
		expect(a && b && (a.y < b.y || (a.y === b.y && a.x < b.x))).toBe(true);
	});

	test("email addresses are links", async ({ page }) => {
		await expect(page.getByRole("link", { name: "hello@wearecosmos.co.uk" }).first()).toHaveAttribute(
			"href",
			"mailto:hello@wearecosmos.co.uk",
		);
	});
});

test("filled buttons have Neutral 50 text and arrow", async ({ page }) => {
	await page.goto("/access/");
	const button = page.locator(".button:not([data-variant])").first();
	await expect(button).toHaveCSS("color", "rgb(246, 246, 236)");
	await expect(button.locator("svg")).toHaveCSS("color", "rgb(246, 246, 236)");
});

test("both button variants keep their colours and underline the label on hover", async ({ page }) => {
	await page.goto("/access/");
	for (const selector of [".button:not([data-variant])", ".button[data-variant='outline']"]) {
		const button = page.locator(selector).first();
		const before = await button.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
		await button.hover();
		await expect(button).toHaveCSS("filter", "none");
		await expect(button.locator(".button__label")).toHaveCSS("text-decoration-line", "underline");
		const after = await button.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
		expect(after).toEqual(before);
	}
});
