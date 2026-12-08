---
name: NEOFORGE
description: The logo is struck in text. A live monospace glyph field on a charcoal ground.
colors:
  ground: "#1b1d24"
  bone: "#f8f7f4"
  bone-muted: "#a9a69e"
  forge: "#f0783a"
  hot-spark: "#ffdeba"
  substrate: "rgba(248, 247, 244, 0.1)"
  rule: "color-mix(in oklab, #f8f7f4 34%, #1b1d24)"
typography:
  display:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "clamp(1.5rem, 1rem + 2.6vw, 3.25rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 112.5"
  label:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "clamp(0.8125rem, 0.75rem + 0.3vw, 0.9375rem)"
    fontWeight: 500
    letterSpacing: "0.02em"
  caption:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.08em"
  glyph:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontWeight: 700
    lineHeight: 1.05
rounded:
  none: "0px"
spacing:
  gutter: "clamp(1rem, 4vw, 3rem)"
  copy-gap: "clamp(1.75rem, 4vh, 2.5rem)"
  stage-to-copy: "clamp(2.75rem, 8vh, 5rem)"
  page-block-start: "clamp(4rem, 12vh, 8rem)"
  page-block-end: "clamp(5rem, 12vh, 7rem)"
components:
  contact-cell:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.95em 1.5em"
  contact-cell-hover:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ground}"
  contact-cell-focus:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ground}"
  contact-cell-active:
    backgroundColor: "{colors.forge}"
    textColor: "{colors.ground}"
  headline:
    textColor: "{colors.bone}"
    typography: "{typography.display}"
  footer-mark:
    textColor: "{colors.bone-muted}"
    typography: "{typography.caption}"
---

# Design System: NEOFORGE

## Overview

**Creative North Star: "The Glyph Forge"**

The identity is struck in text. The real NEOFORGE lockup is rendered live as a density field of monospace glyphs on a charcoal ground, so the page shows "we build with code" without stating it. The world grew from the catalog world medium-native-ascii-live-scene-render ("Glyph Forge"), which the user chose in the direction round. Everything visible belongs to one material: characters on a fixed cell grid, inked in bone or forge orange, with tone carried by how dense the glyph is rather than by gradients, images or shadows.

The page is sparse and dark. A faint period sits in every cell of the viewport as a phosphor substrate. It warms into a standing forge glow around the anvil, rises in density and heat under the pointer, and takes sparks from a periodic hammer strike. The type around the render speaks the same voice: Martian Mono only, with the display line stretched on the width axis and a blinking forge-orange block cursor. Controls are square bracketed cells that ink in with a halftone dot screen when engaged.

Motion follows one grammar: a single forge-in, then a quiet idle broken only by occasional strikes and the visitor's own heat. Reduced motion paints the settled state once and stops.

**Key Characteristics:**
- One typeface, Martian Mono, for every role, including the glyphs the logo is drawn in.
- Tone by glyph density on the ramp ` .:-=+*#%@`, never by gradient fills.
- A two-ink palette (bone, forge) on charcoal, with a hot spark tint reserved for heat.
- Square, bracketed, unrounded controls that ink in on hover and focus.
- One forge-in, then idle; a static settled frame under reduced motion.

## Colors

A charcoal-and-bone palette with one hot orange that marks anything forged, heated or actionable.

### Primary
- **Forge Orange** (`forge`): the anvil's ink in the glyph logo, the blinking block cursor, the `>` prompt in the contact cell, text selection, the focus outline, the contact cell's pressed fill, the standing glow around the anvil, and pointer heat in the substrate.

### Secondary
- **Hot Spark** (`hot-spark`): the white-hot end of the heat scale. Cells start at this colour as they forge in and cool toward bone or forge; sparks are born at it and cool to forge; the anvil flares toward it on every strike. It appears only in the canvas render and only while something is hot.

### Neutral
- **Forge Charcoal** (`ground`): the ground of the page, the canvas and the theme colour. The inked cell's dots are cut in it.
- **Bone Ink** (`bone`): the brackets and wordmark glyphs, the headline, the contact cell text and its bracket strokes, and the inked-cell fill.
- **Ash** (`bone-muted`): the footer mark and nothing louder.
- **Substrate Period** (`substrate`): the faint `.` in every empty cell of the field.
- **Cooled Rule** (`rule`): the scrollbar thumb, a bone-into-charcoal mix.

