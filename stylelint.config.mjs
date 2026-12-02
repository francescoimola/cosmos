export default {
	extends: ["stylelint-config-modern"],
	overrides: [{ files: ["**/*.astro"], customSyntax: "postcss-html" }],
	ignoreFiles: ["src/styles/vendor/**", "dist/**"],
};
