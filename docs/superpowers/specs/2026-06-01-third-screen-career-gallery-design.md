# Third Screen Career Gallery Design

## Goal

Replace the current third screen resume section with a two-act career gallery inspired by the spacing and scroll rhythm of `https://www.lu78.art/#hero`.

The new section must preserve the existing portfolio identity:

- Dark cinematic background.
- Premium commercial visual tone.
- Existing robot vacuum image as the full-width visual anchor.
- Existing resume accordion card language and hover behavior.
- Existing works thumbnails as a separate bottom gallery.

The section should communicate a ten-year commercial visual path from 2016 to 2026 while keeping the visual foundation, e-commerce strategy, commercial leadership, and AI visual engineering stages visible.

## Scope

In scope:

- Replace only the `#resume` / third screen section.
- Add a two-act layout inside the resume section.
- Reuse `/resume/robot-vacuum-parallax.webp`.
- Reuse existing generated work thumbnails for the bottom gallery.
- Keep the career accordion style consistent with the current website.
- Update the four career periods.
- Add restrained title hover motion, scroll parallax, gallery drift, gallery dragging, and gallery hover depth.
- Add mobile simplification and reduced-motion behavior.

Out of scope:

- Hero section.
- Second-screen works category entrance.
- Archive grids and project details after the third screen.
- Contact section.
- New image generation.
- Replacing source work assets.

## Section Structure

The resume section becomes a continuous two-act sequence.

### Act One: Visual System Statement

Use a large black field with deliberate negative space.

- Place the small `{ 职业系统 }` label near the upper-left.
- Place the `VISUAL / SYSTEM.` title near the upper-right.
- Place two short supporting paragraphs lower in the black field.
- Place the robot vacuum image in a full-width horizontal band at the bottom.

The image band is the only media element in Act One.

### Act Two: Career Map And Works Gallery

Use a second large black field.

- Place the `CAREER MAP / BUILT IN / VERSIONS.` title near the upper-left.
- Place the career accordion in the upper-right negative-space region.
- Place the works gallery along the bottom edge.
- Keep the middle region mostly empty to preserve the premium spacing rhythm.

The career accordion and works gallery must remain visually separate:

- Career information belongs only in the upper-right accordion.
- Work images belong only in the bottom gallery.
- Do not place resume text over gallery thumbnails.
- Do not repeat the robot vacuum image inside gallery cards.

## Career Accordion

The career accordion must match the existing website component rather than introducing a new visual language.

Use four cards ordered newest first:

1. `2024 - 至今` / `V4.0` / `AI 视觉工程师`
2. `2020 - 2024` / `V3.0` / `商业视觉负责人`
3. `2018 - 2020` / `V2.0` / `电商视觉策略`
4. `2016 - 2018` / `V1.0` / `材质与精修体系`

Each collapsed card includes:

- Left: row number and version, such as `01 / V4.0`.
- Middle: period and title.
- Right: circular plus icon.

Each expanded card includes:

- One short summary paragraph.
- A three-column detail grid:
  - `角色`
  - `关键词`
  - `产出`

Interaction:

- All cards are collapsed by default.
- Hovering a card expands it.
- Hovering another card moves the expanded state after a short lock period.
- Use the existing `680ms` hover lock to reduce jitter.
- Leaving the accordion collapses all cards.
- Clicking remains available for touch and keyboard use.
- The plus icon becomes a minus icon while expanded.

## Robot Vacuum Parallax

Follow the reference page's restrained scroll mapping.

Map scroll progress across the robot vacuum image band:

- `object-position-y`: `73% -> -11%`
- `scale`: `1.12 -> 1.03 -> 1.12`

Do not add an independent vertical `translateY` layer. The intended effect is a slow camera sweep through the image, not a fast sliding image.

Use `requestAnimationFrame` for updates and respect `prefers-reduced-motion`.

## Title Interaction

Both large titles use restrained line-level hover motion.

Act One right-aligned title:

- First line: slight right and upward movement, small negative rotation, `1.02` scale.
- Second line: slight right and downward movement, smaller negative rotation, `1.01` scale.

Act Two left-aligned title:

- First line: slight right and upward movement.
- Second line: slight left and downward movement.
- Third line: slight right and downward movement.

Use spring-like easing or the existing premium easing curve. Motion should feel elastic but not playful.

## Works Gallery

The bottom area is a pure works gallery.

- Reuse existing portfolio thumbnails from the generated works data.
- Mix portrait and landscape thumbnail widths to create an editorial rhythm.
- Keep gaps narrow.
- Do not add a `SELECTED WORKS` title.
- Keep only a subtle helper label such as `SLOW DRIFT · DRAG TO EXPLORE`.

Interaction:

- Auto-drift horizontally at a restrained medium speed.
- Initial target drift should feel close to the approved prototype value of `-0.22`.
- Allow pointer dragging with inertia.
- Recycle gallery items for a continuous loop.
- Cards near the viewport center become slightly brighter.
- Hover applies a subtle upward lift, small scale increase, and light 3D tilt.

The gallery should support the section rather than dominate it.

## Responsive Behavior

Desktop is the primary presentation.

On mobile:

- Keep Act One title, supporting copy, and robot vacuum band stacked cleanly.
- Keep the accordion below the Act Two title.
- Use a single-column expanded accordion detail grid.
- Keep the works gallery horizontally scrollable and draggable.
- Reduce hover-only behavior where pointer hover is unavailable.
- Preserve the large black breathing space without creating excessive vertical emptiness.

## Implementation Boundaries

Expected touch points:

- `src/main.js`
  - Replace `renderResume()`.
  - Update resume interaction setup.
  - Update robot vacuum parallax setup.
  - Add works gallery setup.
- `src/styles.css`
  - Replace the current resume section styles.
  - Add styles for the two acts, title motion, accordion placement, parallax band, and gallery.
  - Add mobile and reduced-motion overrides.

Reuse existing helpers where possible. Do not modify hero, second-screen category stage, archive rendering, or project detail logic.

## Verification

Manual checks:

- Open `http://127.0.0.1:5173/#resume`.
- Confirm Act One has large black negative space and the robot vacuum band at the bottom.
- Scroll through the robot vacuum band and confirm slow focal movement without fast vertical sliding.
- Confirm Act Two shows the large left title, right accordion, and separate bottom works gallery.
- Confirm all resume cards are collapsed by default.
- Hover each resume card and confirm expansion, three detail cells, plus-to-minus transition, and leave-to-collapse behavior.
- Drag the bottom gallery and confirm inertia.
- Confirm gallery drift is visible but restrained.
- Check mobile layout around `390px` and `430px`.
- Confirm hero, second screen, archive sections, and contact remain unchanged.

Command check:

- Run `npm run build`.

## Risks

- Excessive Act Two spacing could separate the accordion too far from the gallery.
- Overly fast gallery drift could distract from the career information.
- Parallax updates that combine focal movement with translation could feel too fast.
- Expanded accordion height could collide with the bottom gallery on shorter desktop screens.
- Broad CSS selectors could unintentionally affect existing archive cards.