### Named Rules
**The Two Inks Rule.** Glyphs are inked in bone or forge. Every intermediate colour is a mix along ground to forge, forge to hot spark, or bone to forge, driven by heat; no third hue enters the field.

**The Heat Scale Rule.** Forge marks heat, action and live state: the anvil, the struck or touched cell, the prompt and cursor, focus and the pressed control. Heat from strikes and the pointer rises and cools back on its own; forge is not a decorative accent for headings or body copy.

## Typography

**Display Font:** Martian Mono (with ui-monospace, monospace)
**Body Font:** Martian Mono
**Label/Mono Font:** Martian Mono

**Character:** A single engineered monospace that carries both the reading voice and the drawing medium. The width axis (`wdth`) is loaded so the display line can stretch wide while the glyph field stays at its default width and heaviest weight.

### Hierarchy
- **Display** (500, clamp(1.5rem, 1rem + 2.6vw, 3.25rem), 1.1, wdth 112.5, -0.03em, balanced wrap): the one headline, "Good things are coming", followed by the forge-orange block cursor (0.55em by 0.9em, steps blink at 1.1s).
- **Label** (500, clamp(0.8125rem, 0.75rem + 0.3vw, 0.9375rem), 0.02em): the contact cell's address.
- **Caption** (400, 0.75rem, 0.08em): the footer mark, set in Ash.
- **Glyph** (700, 4.75px to 14px, cell height 1.05 × size): the drawing type for the canvas field. Never used for reading.

### Named Rules
**The One Voice Rule.** Martian Mono is the only face. Hierarchy comes from size, the width axis and weight, not from a second family.

**The Rows-per-Cap Rule.** Glyph size is derived from the logo, not chosen: the wordmark's cap height (24 logo units) is divided into 11 glyph rows on wide screens and 7 rows in the stacked phone layout (6 or 5 on narrow screens, where 7 would need glyphs under 4.75px), at a 1.05 line, capped at 14px with a floor of 5.5px wide and 4.75px stacked. Stacked rows are whole numbers and the cap top snaps to a row boundary. The cell width is the measured advance of `@` at weight 700.

## Layout

A single full-viewport stage (min-height 100svh), centred on both axes, with the glyph canvas absolutely filling it behind the content. The logo stage reserves the lockup's exact footprint: min(84vw, 1180px) wide at the lockup's 321:44 aspect, and the canvas paints the logo into that box so the static SVG fallback and the render occupy identical space.

