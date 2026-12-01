import { defineConfig } from "astro/config";
import astrotation from 'astrotation';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
	site: "https://www.wearecosmos.co.uk",
	integrations: [astrotation(), sitemap()],
});