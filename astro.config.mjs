import { defineConfig } from "astro/config";
import astrotation from 'astrotation';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
	site: "https://www.wearecosmos.co.uk",
	// Inline all CSS into each page. The site is four pages with ~13 KiB of
	// compressed CSS, so saving the render-blocking round trip beats caching.
	build: { inlineStylesheets: "always" },
	integrations: [astrotation(), sitemap()],
});