// Conventions: docs/guides/css.md. Colours are hex (not oklch), and live only in the token file.
export default {
	extends: ["stylelint-config-modern"],
	rules: {
		// `flex` and `block flex` mean the same; the long form only adds noise.
		"display-notation": null,
		// Same rules as the preset, with messages that point at our tokens instead of oklch.
		"color-no-hex": [
			true,
			{
				message: (hex) =>
					`Raw colour "${hex}". Use a colour token from src/styles/tokens.css`,
			},
		],
		"color-named": [
			"never",
			{
				message: (name) =>
					`Named colour "${name}". Use a colour token from src/styles/tokens.css`,
			},
		],
		// `overflow-block` and `overflow-inline` need Chrome 135 or Safari 26, which is not widely available
		// yet. Keep `overflow-x` and `overflow-y` (and their `overscroll-behavior` pair) until it is.
		"property-layout-mappings": [
			"flow-relative",
			{ ignoreProperties: [/^overflow-[xy]$/, /^overscroll-behavior-[xy]$/] },
		],
		"function-disallowed-list": [
			["rgb", "hsl", "hwb", "lab", "lch", "oklab"],
			{
				message: (fn) =>
					`Colour function "${fn}()". Use a colour token, or color-mix() with one for transparency`,
			},
		],
	},
	overrides: [
		{ files: ["**/*.astro"], customSyntax: "postcss-html" },
		// The palette is written in hex here, as Figma exports it. Everywhere else reads the tokens.
		{ files: ["src/styles/tokens.css"], rules: { "color-no-hex": null } },
	],
	ignoreFiles: ["src/styles/vendor/**", "dist/**"],
};
