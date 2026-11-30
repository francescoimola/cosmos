import { expect, test, type Locator } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/faq/");
});

const questions = (page: import("@playwright/test").Page) => page.getByRole("group");
const isOpen = (group: Locator) => group.evaluate((el) => (el as HTMLDetailsElement).open);

test("every question is a disclosure with a unique id", async ({ page }) => {
	const groups = questions(page);
	expect(await groups.count()).toBeGreaterThan(0);
	const ids = await groups.evaluateAll((els) => els.map((el) => el.id));
	for (const id of ids) expect(id).not.toBe("");
	expect(new Set(ids).size).toBe(ids.length);
});

test("ids are unique across the page", async ({ page }) => {
	const ids = await page.locator("[id]").evaluateAll((els) => els.map((el) => el.id));
	expect(new Set(ids).size).toBe(ids.length);
});

test("clicking a question shows its answer", async ({ page }) => {
	const first = questions(page).first();
	const answer = first.locator("p").first();
	await expect(answer).toBeHidden();
	await first.locator("summary").click();
	await expect(answer).toBeVisible();
});

test("two questions can be open at once", async ({ page }) => {
	const groups = questions(page);
	await groups.nth(0).locator("summary").click();
	await groups.nth(1).locator("summary").click();
	expect(await isOpen(groups.nth(0))).toBe(true);
	expect(await isOpen(groups.nth(1))).toBe(true);
});

for (const key of ["Enter", "Space"]) {
	test(`${key} on a focused question toggles it`, async ({ page }) => {
		const group = questions(page).first();
		const summary = group.locator("summary");
		await summary.focus();
		await expect(summary).toBeFocused();
		await page.keyboard.press(key);
		expect(await isOpen(group)).toBe(true);
		await page.keyboard.press(key);
		expect(await isOpen(group)).toBe(false);
	});
}

test("Tab reaches a question", async ({ page }) => {
	const summaries = page.locator("summary");
	const first = summaries.first();
	for (let i = 0; i < 30; i++) {
		await page.keyboard.press("Tab");
		if (await first.evaluate((el) => el === document.activeElement)) break;
	}
	await expect(first).toBeFocused();
});

test("the schedule link points to what's on", async ({ page }) => {
	await expect(page.getByRole("link", { name: "schedule" })).toHaveAttribute("href", "/#whats-on");
});

test("the buttons link to Access and About", async ({ page }) => {
	await expect(page.getByRole("link", { name: "Access information" }).last()).toHaveAttribute("href", "/access/");
	await expect(page.getByRole("link", { name: "More about cosmos’ principles" })).toHaveAttribute("href", "/about/");
});

test("answer paragraphs are S apart, not Para", async ({ page, viewport }) => {
	await page.goto("/faq/");
	const answer = page.locator(".accordion__content").filter({ has: page.locator("p + p") }).first();
	await answer.evaluate((el) => el.closest("details")?.setAttribute("open", ""));
	const gap = await answer.locator("p + p").first().evaluate((p) => Number.parseFloat(getComputedStyle(p).marginBlockStart));
	// S is 16px at 364 and 20px at 1700.
	expect(gap).toBeCloseTo((viewport?.width ?? 0) >= 1024 ? 20 : 16, 1);
});

test.describe("Links to a question (#19)", () => {
	test("visiting the FAQ with a question's hash opens that answer and scrolls to it", async ({ page }) => {
		const target = questions(page).nth(5);
		const id = await target.getAttribute("id");
		expect(await isOpen(target)).toBe(false);
		await page.goto(`/faq/#${id}`);
		const linked = page.locator(`details#${id}`);
		await expect.poll(() => isOpen(linked)).toBe(true);
		await expect(linked).toBeInViewport();
		// Only that one opens.
		expect(await questions(page).evaluateAll((els) => els.filter((el) => (el as HTMLDetailsElement).open).length)).toBe(1);
	});

	test("changing the hash on the page opens the new question", async ({ page }) => {
		const id = await questions(page).nth(2).getAttribute("id");
		await page.evaluate((hash) => {
			location.hash = hash;
		}, `#${id}`);
		await expect.poll(() => isOpen(page.locator(`details#${id}`))).toBe(true);
	});
});
