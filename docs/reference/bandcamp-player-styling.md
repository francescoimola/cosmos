# Styling the Bandcamp music player

How to give the music player ([bandcamp-player.md](bandcamp-player.md)) the site's own look. The prototype was styled with a placeholder system: Helvetica, a vermilion accent, warm paper, after Massimo Vignelli's Canon. **That look is not the site's look.** The site's design will come from Figma. This guide separates what must stay true whatever the design from what the design is free to change.

## Where the style comes from

Use the first source that exists, and fall back to the next for anything it doesn't cover:

1. **A Figma component for this widget.** If the connected Figma files contain a music player, playlist or audio widget component, it's the authority on the widget's look: spacing, type, colour, borders, icons and states. Follow it closely.
2. **The site's design system.** Figma variables or styles, or the site's existing tokens and components. Use them for everything the component doesn't specify. The widget should look like it belongs with the site's other small UI (buttons, lists, cards).
3. **The prototype's defaults.** Use the [prototype](reference/bandcamp-player-prototype.html) only for **proportions and behaviour** that neither source covers: the stacked structure, the row rhythm, the hint's placement. Never for its fonts or colours.

If a Figma component contradicts a **constraint** below, follow the constraint and tell the developer what you changed and why. If it contradicts a **default**, follow Figma.

## Constraints (keep whatever the design)

These come from Bandcamp's embed, from accessibility, or from problems found in testing.

- **The player area is at least 370px wide on desktop,** or Bandcamp hides its logo. The widget can be wider. On phones it can't be, which is acceptable.
- **The slot is exactly the embed's height** (42px for the small player) plus its borders, and stays that height when empty.
- **The embed's colours are limited to `bgcol` and `linkcol`** (hex without `#`). Set them from the widget's surface and text colours so the iframe blends in, and switch them with any dark theme. No CSS `filter` on the iframe.
- **The stack order is fixed:** player, playlist, bar, in one connected unit that unfolds upward from the bar. The bar never moves when the panel opens or closes.
- **The hint stays legible over any page content:** give it a background, the page colour or a surface, never bare text. Keep it small and quiet.
- **The selected track must be unmistakable** without relying on colour alone: ♪ replaces the number, plus a colour or fill change.
- **At-rest dimming stays subtle:** about 0.7 opacity on the playlist's contents, never the box itself (page text must not show through). Lower values read as "disabled".
- **Nothing important appears on hover alone.** Hover effects are optional extras, and phones never see them.
- **Contrast:** all text, including muted text and the dimmed state, meets WCAG AA at its size.
- **Focus:** every button has a visible `:focus-visible` style. The toggle and Off must stay reachable by keyboard.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, every transition becomes instant.

## Defaults (change freely to match the design)

The prototype used these. Replace them with the site's choices.

| Element | Prototype default | What to take from the design |
|---|---|---|
| Typeface | Helvetica, one family throughout | The site's UI/body face |
| Type sizes | 14px rows, 12px uppercase bar, 11px footer and hint | The site's small-UI scale. Keep the bar as the strongest label and the footer and hint as the quietest. |
| Surface / text | White box, near-black ink | The site's surface and text tokens |
| Selected track | Accent fill (vermilion) with white text | The site's accent or "active" style |
| Hover on rows and buttons | Instant ink/surface inversion | The site's hover style |
| Borders | 1.5px outer stroke, 1px inner dividers | The site's border tokens. Keep a single shared line between parts. |
| Footer | Tinted band (8% ink on surface), muted text | Any treatment that reads as frame, not as another track row |
| Empty slot | Faint diagonal stripes, "Nothing playing" | Any quiet placeholder, no ▶ symbol |
| Corners, shadows | Square corners, no shadow | The site's choice. The client removed the shadow in the prototype, so keep cards flat unless Figma says otherwise. |
| Icons | `+`/`−` text, inline SVG power icon | The site's icon set, if it has one |
| Position | Fixed, 16px from bottom-right | The site's spacing grid, avoiding collisions with other fixed UI (cookie banners, chat buttons) |
| Motion | One duration (240ms), one easing (`cubic-bezier(.2,0,0,1)`), 800ms pause before dimming. Structural moves slide without fading. | The site's motion tokens. Keep to one duration and easing family. |

### Shared lines without doubled borders

The three parts touch. Each part after the first overlaps the previous one by one stroke width, so every dividing line is drawn once:

```css
.panel-inner .playlist   { margin-top:    calc(-1 * var(--stroke)); }
.panel-inner > :last-child { margin-bottom: calc(-1 * var(--stroke)); } /* overlaps the bar */
```

If the design has no outer borders (for example, a filled surface), drop this and separate the parts with dividers only.

## Token map

The prototype's widget reads only these custom properties. Map each to a site token. Don't copy the prototype's values.

| Prototype variable | Meaning | Map to |
|---|---|---|
| `--ink` | Text, borders, hover fill | Site text or foreground colour |
| `--paper` | Widget surface | Site surface or card colour |
| `--accent` | Selected track fill | Site accent or active colour |
| `--page`, `--text` | Page background and text (used by the hint's backing) | Site page background and text |
| `--stroke` | Outer border width | Site border width |
| `--rule-minor` | Inner divider width | Site divider width |
| `--face` | Typeface | Site UI font stack |
| `--motion`, `--ease`, `--linger` | Duration, easing, pause before dimming | Site motion tokens (keep the pause at around 800ms) |

In dark mode, swap `--ink` and `--paper` (the prototype's `.music.dark`) and rebuild the embed URL with matching `bgcol`/`linkcol`.

## Reading a Figma component

When a Figma component for the widget exists:

1. **Read its variants as states.** Expect, or ask for, at least:
   - closed
   - open with no track
   - open with a track loaded
   - at rest (dimmed)
   - row: default / hover / focus / selected
   - long-list scrolling

   Any state missing from Figma: derive it from the nearest variant and the site's tokens.
2. **Treat the Bandcamp area as a fixed box.** Figma may show a mock embed. Size the real iframe's slot from it but keep the 370px and 42px constraints. You can't restyle the embed's insides to match the mock.
3. **Use the component's tokens, not hard-coded values.** If it binds Figma variables, map them to the site's CSS variables rather than copying hex and pixel values.
4. **Keep the behaviour from [bandcamp-player.md](bandcamp-player.md),** even if the Figma prototype implies something else, such as autoplay or a custom play button. Point out the conflict instead of faking it.

## Checklist

Pass all of these before calling the widget done:

- [ ] Fonts, colours, borders and motion all come from Figma or the site's tokens. None of the prototype's vermilion, Helvetica or paper remain unless the design uses them.
- [ ] The Bandcamp logo shows on desktop (player area ≥ 370px wide).
- [ ] The embed's `bgcol`/`linkcol` match the widget surface in light and dark modes.
- [ ] The empty slot and the loaded embed have the same height: nothing jumps.
- [ ] Dividing lines between the parts are single, never doubled.
- [ ] The hint reads clearly over busy page text.
- [ ] The selected track is distinct in greyscale, too.
- [ ] Dimmed at rest still reads as usable, and meets contrast.
- [ ] Every interactive element has a visible keyboard focus style.
- [ ] Reduced motion: no transitions.
- [ ] Works at 320px wide and with 16+ tracks (the list scrolls, the widget fits on screen).
