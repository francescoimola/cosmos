// Pre-launch check: lists every placeholder image and link left in the built site (data-todo="image" | "link"),
// and every [bracketed] note left in the content files, and exits with an error while any remain.
// Run with `pnpm check:launch`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const pages = [];
const walk = (dir) => {
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) walk(path);
		else if (name.endsWith(".html")) pages.push(path);
	}
};
walk("dist");

let total = 0;
for (const page of pages.sort()) {
	const html = readFileSync(page, "utf8");
	const counts = { image: 0, link: 0 };
	for (const [, kind] of html.matchAll(/data-todo="(image|link)"/g)) counts[kind]++;
	const links = [...html.matchAll(/<a[^>]*data-todo="link"[^>]*>([\s\S]*?)<\/a>/g)].map((m) =>
		m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 40),
	);
	if (counts.image || counts.link) {
		total += counts.image + counts.link;
		console.log(`${page.replace(/^dist\//, "/").replace(/index\.html$/, "")}: ${counts.image} images, ${counts.link} links${links.length ? ` (${[...new Set(links)].join("; ")})` : ""}`);
	}
}
const content = [];
const walkContent = (dir) => {
	for (const name of readdirSync(dir)) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) walkContent(path);
		else if (/\.(md|ya?ml|json)$/.test(name)) content.push(path);
	}
};
walkContent("src/content");
for (const file of content.sort()) {
	// [text] not followed by (url) is a note waiting for copy.
	const notes = [...readFileSync(file, "utf8").matchAll(/\[([^\]\n]+)\](?!\()/g)].map((m) => m[1]);
	if (notes.length) {
		total += notes.length;
		console.log(`${file}: ${notes.map((n) => `[${n}]`).join(", ")}`);
	}
}

console.log(total ? `${total} placeholders left before launch.` : "No placeholders left.");
process.exit(total ? 1 : 0);
