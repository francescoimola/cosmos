// Stones scroll animation (#21): where each stone starts.
// For each width, pairs every stone in Figma's Compressed drawing (scripts/stones-source/compressed-*.svg) with the
// same stone in the Expanded drawing (src/assets/stones/expanded-*.svg), fits the move, turn and scale that carries
// the Expanded stone onto the Compressed one, and writes it to the Expanded stone as `--gather: matrix(…)`.
// The page animates each stone from that matrix to none. Re-run after updating either drawing:
//   node scripts/stones-gather.mjs
import { readFileSync, writeFileSync } from "node:fs";

// Both drawings are placed in the Stones component's 1700 × 531 box (Figma insets, as % of the box).
const BOX = { width: 1700, height: 531 };
const variants = {
	desktop: { compressed: { left: 0, top: -18.83 }, expanded: { left: -14.36, top: -6.8 } },
	mobile: { compressed: { left: 0, top: -18.83 }, expanded: { left: 0, top: -6.8 } },
};

/** Every point (end and control) of a path made of absolute M, L, H, C and Z commands. */
const points = (d) => {
	const out = [];
	const tokens = d.match(/[MLHCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
	let command = "";
	let y = 0;
	for (let i = 0; i < tokens.length; ) {
		const token = tokens[i];
		if (/[A-Z]/i.test(token)) {
			command = token.toUpperCase();
			i++;
			continue;
		}
		if (command === "H") {
			out.push([Number(token), y]);
			i++;
		} else {
			const point = [Number(token), Number(tokens[i + 1])];
			out.push(point);
			y = point[1];
			i += 2;
		}
	}
	return out;
};

/** Stone name -> its outline points, from a drawing. The first path a stone's group uses is its fill outline. */
const stones = (svg, named) => {
	const result = {};
	const groups = [...svg.matchAll(named ? /<g data-stone="(\w+)"[^>]*>\s*<use xlink:href="#([^"]+)"/g : /<g id="(\w+) stone"[^>]*>\s*<use xlink:href="#([^"]+)"/g)];
	for (const [, name, ref] of groups) {
		const d = svg.match(new RegExp(`<path id="${ref}" d="([^"]+)"`))?.[1];
		if (d) result[name.toLowerCase()] = points(d);
	}
	return result;
};

const centroid = (ps) => ps.reduce(([x, y], [a, b]) => [x + a / ps.length, y + b / ps.length], [0, 0]);
const apply = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f];

/** The similarity (scale, turn, move) that best maps paired points `from` onto `to` (least squares). */
const procrustes = (from, to) => {
	const [fx, fy] = centroid(from);
	const [tx, ty] = centroid(to);
	let sxx = 0;
	let sxy = 0;
	let norm = 0;
	from.forEach(([x, y], i) => {
		const [u, v] = [x - fx, y - fy];
		const [p, q] = [to[i][0] - tx, to[i][1] - ty];
		sxx += u * p + v * q;
		sxy += u * q - v * p;
		norm += u * u + v * v;
	});
	const a = sxx / norm;
	const b = sxy / norm;
	return [a, b, -b, a, tx - (a * fx - b * fy), ty - (b * fx + a * fy)];
};

const nearest = (p, cloud) => {
	let best = cloud[0];
	let dist = Number.POSITIVE_INFINITY;
	for (const q of cloud) {
		const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
		if (d < dist) [best, dist] = [q, d];
	}
	return [best, dist];
};

/** Fit by iterating closest points from a set of starting turns; keep the best. */
const fit = (from, to) => {
	const [fx, fy] = centroid(from);
	const [tx, ty] = centroid(to);
	const spread = (ps, [cx, cy]) => Math.sqrt(ps.reduce((s, [x, y]) => s + (x - cx) ** 2 + (y - cy) ** 2, 0) / ps.length);
	const scale = spread(to, [tx, ty]) / spread(from, [fx, fy]);
	let best = null;
	for (let k = 0; k < 12; k++) {
		const turn = (k * Math.PI) / 6;
		const a = scale * Math.cos(turn);
		const b = scale * Math.sin(turn);
		let m = [a, b, -b, a, tx - (a * fx - b * fy), ty - (b * fx + a * fy)];
		let error = 0;
		for (let step = 0; step < 40; step++) {
			const pairs = from.map((p) => nearest(apply(m, p), to));
			error = pairs.reduce((s, [, d]) => s + Math.sqrt(d), 0) / pairs.length;
			m = procrustes(from, pairs.map(([q]) => q));
		}
		if (!best || error < best.error) best = { m, error };
	}
	return best;
};

for (const [size, place] of Object.entries(variants)) {
	const expandedFile = `src/assets/stones/expanded-${size}.svg`;
	let expanded = readFileSync(expandedFile, "utf8");
	const compressed = stones(readFileSync(`scripts/stones-source/compressed-${size}.svg`, "utf8"), false);
	const finished = stones(expanded, true);
	// Compressed coordinates, moved into the Expanded drawing's coordinates.
	const dx = ((place.compressed.left - place.expanded.left) / 100) * BOX.width;
	const dy = ((place.compressed.top - place.expanded.top) / 100) * BOX.height;
	for (const [name, outline] of Object.entries(finished)) {
		const target = compressed[name]?.map(([x, y]) => [x + dx, y + dy]);
		if (!target) throw new Error(`${size}: no ${name} stone in the Compressed drawing`);
		const { m, error } = fit(outline, target);
		const [cx, cy] = centroid(outline);
		const [mx, my] = apply(m, [cx, cy]);
		const round = (n, places = 2) => Number(n.toFixed(places));
		const turn = round((Math.atan2(m[1], m[0]) * 180) / Math.PI, 1);
		const scale = round(Math.hypot(m[0], m[1]), 3);
		const gather = `translate(${round(mx - cx)}px, ${round(my - cy)}px) rotate(${turn}deg)${scale === 1 ? "" : ` scale(${scale})`}`;
		const style = `--gather: ${gather}; --gather-origin: ${round(cx)}px ${round(cy)}px`;
		console.log(`${size} ${name}: ${gather} about ${round(cx)}, ${round(cy)}; mean error ${error.toFixed(2)}`);
		expanded = expanded.replace(new RegExp(`(<g data-stone="${name}")(?: style="[^"]*")?`), `$1 style="${style}"`);
	}
	writeFileSync(expandedFile, expanded);
}
