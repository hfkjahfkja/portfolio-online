# Second Screen Parallax Design

## Goal

Rework only the second screen background interaction for the portfolio works entrance so it more closely matches the reference GIF: large blurred image slabs drift at different scroll speeds and directions, creating a staggered editorial mosaic. The first screen hero and fixed navigation must remain visually and behaviorally unchanged.

## Scope

In scope:

- The `#works` / `.category-stage` background image slab layout.
- Per-slab scroll movement direction and speed.
- Per-image counter-motion inside each slab.
- Second-screen blur, darkness, dot texture, scanline texture, and vignette balance.
- Mobile simplification for the same section.

Out of scope:

- Hero canvas, opening animation, and navigation styling.
- Works archive/detail behavior after the second screen.
- Category labels, email/contact area, and resume section content.
- Asset generation or replacing source images.

## Visual Direction

Use the selected A direction: reference-faithful parallax. The second screen should read as a dark, cinematic, three-column image wall rather than a normal grid.

The composition uses six image slabs:

- Left top: a shallow horizontal slab near the upper-left edge.
- Left main: a large vertical slab below it, close to the left edge.
- Center main: the focal large slab near the middle.
- Center bottom: a low horizontal support slab below the center main image.
- Right top: a horizontal slab near the upper-right edge.
- Right dark: a darker right-side slab that preserves a strong black negative-space column.

Spacing should feel close to the reference: tight black gutters, mostly 8-16px visually on desktop, with some slabs slightly bleeding beyond the viewport edges for a cropped cinematic feel.

## Motion Design

The existing `setupWorksPreviewMotion()` model remains the motion engine. Each background slab receives tuned CSS variables from `renderArrivalGrid()`:

- Left top: slight upward drift on scroll, with a small opposing internal image shift.
- Left main: slow downward drift, visually heavier and more anchored.
- Center main: reverse drift relative to the left column, with noticeable internal image counter-motion.
- Right top: primarily horizontal drift, delayed-feeling and lighter than the center slab.
- Right dark: slowest movement, low brightness, mostly offset through the dark mask.
- Center bottom: subtle support movement so the lower edge does not feel static.

Pointer parallax can remain present, but scroll-driven movement should dominate the reference effect. Category buttons keep only subtle drift so readability stays stable.

## Visual Treatment

Background slabs should start cinematic and soft:

- Blur remains visible, but not so strong that images become muddy.
- Brightness stays low overall, with the right side significantly darker.
- Dot texture and scanline overlays remain visible across the full viewport.
- Vignette should be strongest on the right edge and top/bottom edges.
- Border and shadow styling should be restrained so the slabs feel like masked media windows, not cards.

Hover sharpening can remain, but it must not be necessary for the reference effect. The default scrolling view should already feel close to the reference.

## Responsive Behavior

Desktop is the primary target. On mobile, keep the same mood with fewer visible slabs:

- Show the main four slabs only.
- Reduce movement amplitude.
- Keep category buttons stacked and readable.
- Preserve darkness and dot texture without overloading performance.

## Implementation Boundaries

Expected code touch points:

- `src/main.js`: adjust `secondBgLayout` inside `renderArrivalGrid()` and, if needed, lightly tune scroll sensitivity/easing inside `setupWorksPreviewMotion()`.
- `src/styles.css`: adjust only the final second-screen block around `.category-stage.works-index[data-works-preview]`, `.second-bg-card`, overlays, and mobile overrides.

Avoid broad edits to hero, nav, global body styles, or earlier duplicated `.works-index` CSS blocks unless a cascade issue requires a narrowly scoped override.

## Verification

Manual verification:

- Open `http://127.0.0.1:5173/#works`.
- Scroll through the works entrance and confirm the background forms a staggered, reference-like image wall.
- Confirm each region moves independently: left top up, left main down, center reverse drift, right top horizontal, right dark slow.
- Confirm the three category buttons remain centered and readable.
- Confirm `#home` hero and fixed navigation are unchanged.
- Check mobile width around 390px or 430px for simplified layout and no severe overflow.

Command verification:

- Run the production build with `npm run build`.

## Risks

- Excessive scroll movement could make the category buttons hard to read.
- Too much blur or darkness could hide the image wall instead of creating depth.
- Editing broad CSS selectors could accidentally affect other works sections.
- Current repository has no initial commit, so design/spec commits may require repository setup decisions before the full Superpowers flow can be completed.
