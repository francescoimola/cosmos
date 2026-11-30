import { expect, test } from "@playwright/test";

test.describe("About page", () => {
	test("has the lead statement as the only h1 and the sections in order", async ({ page }) => {
		await page.goto("/about/");
		await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
		await expect(page.getByRole("heading", { level: 1 })).toContainText("live practice space for moving, resting and gathering, held online");
		await expect(page.getByRole("heading", { level: 2 })).toHaveText([
			"Who’s behind cosmos",
			"Our work isn’t perfect",
			"Our roots",
			"Go deeper",
		]);
	});

	test("each person card reads name, then bio", async ({ page }) => {
		await page.goto("/about/");
		for (const name of ["Ami Robertson", "Lauren O’Hara"]) {
			const card = page.getByRole("article", { name });
			await expect(card.getByRole("heading", { level: 3 })).toHaveText(name);
			const text = await card.innerText();
			expect(text.indexOf(name)).toBeLessThan(text.indexOf(name.split(" ")[0], name.length));
		}
	});

	test("lists six teachers in the lineage", async ({ page }) => {
		await page.goto("/about/");
		await expect(page.getByRole("region", { name: "Our roots" }).getByRole("listitem")).toHaveCount(6);
	});

	test("Go deeper accordions open", async ({ page }) => {
		await page.goto("/about/");
		await page.getByText("The world is real").click();
		await expect(page.getByText(/Some nondual traditions treat the world/)).toBeVisible();
	});
});

test.describe("Display font", () => {
	for (const [path, expected] of [
		["/about/", true],
		["/faq/", false],
		["/access/", false],
	] as const) {
		test(`Alte Haas Grotesk ${expected ? "loads" : "doesn't load"} on ${path}`, async ({ page }) => {
			const fonts: string[] = [];
			page.on("request", (r) => {
				if (r.resourceType() === "font") fonts.push(r.url());
			});
			await page.goto(path, { waitUntil: "networkidle" });
			expect(fonts.some((u) => u.includes("alte-haas"))).toBe(expected);
		});
	}
});
