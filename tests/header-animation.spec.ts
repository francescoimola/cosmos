import { expect, type Page, test } from "@playwright/test";

/** Header animation (#17, ADR 7): on the desktop homepage the Expanded header becomes the Compressed header. */
test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "desktop homepage only");

const header = (page: Page) => page.locator(".site-header");
const scrollTo = async (page: Page, y: number) => {
	await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
	// Two frames: the scroll timeline (or the fallback script) catches up.
	await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
};

/** Where the visible "cosmos" ends up, compared with the wordmark of an inner page's Compressed header. */
const cosmosBox = (page: Page) => page.locator(".tagline__cosmos").boundingBox();
const wordmarkBox = async (page: Page) => {
	await page.goto("/about/");
	const box = await page.locator(".site-header__wordmark").boundingBox();
	await page.goto("/");
	return box;
};
const visibleHeight = (page: Page) =>
	header(page).evaluate((el) => {
		const r = el.getBoundingClientRect();
		const inset = getComputedStyle(el).clipPath.match(/inset\(([^)]*)\)/)?.[1].split(/\s+/).map(Number.parseFloat) ?? [0, 0, 0, 0];
		return r.height - (inset[2] ?? 0);
	});

test.describe("Header animation", () => {
	test("starts Expanded, with the whole tagline showing", async ({ page }) => {
		await page.goto("/");
		await expect(header(page)).toHaveAttribute("data-animated", "");
		await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("clip-path", /none|inset\(0px( 0px)*\)/);
		expect(await visibleHeight(page)).toBeGreaterThan(250);
	});

	test("scrolled, it is the Compressed header: cosmos in the wordmark's place, the nav on the first row", async ({ page }) => {
		const target = await wordmarkBox(page);
		await scrollTo(page, 1500);
		await expect.poll(() => visibleHeight(page)).toBeLessThan(170);
		const cosmos = await cosmosBox(page);
		expect(Math.abs((cosmos?.x ?? 0) - (target?.x ?? 0))).toBeLessThan(3);
		expect(Math.abs((cosmos?.width ?? 0) - (target?.width ?? 0))).toBeLessThan(3);
		const nav = await page.locator(".site-nav").boundingBox();
		expect(nav?.y).toBeCloseTo(20, 0);
	});

	test("after a resize, the Compressed header still shows only cosmos", async ({ page }) => {
		await page.goto("/");
		await scrollTo(page, 1500);
		for (const width of [1200, 1500, 1100]) {
			await page.setViewportSize({ width, height: 1000 });
			await scrollTo(page, 1500);
			// The clip, in the h1's own box, must end where "cosmos" ends. Read the boxes with the animation off.
			const overshoot = await page.locator(".site-header h1").evaluate((h1) => {
				const cosmos = h1.querySelector<HTMLElement>(".tagline__cosmos");
				if (!cosmos) return Number.POSITIVE_INFINITY;
				const inset = getComputedStyle(h1).clipPath.match(/inset\(([^)]*)\)/)?.[1].split(/\s+/).map(Number.parseFloat) ?? [0, 0, 0, 0];
				h1.style.setProperty("animation", "none", "important");
				h1.style.setProperty("transform", "none", "important");
				const box = h1.getBoundingClientRect();
				const word = cosmos.getBoundingClientRect();
				h1.style.removeProperty("animation");
				h1.style.removeProperty("transform");
				return Math.max(box.right - (inset[1] ?? 0) - word.right, box.bottom - (inset[2] ?? 0) - word.bottom);
			});
			expect(overshoot, `at ${width}px`).toBeLessThan(2);
		}
	});

	test("the large logo scales with the screen, within one column, and ends at the Compressed size", async ({ page }) => {
		await page.goto("/about/");
		const icon = page.locator(".site-header__icon");
		await page.goto("/");
		for (const [width, expected] of [
			[1024, 48],
			[1362, 64],
			[1700, 80],
			[1100, 51.6],
		]) {
			await page.setViewportSize({ width, height: 1000 });
			await scrollTo(page, 0);
			await expect.poll(async () => (await icon.boundingBox())?.width, { message: `at ${width}px` }).toBeCloseTo(expected, 0);
			const column = await header(page).evaluate((el) => Number.parseFloat(getComputedStyle(el).gridTemplateColumns));
			expect((await icon.boundingBox())?.width).toBeLessThanOrEqual(column);
			await scrollTo(page, 1500);
			const target = await page.evaluate(() => {
				const probe = document.createElement("div");
				probe.style.cssText = "position:absolute;inline-size:var(--size-logo-icon)";
				document.body.append(probe);
				const size = probe.getBoundingClientRect().width;
				probe.remove();
				return size;
			});
			await expect.poll(async () => (await icon.boundingBox())?.width, { message: `compressed at ${width}px` }).toBeCloseTo(target, 0);
		}
	});

	test("the large logo's top meets the tall letters, and ends in the Compressed logo's place", async ({ page }) => {
		const icon = page.locator(".site-header__icon");
		await page.goto("/about/");
		for (const width of [1100, 1700]) {
			await page.setViewportSize({ width, height: 1000 });
			await page.goto("/about/");
			const compressed = (await icon.boundingBox())?.y ?? 0;
			await page.goto("/");
			await page.evaluate(() => document.fonts.ready);
			// The top of the "h" in "hosts", from the font's own metrics.
			const letters = await page.locator(".tagline__cosmos").evaluate((el) => {
				const ctx = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;
				ctx.font = getComputedStyle(el).font;
				const m = ctx.measureText("h");
				const box = el.getBoundingClientRect();
				const leading = (box.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2;
				return box.top + leading + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
			});
			await expect.poll(async () => Math.abs(((await icon.boundingBox())?.y ?? 0) - letters), { message: `at ${width}px` }).toBeLessThan(1);
			await scrollTo(page, 1500);
			await expect.poll(async () => Math.abs(((await icon.boundingBox())?.y ?? 0) - compressed), { message: `compressed at ${width}px` }).toBeLessThan(1);
		}
	});

	test("the tagline h1 stays in the accessibility tree after scrolling", async ({ page }) => {
		await page.goto("/");
		await scrollTo(page, 2000);
		const h1 = page.getByRole("heading", { level: 1 });
		await expect(h1).toHaveCount(1);
		await expect(h1).toHaveAccessibleName(/^cosmos hosts movement and rest sessions .+ alive\.$/);
		await expect(h1).toHaveCSS("display", "block");
		await expect(h1).toHaveCSS("visibility", "visible");
	});

	test("no layout shift as the header changes", async ({ page }) => {
		await page.goto("/");
		await page.evaluate(() => {
			(window as unknown as { shifts: number }).shifts = 0;
			new PerformanceObserver((list) => {
				for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
					if (!entry.hadRecentInput) (window as unknown as { shifts: number }).shifts += entry.value;
			}).observe({ type: "layout-shift", buffered: false });
		});
		const before = await page.locator("main").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
		for (const y of [50, 120, 200, 400, 0]) await scrollTo(page, y);
		const after = await page.locator("main").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
		expect(after).toBe(before);
		expect(await page.evaluate(() => (window as unknown as { shifts: number }).shifts)).toBe(0);
	});

	test("reduced motion: the Compressed header with no animation", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
		await expect(header(page)).not.toHaveAttribute("data-scrub", "");
		await scrollTo(page, 1500);
		await expect(header(page)).toHaveAttribute("data-compressed", "");
		await expect(page.locator(".tagline__rest")).toHaveCSS("opacity", "0", { timeout: 250 });
		// base.css shortens any transition to 0.01s under reduced motion, so allow that moment, no more.
		await expect
			.poll(() => header(page).evaluate((el) => el.getAnimations({ subtree: true }).length), { timeout: 250, intervals: [20] })
			.toBe(0);
		expect(await visibleHeight(page)).toBeLessThan(170);
	});

	for (const width of [1069, 1700]) {
		test(`at ${width}px, "What's on" is clear of the Expanded header, on load and from its link`, async ({ page }) => {
			await page.setViewportSize({ width, height: 700 });
			await page.goto("/");
			await page.evaluate(() => document.fonts.ready);
			const title = page.locator("#whats-on-title");
			// From the bottom of the header's visible fill to the top of the title.
			const gap = async () => ((await title.boundingBox())?.y ?? 0) - (await visibleHeight(page));
			await expect.poll(gap).toBeGreaterThanOrEqual(39.5);
			await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^What.s on$/ }).click();
			await expect(page).toHaveURL(/#whats-on$/);
			await expect.poll(gap).toBeGreaterThanOrEqual(0);
			await expect(page.locator("#whats-on .whats-on__body")).toBeInViewport();
		});
	}

	test("the header's fill shortens steadily with the scroll, with no jump", async ({ page }) => {
		await page.goto("/");
		await expect(header(page)).toHaveAttribute("data-scrub", "");
		const full = await visibleHeight(page);
		const collapse = await header(page).evaluate((el) => Number.parseFloat(el.style.getPropertyValue("--collapse")));
		for (const part of [0.25, 0.5, 0.75, 1]) {
			await scrollTo(page, collapse * part);
			await expect.poll(async () => Math.abs((await visibleHeight(page)) - (full - collapse * part)), { message: `at ${part}` }).toBeLessThan(2);
		}
	});

	test("the other words fade out with the wipe and back in, and cosmos doesn't", async ({ page }) => {
		await page.goto("/");
		await expect(header(page)).toHaveAttribute("data-scrub", "");
		const collapse = await header(page).evaluate((el) => Number.parseFloat(el.style.getPropertyValue("--collapse")));
		const rest = page.locator(".tagline__rest");
		await expect(rest).toHaveCSS("opacity", "1");
		await scrollTo(page, collapse / 4);
		await expect.poll(async () => Number(await rest.evaluate((el) => getComputedStyle(el).opacity))).toBeCloseTo(0.5, 1);
		await expect(page.locator(".tagline__cosmos")).toHaveCSS("opacity", "1");
		await scrollTo(page, 1500);
		await expect(rest).toHaveCSS("opacity", "0");
		await expect(page.locator(".tagline__cosmos")).toHaveCSS("opacity", "1");
		await page.setViewportSize({ width: 1100, height: 1000 });
		await scrollTo(page, 1500);
		await expect(rest).toHaveCSS("opacity", "0");
		await scrollTo(page, 0);
		await expect(rest).toHaveCSS("opacity", "1");
	});

	test("without scroll-driven animation, the script switches at a threshold", async ({ page }) => {
		await page.addInitScript(() => {
			const supports = CSS.supports.bind(CSS);
			CSS.supports = ((...args: [string, string?]) =>
				String(args.join(":")).includes("animation-timeline") ? false : supports(...(args as [string]))) as typeof CSS.supports;
		});
		await page.goto("/");
		await expect(header(page)).toHaveAttribute("data-animated", "");
		await expect(header(page)).not.toHaveAttribute("data-scrub", "");
		await expect(header(page)).not.toHaveAttribute("data-compressed", "");
		// The script measures again once fonts load, which applies the state with no transition.
		await page.evaluate(() => document.fonts.ready);
		await scrollTo(page, 1500);
		await expect(header(page)).toHaveAttribute("data-compressed", "");
		// The fade and the wipe run together, as transitions.
		const running = () =>
			header(page).evaluate((el) => el.getAnimations({ subtree: true }).map((a) => (a as CSSTransition).transitionProperty));
		expect(await running()).toEqual(expect.arrayContaining(["opacity", "clip-path"]));
		await expect(page.locator(".tagline__rest")).toHaveCSS("opacity", "0");
		await expect.poll(() => visibleHeight(page)).toBeLessThan(170);
		// A resize keeps only "cosmos", without replaying the fade.
		await page.setViewportSize({ width: 1200, height: 1000 });
		await expect(page.locator(".tagline__rest")).toHaveCSS("opacity", "0", { timeout: 100 });
		await scrollTo(page, 0);
		await expect(header(page)).not.toHaveAttribute("data-compressed", "");
		await expect(page.locator(".tagline__rest")).toHaveCSS("opacity", "1");
	});

	test("inner pages keep the Compressed header, with no animation", async ({ page }) => {
		await page.goto("/about/");
		await expect(header(page)).not.toHaveAttribute("data-animated", "");
	});
});

test.describe("Without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("\"What's on\" is clear of the Expanded header, which shows the whole tagline", async ({ page }) => {
		await page.setViewportSize({ width: 1024, height: 700 });
		await page.goto("/");
		await expect(page.locator(".tagline__rest")).toHaveCSS("opacity", "1");
		const header = await page.locator(".site-header").boundingBox();
		const title = await page.locator("#whats-on-title").boundingBox();
		expect((title?.y ?? 0) - ((header?.y ?? 0) + (header?.height ?? 0))).toBeGreaterThanOrEqual(39.5);
	});
});
