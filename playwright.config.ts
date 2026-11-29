import { defineConfig, devices } from "@playwright/test";

/**
 * One seam: the production build, served by astro preview, in a real browser.
 * Run with `pnpm test`. The reporter is terse on purpose: a pass count plus one line per failure.
 */
export default defineConfig({
	testDir: "./tests",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: 0,
	reporter: process.env.CI ? "line" : "dot",
	use: {
		baseURL: "http://localhost:4321",
		trace: "off",
		screenshot: "off",
	},
	projects: [
		{ name: "mobile", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 364, height: 800 } } },
		{ name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1700, height: 1000 } } },
	],
	webServer: {
		command: "pnpm build && pnpm preview --port 4321 --ignore-lock",
		url: "http://localhost:4321",
		reuseExistingServer: false,
		stdout: "ignore",
		stderr: "pipe",
		timeout: 120_000,
	},
});
