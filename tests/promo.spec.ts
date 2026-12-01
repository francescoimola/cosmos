import { expect, test } from "@playwright/test";
import { activePromo } from "../src/lib/promo";

/** The promo switch (#10), tested with fixture content: the homepage renders the section only when this returns a promo. */
test.describe("Promo switch", () => {
	const fixture = { show: true, label: "Book for free with code", code: "FIRSTSESSION" };

	test("on: returns the label and code", () => {
		expect(activePromo(fixture)).toEqual({ label: "Book for free with code", code: "FIRSTSESSION" });
	});

	test("off: returns nothing, so the section and the Pricing note are left out", () => {
		expect(activePromo({ ...fixture, show: false })).toBeNull();
	});

	test("on but with no code: returns nothing", () => {
		expect(activePromo({ ...fixture, code: "  " })).toBeNull();
	});
});

test.describe("Promo card", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("shows the label and the code as selectable text", async ({ page }) => {
		const section = page.getByRole("region", { name: "Your first session’s on us" });
		await expect(section.getByText("Book for free with code")).toBeVisible();
		const code = section.getByText("FIRSTSESSION", { exact: true });
		await expect(code).toBeVisible();
		await expect(code).toHaveCSS("user-select", /auto|text|all/);
	});

	test("the copy button puts the code on the clipboard and announces It's copied (#19)", async ({ page, context }) => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		const section = page.getByRole("region", { name: "Your first session’s on us" });
		const button = section.getByRole("button", { name: "Copy the code FIRSTSESSION" });
		const box = await button.boundingBox();
		expect(box?.width).toBeGreaterThanOrEqual(24);
		expect(box?.height).toBeGreaterThanOrEqual(24);
		await button.click();
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("FIRSTSESSION");
		await expect(section.getByRole("status")).toHaveText("It's copied");
	});

	test("is 256 tall and sits where the map puts it", async ({ page }, info) => {
		const card = page.locator(".promo");
		const box = await card.boundingBox();
		expect(box?.height).toBeCloseTo(256, 0);
		const pageWidth = page.viewportSize()?.width ?? 0;
		if (info.project.name === "desktop") {
			// c4–12 (x 440 at 1700): the same columns as the What's on content above.
			expect(box?.x).toBeCloseTo(440, 0);
			const whatsOn = await page.locator(".whats-on__body").boundingBox();
			expect(box?.x).toBeCloseTo(whatsOn?.x ?? 0, 0);
			expect(box?.width).toBeCloseTo(whatsOn?.width ?? 0, 0);
		} else {
			// Full width inside the S margins: 16 at 364.
			expect(box?.x).toBeCloseTo(16, 0);
			expect(box?.width).toBeCloseTo(pageWidth - 32, 0);
		}
	});

	test("the Pricing note uses the same code", async ({ page }) => {
		const pricing = page.getByRole("region", { name: "Pricing" });
		await expect(pricing.getByText(/Your first session is free with code:\s*FIRSTSESSION/)).toBeVisible();
	});
});
