# Writing CSS on this site

The rules every stylesheet follows. If you're new here, read this once, then keep it open while you work. The reasons behind them are in ADR 9 (`docs/adr/0009-cube-css-with-cu-and-graffiti.md`), ADR 3 (spacing) and ADR 4 (type and grid).

The code is still being brought in line with this guide, one change at a time, in the [CSS conventions and clean-up](https://github.com/francescoimola/cosmos/issues/29) map. Where code and guide disagree, the guide wins: follow it in anything you touch.

## The method: CUBE CSS

Every rule belongs to one of these kinds, and each kind has a place:

| Kind | What it is | Where it lives |
| --- | --- | --- |
| Tokens | Design values as custom properties: colours, space, type, sizes | `src/styles/tokens.css`, `src/styles/tokens-fluid.css` |
| Base | Element defaults: body type, headings, links, focus ring, skip link | `src/styles/base.css` |
| Compositions | Layout that arranges other things: `.page-grid`, `.section`, `.flow` | `src/styles/global.css` |
| Blocks | One component's own look | The `<style>` block in that component's `.astro` file |
| Utilities | One job, used anywhere: `.visually-hidden` | `src/styles/global.css` |

Graffiti's accordion, dialog and dropdown styles sit in `src/styles/vendor/graffiti/`. Never edit them: set the variables they read in `src/styles/graffiti-map.css` instead.

## Cascade layers

The layer order is declared once, in `src/styles/layers.css`:

```css
@layer normalize, base, graffiti, compositions, blocks, utilities;
```

A later layer always wins over an earlier one, whatever the selector. So:

- A block never needs a heavier selector or `!important` to beat a base style.
- A utility always wins over a block.
- Base sits below Graffiti on purpose: our element defaults never override Graffiti's components.

Put every rule in its layer. In a component, import the order first, then wrap the rules:

```astro
<style>
	@import "../styles/layers.css";

	@layer blocks {
		.price-card {
			padding: var(--space-s);
		}
	}
</style>
```

The import is not optional. The build can put any stylesheet first, and layers rank in the order they first appear, so a component that only says `@layer blocks` can end up at the bottom of the order and lose to base. Stating the order in every stylesheet makes it the same wherever the stylesheet lands.

Tokens (`:root` custom properties) don't need a layer. Nothing else is left unlayered: unlayered styles beat every layer, which is exactly the surprise layers are there to prevent.

`!important` is rare, and each use says why in a comment. Inside layers it runs backwards: an `!important` declaration in an earlier layer beats one in a later layer. The reduced-motion reset in `base.css` relies on that.

## Tokens only

No raw colours or numbers in a rule. Read a token.

```css
/* No */
.note {
	color: #2e2e26;
	margin-block-start: 24px;
}

/* Yes */
.note {
	color: var(--color-text);
	margin-block-start: var(--space-s);
}
```

- **Colours** are written in hex, and only in `tokens.css`, as Figma exports them. `pnpm colours` (`scripts/colour-tokens.mjs`) then writes a generated block below them: every colour again in OKLCH inside `@supports`, with the hex as fallback, and the AA shades (`--azure-aa` and the rest), the brand colours darkened in OKLCH lightness until white text on them passes 4.5:1. **Run it after any palette change:** browsers read the OKLCH copy, so a new hex value does nothing on screen until you do. `pnpm lint:css` and `pnpm check:launch` fail while the block is out of date. Never edit the generated block by hand. Where text meets a brand colour, use `--color-brand-strong` (the theme's AA shade) and `--color-text-invert` (white). Components read the semantic names (`--color-text`, `--color-brand`, `--color-surface`), not the palette names (`--lime-700`), unless no semantic name fits. For transparency, mix a token: `color-mix(in srgb, var(--neutral-950) 25%, transparent)`. Stylelint rejects hex anywhere else, and `rgb()`, `hsl()` and named colours everywhere.
- **Space** uses the six spacing tokens in `tokens-fluid.css` (ADR 3). XL and 2XL are written as formulas where used: `calc(var(--space-l) + var(--space-s))` and `calc(var(--space-l) * 2)`.
- **Type** uses the `--step-*` sizes in `tokens-fluid.css` (ADR 4). Don't edit those numbers by hand: they come from the Utopia generator.
- **Sizes, timings and strokes** have tokens too (`--size-icon`, `--duration-base`, `--stroke-width`). If you need a value that has no token, add the token to `tokens.css` first, with a comment saying where it comes from in Figma.

`0`, `1`, `100%` and similar are fine as they are.

## Logical properties

Write sizes and sides by flow, not by screen direction. It's the same result in English, and Stylelint enforces it.

| Instead of | Write |
| --- | --- |
| `width`, `height` | `inline-size`, `block-size` |
| `max-width` | `max-inline-size` |
| `margin-top`, `margin-bottom` | `margin-block-start`, `margin-block-end` |
| `padding-left`, `padding-right` | `padding-inline` (or `-start`, `-end`) |
| `top`, `left` | `inset-block-start`, `inset-inline-start` |
| `100vw`, `100dvh` | `100vi`, `100dvb` |

Scrolling is the exception: keep `overflow-x` and `overflow-y` (and `overscroll-behavior-x`), because `overflow-inline` and `overflow-block` need Chrome 135 or Safari 26 and a scrolling panel that stops scrolling is worse than a physical name. Move to the logical names once they are widely available.

`padding: var(--space-s)` with one value is fine. With two or more values, split it into `padding-block` and `padding-inline`.

## One breakpoint

Mobile styles come first. The desktop layout starts at 59.1875em, always written like this:

```css
@media (width >= 59.1875em) {
	/* desktop */
}
```

Not `min-width`, not a different number, not a custom media query. For the odd mobile-only rule: `@media (width < 59.1875em)`.

Users who ask for reduced motion get the finished state, with no animation:

```css
@media (prefers-reduced-motion: reduce) {
	/* … */
}
```

## Newer CSS and older browsers

The build doesn't rewrite modern CSS for older browsers: autoprefixer adds prefixes and cssnano minifies, nothing more. Whatever you write is what browsers get.

The site supports `>0.3%, baseline widely available with downstream, not chrome < 125, not and_uc > 0` (in `package.json`, under `browserslist`). The last two drop Chrome 109 and UC Browser, which lack nesting and `subgrid` (ADR 9). Before using a feature, check it on [Baseline](https://web.dev/baseline) or [Can I use](https://caniuse.com):

- **Widely available**: use it.
- **Newly available or limited**: only as an enhancement. The page must still work and look right without it. Where CSS can't get there, a small script fills the gap (ADR 9).

## Checking your work

```sh
pnpm lint:css    # Stylelint: conventions above
pnpm typecheck   # astro check
```

Fix what Stylelint reports rather than silencing it. Many problems fix themselves with `pnpm lint:css --fix`; read the diff afterwards. Biome formats the files.

Then look at the page in Polypane, all panes, with the overflow, console and accessibility tools. Unless your change is meant to look different, nothing on any page should.
