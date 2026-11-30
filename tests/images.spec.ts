import { expect, type Page, test } from "@playwright/test";

/** Image formats and loading (#24, ADR 5): AVIF first with a WebP fallback; hidden one-size-only images never fetched. */

/** Scrolls to the bottom in steps, so every lazy image near the viewport gets its chance to load. */
async function scrollThrough(page: Page) {
	await page.evaluate(async () => {
		for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
			window.scrollTo(0, y);
			await new Promise((r) => setTimeout(r, 50));
		}
	});
}

test.describe("Footer art", () => {
	test("each layer is one picture: an AVIF source before the WebP img, at several widths", async ({ page }) => {
		await page.goto("/");
		const layers = page.locator(".site-footer__art picture");
		await expect(layers).toHaveCount(2);
		for (const layer of await layers.all()) {
			const children = await layer.evaluate((el) => [...el.children].map((c) => `${c.tagName.toLowerCase()}:${c.getAttribute("type") ?? ""}`));
			expect(children).toEqual(["source:image/avif", "img:"]);
			await expect(layer.locator("source")).toHaveAttribute("srcset", /\.avif 480w, .+\.avif \d+w/);
			await expect(layer.locator("img")).toHaveAttribute("src", /\.webp$/);
			await expect(layer.locator("img")).toHaveAttribute("srcset", /\.webp 480w, .+\.webp \d+w/);
		}
	});

	test("Chrome loads the AVIF of both layers", async ({ page }) => {
		await page.goto("/");
		await scrollThrough(page);
		const imgs = page.locator(".site-footer__art picture img");
		for (const [i, layer] of ["sky", "rocks"].entries()) {
			const img = imgs.nth(i);
			await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
			const src = await img.evaluate((el: HTMLImageElement) => el.currentSrc);
			expect(src).toContain(`/${layer}.`);
			expect(src).toMatch(/\.avif$/);
		}
	});
});

const pages = ["/", "/about/", "/faq/", "/access/"];

test.describe("Image slots with a photo", () => {
	for (const path of pages) {
		test(`${path} offers AVIF with a WebP fallback, at several widths`, async ({ page }) => {
			await page.goto(path);
			const slots = await page.locator("img.image-slot").all();
			if (!slots.length) test.info().annotations.push({ type: "note", description: `${path}: no image slot has a photo yet` });
			for (const slot of slots) {
				const picture = slot.locator("xpath=..");
				await expect(picture).toHaveJSProperty("tagName", "PICTURE");
				await expect(picture.locator("source")).toHaveAttribute("type", "image/avif");
				await expect(picture.locator("source")).toHaveAttribute("srcset", /\.avif 480w, .+\.avif \d+w/);
				await expect(slot).toHaveAttribute("srcset", /\.webp 480w, .+\.webp \d+w/);
			}
		});

		test(`${path} loads AVIF for slots shown at this width, and never fetches the other width's`, async ({ page }, info) => {
			const requested: string[] = [];
			page.on("request", (r) => requested.push(new URL(r.url()).pathname));
			await page.goto(path);
			await scrollThrough(page);
			const hidden = info.project.name === "desktop" ? "mobile" : "desktop";
			const slots = await page.locator("img.image-slot").all();
			const candidatesOf = (slot: (typeof slots)[number]) =>
				slot.evaluate((img) =>
					[...img.parentElement!.querySelectorAll("source, img")].flatMap((el) =>
						(el.getAttribute("srcset") ?? "").split(",").map((c) => c.trim().split(" ")[0]),
					),
				);
			// A photo can be reused in a shown slot, so only files no shown slot offers count as leaks.
			const shownFiles = new Set<string>();
			const hiddenFiles = new Set<string>();
			for (const slot of slots) {
				const target = (await slot.getAttribute("data-only")) === hidden ? hiddenFiles : shownFiles;
				for (const url of await candidatesOf(slot)) target.add(url);
			}
			expect(requested.filter((u) => hiddenFiles.has(u) && !shownFiles.has(u))).toEqual([]);
			for (const slot of slots) {
				if ((await slot.getAttribute("data-only")) === hidden) continue;
				await slot.scrollIntoViewIfNeeded();
				await expect.poll(() => slot.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/\.avif$/);
			}
		});
	}
});

test("the first session type photo loads straight away; the rest wait", async ({ page }) => {
	await page.goto("/");
	const slots = page.locator(".session-type img.image-slot");
	for (const [i, slot] of (await slots.all()).entries()) {
		if (i === 0) {
			await expect(slot).toHaveAttribute("loading", "eager");
			await expect(slot).toHaveAttribute("fetchpriority", "high");
		} else {
			await expect(slot).toHaveAttribute("loading", "lazy");
		}
	}
});