Below 720px (and whenever the stage's aspect falls under 4:1) the lockup stacks: the mark scales to 1.4× and sits centred over the wordmark with a 16-unit gap, the stage becomes min(100%, 26rem) at 230:103.6, and the glyph grid drops to a whole 7 (6 or 5 on narrow screens) rows per cap, drops cells under 30% coverage and inks the rest heavily so letter edges stay crisp.

Under the stage, the headline and contact cell stack centred with a gap of `copy-gap`, offset from the stage by `stage-to-copy`. The page pads by `page-block-start` and `page-block-end` vertically and `gutter` horizontally. The footer mark is pinned to the bottom edge, inset by `gutter` and clamp(1rem, 3vh, 1.75rem).

**The Cell Grid Rule.** The canvas is one uniform cell grid across the whole viewport; the logo, substrate, glow, heat and sparks all snap to it. Nothing in the field is drawn off-grid.

## Elevation & Depth

Flat. There are no box-shadows, blurs or layered surfaces. Depth and emphasis come from the glyph field itself: denser glyphs read as nearer and more solid, and warmer glyphs read as hotter. The one glow in the system, around the anvil, is drawn in glyphs (`. : + *` warming from ground toward forge), not with CSS.

### Named Rules
**The Density Is Depth Rule.** To make something read as more present, raise its glyph density or its heat. Never add a shadow or blur.

## Shapes

Square everywhere in the UI: no border radius (`rounded.none`). Controls are framed by open brackets rather than closed boxes, echoing the `‹ ›` code brackets in the mark. The rounded square of the app icon is the icon format's convention and does not extend into the interface.

## Components

### Contact Cell (primary action)
Bracketed, square, terminal-like; it inks in when engaged.
- **Shape:** no radius; two 1.5px bone L-shaped bracket ends, 0.6em deep, closing the left and right of the cell and overhanging it by 1px top and bottom. There are no top or bottom borders.
- **Rest:** transparent on the ground, bone label, a forge `>` prompt character before the address and an inline 16-unit SVG arrow after it; padding 0.95em 1.5em, gap 0.9em.
- **Hover (hover-capable pointers) / Focus-visible:** the cell inks in: a bone fill overlaid with a ground-coloured halftone dot screen (dots of about 0.55px on a 3px pitch, like the ramp's top step); label and prompt turn ground; the arrow slides 0.25em right. Focus also draws a 2px forge outline at 5px offset.
- **Active:** the dot screen over forge, with ground text and forge brackets.
- **Transitions:** background and colour 0.25s, arrow transform 0.35s, on the forge ease-out.
- The direction contract called for a solid fill; the build inks with the dot screen instead, and the dot screen is the recorded rule.

### Headline with Block Cursor
The display line in bone, ending in a forge block cursor that blinks with a hard step (no fade). Reduced motion holds the cursor solid.

### Footer Mark
`© NEOFORGE (PTY) LTD` in the caption style, Ash, centred and pinned to the bottom edge.

### Glyph Forge Field (signature)
A full-viewport canvas that renders the real logo as glyphs.
- **Logo cells** use the density ramp ` .:-=+*#%@` (index 0 empty, 9 densest). Coverage maps to a ramp step by coverage^0.75; solid interiors take a grain of the top three steps so tone is never binary. The stacked phone grid instead drops cells under 30% coverage, maps by coverage^0.35 and grains only the top two steps. Bone cells come from the brackets and wordmark, forge cells from the anvil.
- **Substrate:** a `.` in every empty cell at `substrate`, warming near the anvil through the glow ramp `.:+*`, mixed from ground toward forge.
- **Heat:** the pointer heats a radius of max(70px, 11 cells), raising substrate cells through the main ramp toward forge and logo cells up to two ramp steps and toward hot spark. Heat decays by 0.9 per frame at 60fps.
- **Sparks** use the ramp `.'+*@`, cooling from hot spark to forge, under gravity, and leave heat in the cells they cross.
- **Fallback:** the static logo SVG sits in the stage and is shown without JavaScript or if the render fails; it is hidden as soon as the canvas draws.

### Motion grammar
- **Forge-in, once:** after a 0.15s delay, cells sweep in left to right over 0.55s with up to 0.45s of scatter; each cell spends 0.5s cooling from flickering noise glyphs in hot spark to its settled glyph and ink, on a quartic ease-out.
- **First strike** lands as the last cells cool; later strikes come every 5.2 to 8.4s, flash the anvil to full heat and throw 16 to 29 glyph sparks.
- **Idle:** otherwise still; the frame loop sleeps when nothing is hot.
- **UI ease:** cubic-bezier(0.16, 1, 0.3, 1) for all interface transitions.
- **Reduced motion:** the field paints the fully settled logo and substrate glow once, with no forge-in, strikes, pointer heat or loop; the cursor stops blinking and contact-cell transitions are removed. Toggling the preference live is honoured.

## Do's and Don'ts

### Do:
- **Do** draw any new imagery as glyphs on the shared cell grid, at weight 700 and a 1.05 line, toned by the ramp ` .:-=+*#%@`.
- **Do** derive glyph size from the thing being drawn (rows per cap), capped at 14px with a floor of 5.5px (4.75px stacked).
- **Do** keep every interface control square and bracketed, inking in with the dot screen on hover and focus and turning forge when pressed.
- **Do** reserve forge orange for heat, action and focus, and hot spark for the moment something is hottest.
- **Do** keep motion to one forge-in and a quiet idle (the cursor's hard-step blink is the one standing loop), and give every animated element a settled static state under reduced motion.

### Don't:
- **Don't** introduce a second typeface; Martian Mono carries every role.
- **Don't** add border radius, box-shadows or CSS blur glows in the interface; depth and glow are made of glyph density and warmth.
- **Don't** tone the field with CSS gradients or images where glyph density can carry it.
- **Don't** treat the `>` prompt as licence for character icons in general; it is the terminal prompt, and icons stay inline SVG.
- **Don't** run a continuous ambient loop in the field; after the forge-in it moves only on a strike or under the visitor's pointer.
