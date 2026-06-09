# Second Screen Parallax Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the portfolio second screen background into a reference-faithful staggered parallax image wall while keeping the hero and navigation unchanged.

**Architecture:** Keep the existing Vite/vanilla JS structure. Use the existing `renderArrivalGrid()` CSS-variable layout and `setupWorksPreviewMotion()` requestAnimationFrame loop as the only motion engine, then tune the final `.category-stage` CSS block for the reference visual treatment.

**Tech Stack:** Vite, vanilla JavaScript, GSAP ScrollTrigger, CSS transforms/filters.

---

## File Structure

- Modify `src/main.js`: tune the `secondBgLayout` objects in `renderArrivalGrid()` and lightly adjust `setupWorksPreviewMotion()` scroll sensitivity, damping, and category drift.
- Modify `src/styles.css`: tune only the final second-screen block beginning at `/* Final second-screen direction: immersive blurred asset wall. */`, including slab shape, overlay darkness, dot/scan treatment, and mobile overrides.
- No test files are added because this is primarily visual motion tuning in a project without an automated visual test harness. Verification is by production build plus browser inspection.

## Task 1: Reference-Faithful Slab Layout And Motion Variables

**Files:**
- Modify: `src/main.js`

- [ ] **Step 1: Locate the existing layout**

Find `function renderArrivalGrid()` and the `secondBgLayout` array in `src/main.js`.

- [ ] **Step 2: Replace the six `secondBgLayout` entries**

Replace the existing array entries with this six-slab configuration:

```js
  const secondBgLayout = [
    { className: "bg-card-left-top", x: -2.4, y: -1.2, w: 33.8, h: 18, depth: 18, imageDepth: 12, scrollX: -10, scrollY: -54, imageScrollX: 16, imageScrollY: 24, rotate: "0deg", opacity: 0.64, objectPosition: "center 44%" },
    { className: "bg-card-left-main", x: -0.8, y: 20.6, w: 31.4, h: 70.5, depth: 26, imageDepth: 16, scrollX: -12, scrollY: 36, imageScrollX: 12, imageScrollY: -22, rotate: "0deg", opacity: 0.86, objectPosition: "42% center" },
    { className: "bg-card-center-main", x: 34.6, y: 15.2, w: 31.6, h: 67.4, depth: 34, imageDepth: 24, scrollX: 34, scrollY: -44, imageScrollX: -26, imageScrollY: 34, rotate: "0deg", opacity: 0.82, objectPosition: "center center" },
    { className: "bg-card-right-top", x: 67.4, y: -0.6, w: 34.2, h: 20.2, depth: 38, imageDepth: 22, scrollX: 62, scrollY: -14, imageScrollX: -34, imageScrollY: 12, rotate: "0deg", opacity: 0.58, objectPosition: "center 38%" },
    { className: "bg-card-right-dark", x: 73.2, y: 23.8, w: 32.6, h: 68.2, depth: 14, imageDepth: 10, scrollX: -14, scrollY: 22, imageScrollX: 10, imageScrollY: -14, rotate: "0deg", opacity: 0.38, objectPosition: "center 52%" },
    { className: "bg-card-bottom-center", x: 35.8, y: 83.6, w: 31.2, h: 21.8, depth: 18, imageDepth: 12, scrollX: 18, scrollY: -30, imageScrollX: -14, imageScrollY: 18, rotate: "0deg", opacity: 0.48, objectPosition: "center 45%" }
  ];
```

- [ ] **Step 3: Tune scroll smoothing**

In `setupWorksPreviewMotion()`, change desktop `wheelScale` from `0.14` to `0.085` and `currentScroll` easing from `0.28` to `0.18` so the slabs drift with smoother, reference-like inertia.

- [ ] **Step 4: Reduce category button drift**

In the same render loop, reduce category drift variables so buttons stay readable:

```js
    stage.style.setProperty("--cat-1-x", `${(-currentX * 5).toFixed(2)}px`);
    stage.style.setProperty("--cat-1-y", `${(-currentY * 2.5).toFixed(2)}px`);
    stage.style.setProperty("--cat-2-x", `${(currentX * 3.5).toFixed(2)}px`);
    stage.style.setProperty("--cat-2-y", `${(-currentY * 2).toFixed(2)}px`);
    stage.style.setProperty("--cat-3-x", `${(currentX * 5).toFixed(2)}px`);
    stage.style.setProperty("--cat-3-y", `${(currentY * 2.5).toFixed(2)}px`);
```

