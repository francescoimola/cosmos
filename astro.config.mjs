import { defineConfig } from "astro/config";
import astrotation from 'astrotation';

// https://astro.build/config
export default defineConfig({
	site: "https://www.wearecosmos.co.uk",
	integrations: [astrotation()],
});