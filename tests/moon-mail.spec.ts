import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Moon mail (#13, ADR 11): our own form posting to Kit, opened in a modal from the Newsletter banner. */
const KIT = "https://app.kit.com/forms/10242133/subscriptions";

test.describe("Moon mail", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("Get our moon mail opens the form in a modal; Escape closes it and focus returns", async ({ page }) => {
		const open = page.getByRole("link", { name: "Get our moon mail" });
		const dialog = page.getByRole("dialog", { name: "Get your moon mail" });
		await expect(dialog).toBeHidden();
		await open.click();
		await expect(dialog).toBeVisible();
		await expect(dialog.getByRole("textbox", { name: "Email address" })).toBeFocused();
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(open).toBeFocused();
	});

	test("the Close button closes the modal", async ({ page }) => {
		await page.getByRole("link", { name: "Get our moon mail" }).click();
		const dialog = page.getByRole("dialog", { name: "Get your moon mail" });
		await dialog.getByRole("button", { name: "Close" }).click();
		await expect(dialog).toBeHidden();
	});

	test("one labelled email field, posting to Kit form 10242133", async ({ page }) => {
		await page.getByRole("link", { name: "Get our moon mail" }).click();
		const field = page.getByRole("textbox", { name: "Email address" });
		await expect(field).toHaveAttribute("type", "email");
		await expect(field).toHaveAttribute("name", "email_address");
		await expect(field).toHaveAttribute("required", "");
		await expect(field).toHaveAttribute("autocomplete", "email");
		const form = page.locator("form.moon-mail__form");
		await expect(form).toHaveAttribute("action", KIT);
		await expect(form).toHaveAttribute("method", "post");
		await expect(form.locator("input:not([type=hidden])")).toHaveCount(1);
	});

	test("the open modal has no WCAG 2.2 AA axe violations", async ({ page }) => {
		await page.getByRole("link", { name: "Get our moon mail" }).click();
		await expect(page.getByRole("dialog")).toBeVisible();
		// Wait for the fade-in to finish, or contrast is measured part-way through it.
		await expect(page.locator("#moon-mail")).toHaveCSS("opacity", "1");
		// Off-white on Apricot 500 (the Subscribe button) is the contrast pair accepted for buttons in a11y.spec.ts.
		const result = await new AxeBuilder({ page })
			.include("#moon-mail")
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
			.exclude(".moon-mail__submit")
			.analyze();
		expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
	});

	test("loads no Kit script", async ({ page }) => {
		await expect(page.locator("script[src*='kit.com'], script[src*='ck.5']")).toHaveCount(0);
	});

	test("an empty or invalid address shows an error tied to the field", async ({ page }) => {
		await page.getByRole("link", { name: "Get our moon mail" }).click();
		const dialog = page.getByRole("dialog");
		const field = dialog.getByRole("textbox", { name: "Email address" });
		await dialog.getByRole("button", { name: "Subscribe" }).click();
		await expect(field).toHaveAttribute("aria-invalid", "true");
		const error = dialog.locator(".moon-mail__error");
		await expect(error).toBeVisible();
		await expect(field).toHaveAccessibleDescription((await error.textContent()) ?? "");
		await expect(field).toBeFocused();

		await field.fill("not-an-address");
		await dialog.getByRole("button", { name: "Subscribe" }).click();
		await expect(field).toHaveAttribute("aria-invalid", "true");

		await field.fill("you@example.com");
		await expect(field).not.toHaveAttribute("aria-invalid", "true");
		await expect(error).toBeHidden();
	});

	/** Submission with fetch (#22): Kit allows any origin and answers JSON when asked for it. */
	const subscribe = async (page: import("@playwright/test").Page) => {
		await page.getByRole("link", { name: "Get our moon mail" }).click();
		await page.getByRole("textbox", { name: "Email address" }).fill("moon@example.com");
		await page.getByRole("button", { name: "Subscribe" }).click();
	};

	test("submitting posts the address to Kit with fetch and shows our success message (mocked)", async ({ page }) => {
		let body = "";
		let accept = "";
		await page.route(KIT, async (route) => {
			body = route.request().postData() ?? "";
			accept = (await route.request().allHeaders()).accept ?? "";
			await route.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"status":"success","redirect_url":""}' });
		});
		await subscribe(page);
		await expect.poll(() => body).toContain("email_address=moon%40example.com");
		expect(accept).toContain("application/json");
		const done = page.getByText("Success! Now check your email to confirm your subscription.");
		await expect(done).toBeVisible();
		await expect(done).toBeFocused();
		await expect(page.getByRole("textbox", { name: "Email address" })).toBeHidden();
		await expect(page).toHaveURL(/\/$|#moon-mail$/);
	});

	for (const [name, fulfil] of [
		["Kit refuses it", { status: 422, contentType: "application/json", body: '{"status":"failed","errors":{"messages":["Email address is invalid"]}}' }],
		["Kit is down", { status: 500, contentType: "text/html", body: "<p>Error</p>" }],
	] as const) {
		test(`when ${name}, our error message shows and the address stays (mocked)`, async ({ page }) => {
			await page.route(KIT, (route) => route.fulfill({ ...fulfil, headers: { "access-control-allow-origin": "*" } }));
			await subscribe(page);
			const alert = page.getByRole("alert");
			await expect(alert).toHaveText("That didn’t go through. Please try again in a moment.");
			await expect(page.getByRole("textbox", { name: "Email address" })).toHaveValue("moon@example.com");
			await expect(page.getByRole("button", { name: "Subscribe" })).toBeEnabled();
		});
	}

	test("without a connection, our error message shows", async ({ page }) => {
		await page.route(KIT, (route) => route.abort("internetdisconnected"));
		await subscribe(page);
		await expect(page.getByRole("alert")).toHaveText("That didn’t go through. Please try again in a moment.");
	});

	test("a second click while sending posts once", async ({ page }) => {
		let posts = 0;
		await page.route(KIT, async (route) => {
			posts++;
			await new Promise((r) => setTimeout(r, 300));
			await route.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"status":"success"}' });
		});
		await subscribe(page);
		await page.getByRole("button", { name: "Subscribe" }).click({ force: true, timeout: 1000 }).catch(() => {});
		await expect(page.getByText(/^Success!/)).toBeVisible();
		expect(posts).toBe(1);
	});

	test("without JavaScript the link shows the form in the page, and it still posts to Kit", async ({ browser }, info) => {
		const context = await browser.newContext({
			javaScriptEnabled: false,
			viewport: info.project.name === "desktop" ? { width: 1700, height: 1000 } : { width: 364, height: 800 },
		});
		const page = await context.newPage();
		let posted = false;
		await page.route(KIT, async (route) => {
			posted = route.request().method() === "POST";
			await route.fulfill({ contentType: "text/html", body: "<p>Success!</p>" });
		});
		await page.goto("/");
		await page.getByRole("link", { name: "Get our moon mail" }).click();
		const field = page.getByRole("textbox", { name: "Email address" });
		await expect(field).toBeVisible();
		await expect(page.locator("#moon-mail")).toHaveCSS("opacity", "1");
		await field.fill("moon@example.com");
		await page.getByRole("button", { name: "Subscribe" }).click();
		await expect.poll(() => posted).toBe(true);
		await context.close();
	});
});