- [ ] **Step 5: Verify syntax**

Run: `npm run build`

Expected: Vite build succeeds with no JavaScript syntax errors.

## Task 2: Reference Visual Treatment In CSS

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Tune stage and media container**

In the final second-screen CSS block, keep `.category-stage.works-index[data-works-preview]` at `height: 100vh`, but change its background to a deeper reference-like dark field:

```css
  background:
    radial-gradient(ellipse at 48% 47%, rgba(74, 112, 104, 0.08), transparent 38rem),
    #010101;
```

- [ ] **Step 2: Tune slab styling**

In `.second-bg-card.arrival-tile`, reduce card-like styling and increase masked-media feeling:

```css
  border-radius: 8px;
  background: #020202;
  box-shadow: 0 34px 94px rgba(0, 0, 0, 0.68);
  filter: blur(3.2px) brightness(0.74) saturate(1.18) contrast(1.08);
  transform:
    translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0)
    rotate(var(--rotate))
    scale(1.045);
```

- [ ] **Step 3: Tune hover sharpening**

In `.second-bg-card:hover`, keep sharpening subtle:

```css
  filter: blur(1.35px) brightness(0.94) saturate(1.2) contrast(1.08);
```

Use scale `1.06` rather than `1.085`.

- [ ] **Step 4: Tune image bleed**

In `.second-bg-card img`, increase internal image bleed to support counter-motion:

```css
  width: 124%;
  height: 124%;
  margin: -12%;
  transform:
    translate3d(var(--image-x, 0px), var(--image-y, 0px), 0)
    scale(1.045);
```

- [ ] **Step 5: Tune overlays**

Make the right and edge vignette stronger, keep dot texture visible, and keep scanlines subtle:

```css
.second-vignette-overlay {
  z-index: 12;
  background:
    radial-gradient(ellipse at 44% 48%, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.1) 38%, rgba(0, 0, 0, 0.42) 72%, rgba(0, 0, 0, 0.86) 100%),
    linear-gradient(to right, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0.04) 28%, rgba(0, 0, 0, 0.16) 58%, rgba(0, 0, 0, 0.7) 84%, #000 100%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.56) 0%, transparent 20%, transparent 72%, rgba(0, 0, 0, 0.68) 100%);
}

.second-dot-overlay {
  opacity: 0.64;
}

.second-scanline-overlay {
  opacity: 0.13;
}
```

- [ ] **Step 6: Tune mobile overrides**

In the `@media (max-width: 768px)` block, update the four visible slab positions:

```css
  .bg-card-left-top {
    --x: -12 !important;
    --y: 3 !important;
    --w: 74 !important;
    --h: 19 !important;
  }

  .bg-card-left-main {
    --x: -16 !important;
    --y: 27 !important;
    --w: 72 !important;
    --h: 54 !important;
  }

  .bg-card-center-main {
    --x: 43 !important;
    --y: 20 !important;
    --w: 78 !important;
    --h: 62 !important;
  }

  .bg-card-right-top {
    --x: 42 !important;
    --y: 1 !important;
    --w: 68 !important;
    --h: 19 !important;
  }
```

- [ ] **Step 7: Verify CSS build**

Run: `npm run build`

Expected: Vite build succeeds.

## Task 3: Browser Verification And Final Adjustment

**Files:**
- Modify only if browser inspection shows a mismatch: `src/main.js`, `src/styles.css`

- [ ] **Step 1: Open second screen**

Open `http://127.0.0.1:5173/#works` in the in-app browser.

- [ ] **Step 2: Inspect desktop**

Scroll into the second screen and confirm:

- Left top slab moves slightly upward.
- Left main slab sinks slowly.
- Center main slab moves opposite the left column and stays visually dominant.
- Right top slab drifts horizontally.
- Right dark slab moves slowest and preserves black negative space.
- Category buttons stay centered and readable.

- [ ] **Step 3: Inspect hero/nav regression**

Open `http://127.0.0.1:5173/#home` and confirm the hero and fixed nav look unchanged.

- [ ] **Step 4: Inspect mobile**

Set a mobile-size viewport around 390-430px wide and confirm:

- Four main slabs remain visible.
- Category buttons stack cleanly.
- No severe horizontal overflow appears.

- [ ] **Step 5: Final build**

Run: `npm run build`

Expected: Build succeeds.
