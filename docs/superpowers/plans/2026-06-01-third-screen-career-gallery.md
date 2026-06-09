# Third Screen Career Gallery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current `#resume` section with the approved two-act career gallery while preserving the existing accordion interaction language and leaving every other homepage section unchanged.

**Architecture:** Keep the existing vanilla Vite structure and replace only `renderResume()` plus its resume-scoped setup functions. Act One owns the kinetic visual-system statement and robot vacuum focal sweep. Act Two owns the career accordion and a separate looping works rail sourced from `safeWorks`; its controller uses `requestAnimationFrame`, pointer dragging, inertia, center-weighted brightness, and reduced-motion fallbacks.

**Tech Stack:** Vanilla JavaScript, CSS, Vite, existing generated works data, Node verification scripts, Chrome DevTools Protocol viewport checks.

---

## File Map

- Modify: `src/main.js`
  - Render the approved two-act third screen.
  - Keep the existing accordion state controller.
  - Replace robot vacuum parallax mapping.
  - Extend title hover binding to both titles.
  - Add the works rail controller and register it in `boot()`.
- Modify: `src/styles.css`
  - Replace the current resume layout CSS with act-specific layout, accordion placement, focal sweep image band, works rail styling, responsive rules, and reduced-motion fallbacks.
- Modify: `scripts/verify-resume-career-system.mjs`
  - Replace the old single-stage assertions with structural assertions for both acts and the four confirmed career periods.
- Modify: `scripts/verify-resume-parallax.mjs`
  - Assert the restrained `73% -> -11%` focal sweep, `1.12 -> 1.03 -> 1.12` scale, and absence of independent vertical translation.
- Modify: `scripts/verify-resume-viewport.mjs`
  - Exercise desktop and mobile layout, accordion hover/click behavior, rail rendering, and focal sweep changes in a headless browser.

## Task 1: Lock The New Structural Contract

**Files:**
- Modify: `scripts/verify-resume-career-system.mjs`
- Modify: `scripts/verify-resume-parallax.mjs`
- Modify: `scripts/verify-resume-viewport.mjs`

- [ ] **Step 1: Replace the old career-system assertions**

Use assertions that require the approved structure and copy:

```js
assert(source.includes('class="resume-act resume-act-intro"'), "resume should include the visual-system intro act");
assert(source.includes('class="resume-act resume-act-career"'), "resume should include the career-map act");
assert(source.includes("<span>VISUAL</span>") && source.includes("<span>SYSTEM.</span>"), "intro title should use two kinetic lines");
assert(source.includes("<span>CAREER MAP</span>") && source.includes("<span>BUILT IN</span>") && source.includes("<span>VERSIONS.</span>"), "career title should use three kinetic lines");
assert(source.includes("2016 → 2026 / 10 YEARS"), "career header should communicate the ten-year range");
assert(source.includes("2024 - 至今") && source.includes("2020 - 2024") && source.includes("2018 - 2020") && source.includes("2016 - 2018"), "career periods should use the confirmed four stages");
assert(source.includes("AI 视觉工程师") && source.includes("商业视觉负责人") && source.includes("电商视觉策略") && source.includes("材质与精修体系"), "career titles should use the confirmed newest-first order");
assert(source.includes('class="resume-works-viewport"') && source.includes("data-resume-works-viewport"), "career act should include the bottom works viewport");
assert(source.includes('class="resume-works-track"') && source.includes("data-resume-works-track"), "career act should include a draggable works track");
assert(source.includes("SLOW DRIFT · DRAG TO EXPLORE"), "works rail should keep only the subtle helper label");
assert(!source.includes("SELECTED WORKS"), "works rail should not render a redundant title");
assert(source.includes("function setupResumeWorksGallery()"), "works rail controller should exist");
assert(source.includes("setupResumeWorksGallery();"), "works rail controller should be registered");
assert(styles.includes(".resume-act-intro") && styles.includes(".resume-act-career"), "both resume acts should be styled");
assert(styles.includes(".resume-works-viewport") && styles.includes(".resume-works-track") && styles.includes(".resume-work-card"), "works rail should have scoped styles");
```

- [ ] **Step 2: Replace the old parallax assertions**

Require the lu78-inspired restrained focal sweep and prohibit the old vertical shift layer:

```js
assert(main.includes("focalStart: 73"), "parallax should start at 73% focal position");
assert(main.includes("focalEnd: -11"), "parallax should finish at -11% focal position");
assert(main.includes("maxScale: 1.12"), "parallax should use 1.12 edge scale");
assert(main.includes("minScale: 1.03"), "parallax should use 1.03 center scale");
assert(!main.includes("--resume-parallax-y"), "parallax JS should not drive an independent vertical translate layer");
assert(!styles.includes("--resume-parallax-y"), "parallax CSS should not define an independent vertical translate layer");
assert(styles.includes("object-position: var(--resume-parallax-focal-x) 73%"), "CSS fallback should start at 73%");
assert(styles.includes("object-position: var(--resume-parallax-focal-x) -11%"), "CSS fallback should finish at -11%");
assert(styles.includes("scale(1.12)") && styles.includes("scale(1.03)"), "CSS fallback should mirror the JS scale range");
```

- [ ] **Step 3: Replace old single-stage viewport assertions**

Collect and assert:

```js
const intro = document.querySelector(".resume-act-intro");
const career = document.querySelector(".resume-act-career");
const parallax = document.querySelector("[data-resume-parallax-image]");
const track = document.querySelector("[data-resume-works-track]");
const cards = [...document.querySelectorAll("[data-resume-work-card]")];
return {
  actCount: document.querySelectorAll(".resume-act").length,
  introHeight: Math.round(intro?.getBoundingClientRect().height || 0),
  careerHeight: Math.round(career?.getBoundingClientRect().height || 0),
  parallaxY: getComputedStyle(parallax).objectPosition,
  parallaxTransform: getComputedStyle(parallax).transform,
  railCardCount: cards.length,
  railTransform: getComputedStyle(track).transform,
  expanded: [...document.querySelectorAll("[data-career-node]")].map((node) => node.querySelector("button")?.getAttribute("aria-expanded"))
};
```

The browser test must verify:

- Exactly two `.resume-act` elements render.
- Exactly four career nodes render.
- All cards are collapsed by default.
- Hover expands one card and leaving collapses all cards.
- Click expands and then collapses the same card.
- At least `24` duplicated rail cards render.
- Rail transform changes after a short wait when reduced motion is not active.
- Robot vacuum `object-position` changes after scrolling through its band.
- No desktop or mobile horizontal overflow occurs.

- [ ] **Step 4: Run the dev server and viewport verification to confirm the old page fails**

Run in one terminal:

```powershell
npm run dev -- --host 127.0.0.1 --port 5173
```

Run in another terminal:

```powershell
node scripts/verify-resume-viewport.mjs http://127.0.0.1:5173/
```

Expected: browser verification exits non-zero because the old page has one resume stage and no works rail.

- [ ] **Step 5: Run the static scripts and verify they fail for the old page**

Run:

```powershell
node scripts/verify-resume-career-system.mjs
node scripts/verify-resume-parallax.mjs
```

Expected: both commands exit non-zero because the existing third screen has one act, old dates, no works rail, and a translated parallax layer.

## Task 2: Render The Approved Two-Act Third Screen

**Files:**
- Modify: `src/main.js:576-694`

- [ ] **Step 1: Replace `renderResume()`**

Keep the existing `careerNodes.map()` card template, but use the confirmed data and wrap it with the approved acts:

```js
function renderResume() {
  const careerNodes = [
    {
      version: "V4.0",
      period: "2024 - 至今",
      title: "AI 视觉工程师",
      body: "把商业视觉判断转化为可控、可迭代的 AI 影像流程。",
      details: [["角色", "AI 视觉流程设计"], ["关键词", "提示词 / 结构控制 / 动态生成"], ["产出", "AI KV、分镜与动效参考"]]
    },
    {
      version: "V3.0",
      period: "2020 - 2024",
      title: "商业视觉负责人",
      body: "统筹产品卖点、画面策略和整套活动视觉方向。",
      details: [["角色", "商业视觉统筹"], ["关键词", "3C 数码 / 智能硬件 / Campaign"], ["产出", "KV、详情页与活动视觉系统"]]
    },
    {
      version: "V2.0",
      period: "2018 - 2020",
      title: "电商视觉策略",
      body: "把产品价值拆成易读的页面节奏与购买理由。",
      details: [["角色", "电商视觉规划"], ["关键词", "卖点层级 / 场景叙事 / 转化"], ["产出", "详情页、首焦与转化素材"]]
    },
    {
      version: "V1.0",
      period: "2016 - 2018",
      title: "材质与精修体系",
      body: "建立金属、玻璃、塑料等材质的光影与质感标准。",
      details: [["角色", "材质精修"], ["关键词", "光影逻辑 / 表面控制 / 质感"], ["产出", "产品精修与材质规范"]]
    }
  ];
  const galleryWorks = safeWorks.slice(0, 18);
  const galleryCards = [...galleryWorks, ...galleryWorks]
    .map((work, index) => `
      <article class="resume-work-card ${work.orientation === "landscape" ? "is-landscape" : "is-portrait"}" data-resume-work-card style="--rail-index:${index};">
        <img src="${esc(work.thumb)}" alt="${esc(work.title)}" loading="lazy" />
      </article>
    `)
    .join("");

  return `
    <section class="resume-section" id="resume">
      <section class="resume-act resume-act-intro">
        <div class="resume-act-frame">
          <p class="resume-system-label"><span>03</span><b>{ 职业系统 }</b></p>
          <div class="resume-intro-title resume-kinetic-title" data-resume-title>
            <span>VISUAL</span><span>SYSTEM.</span>
          </div>
          <div class="resume-intro-copy">
            <p>从电商视觉策略到 AI 视觉工程表达。</p>
            <p>10 年商业视觉经验，聚焦 3C 数码、智能硬件与 AI 影像流程。</p>
          </div>
        </div>
        <div class="resume-parallax-window" data-resume-parallax>
          <img class="resume-parallax-image" data-resume-parallax-image src="/resume/robot-vacuum-parallax.webp" alt="Robot vacuum in warm sunlight" loading="eager" />
        </div>
      </section>
      <section class="resume-act resume-act-career">
        <div class="resume-act-frame resume-career-frame">
          <div class="resume-career-title resume-kinetic-title" data-resume-title>
            <span>CAREER MAP</span><span>BUILT IN</span><span>VERSIONS.</span>
          </div>
          <div class="resume-career-system">
            <header class="resume-career-head"><span>04 / CAREER VERSIONS</span><b>2016 → 2026 / 10 YEARS</b></header>
            <div class="career-accordion" aria-label="职业履历系统">
              ${careerNodes.map((node, index) => renderCareerNode(node, index)).join("")}
            </div>
          </div>
        </div>
        <div class="resume-works-gallery">
          <p class="resume-works-helper">SLOW DRIFT · DRAG TO EXPLORE</p>
          <div class="resume-works-viewport" data-resume-works-viewport>
            <div class="resume-works-track" data-resume-works-track>${galleryCards}</div>
          </div>
        </div>
      </section>
    </section>
  `;
}
```

Add this small helper above `renderResume()` so the card template stays readable:

```js
function renderCareerNode(node, index) {
  return `
    <article class="career-node" data-career-node style="--node-index:${index};">
      <button class="career-node-toggle" type="button" aria-expanded="false" aria-controls="career-panel-${index}">
        <span class="career-node-id">${String(index + 1).padStart(2, "0")} / ${esc(node.version)}</span>
        <span class="career-node-heading"><time>${esc(node.period)}</time><strong>${esc(node.title)}</strong></span>
        <span class="career-node-icon" aria-hidden="true"></span>
      </button>
      <div class="career-node-panel" id="career-panel-${index}" aria-hidden="true">
        <p>${esc(node.body)}</p>
        <dl class="career-detail-grid">${node.details.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
      </div>
    </article>
  `;
}
```

- [ ] **Step 2: Run the career contract**

Run:

```powershell
node scripts/verify-resume-career-system.mjs
```

Expected: still fails only on stylesheet and gallery controller assertions, proving the new markup is present before behavior and visual implementation.

## Task 3: Implement Restrained Resume Motion

**Files:**
- Modify: `src/main.js:1518-1627`

- [ ] **Step 1: Replace the parallax mapping**

Keep the existing `requestAnimationFrame` scheduling, but simplify its values:

```js
const desktopParallax = { focalStart: 73, focalEnd: -11, maxScale: 1.12, minScale: 1.03 };
const mobileParallax = { focalStart: 68, focalEnd: 8, maxScale: 1.1, minScale: 1.03 };
const settings = compactParallax.matches ? mobileParallax : desktopParallax;
const centerWeight = 1 - Math.abs(progress - 0.5) * 2;
const scale = lerp(settings.maxScale, settings.minScale, centerWeight);
const focalY = lerp(settings.focalStart, settings.focalEnd, progress);
image.style.setProperty("--resume-parallax-scale", scale.toFixed(3));
image.style.setProperty("--resume-parallax-focal-y", `${focalY.toFixed(2)}%`);
```

Remove every write or definition of `--resume-parallax-y`.

- [ ] **Step 2: Bind title motion to both kinetic titles**

```js
function setupResumeTitleMotion() {
  document.querySelectorAll("[data-resume-title]").forEach((title) => {
    title.addEventListener("pointerenter", () => title.classList.add("is-hovered"));
    title.addEventListener("pointerleave", () => title.classList.remove("is-hovered"));
  });
}
```

- [ ] **Step 3: Run the parallax contract**

Run:

```powershell
node scripts/verify-resume-parallax.mjs
```

Expected: still fails only on CSS fallback assertions.

## Task 4: Add The Slow Draggable Works Rail

**Files:**
- Modify: `src/main.js:1628-1641`
- Modify: `src/main.js:2320-2325`

- [ ] **Step 1: Add `setupResumeWorksGallery()`**

Use one rail controller scoped to the resume section:

```js
function setupResumeWorksGallery() {
  const viewport = document.querySelector("[data-resume-works-viewport]");
  const track = document.querySelector("[data-resume-works-track]");
  const cards = [...document.querySelectorAll("[data-resume-work-card]")];
  if (!viewport || !track || !cards.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let offset = 0;
  let velocity = -0.22;
  let pointerId = null;
  let previousX = 0;
  let previousTime = 0;
  let halfWidth = 0;

  const measure = () => {
    halfWidth = track.scrollWidth / 2;
  };
  const wrap = () => {
    if (!halfWidth) return;
    while (offset <= -halfWidth) offset += halfWidth;
    while (offset > 0) offset -= halfWidth;
  };
  const render = () => {
    wrap();
    track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    const viewportCenter = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - viewportCenter);
      card.style.setProperty("--center-weight", Math.max(0, 1 - distance / viewport.clientWidth).toFixed(3));
    });
  };
  const tick = () => {
    if (pointerId === null && !reduceMotion.matches) {
      velocity += (-0.22 - velocity) * 0.025;
      offset += velocity;
    }
    render();
    window.requestAnimationFrame(tick);
  };
  viewport.addEventListener("pointerdown", (event) => {
    pointerId = event.pointerId;
    previousX = event.clientX;
    previousTime = performance.now();
    viewport.setPointerCapture(pointerId);
  });
  viewport.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointerId) return;
    const now = performance.now();
    const delta = event.clientX - previousX;
    offset += delta;
    velocity = delta / Math.max(1, now - previousTime) * 16;
    previousX = event.clientX;
    previousTime = now;
  });
  const release = (event) => {
    if (event.pointerId !== pointerId) return;
    viewport.releasePointerCapture?.(pointerId);
    pointerId = null;
  };
  viewport.addEventListener("pointerup", release);
  viewport.addEventListener("pointercancel", release);
  window.addEventListener("resize", measure);
  measure();
  tick();
}
```

- [ ] **Step 2: Register the rail controller**

Add this call immediately after `setupResumeTitleMotion();` in `boot()`:

```js
setupResumeWorksGallery();
```

- [ ] **Step 3: Run the career contract**

Run:

```powershell
node scripts/verify-resume-career-system.mjs
```

Expected: still fails only on stylesheet assertions.

## Task 5: Replace Resume-Scoped Styles

**Files:**
- Modify: `src/styles.css:1461-1965`
- Modify: `src/styles.css:2562-2640`
- Modify: `src/styles.css:2731-2825`

- [ ] **Step 1: Replace the desktop resume block**

Implement these scoped layout rules and preserve the existing `.career-node*` card styles:

```css
.resume-section { overflow: clip; background: #010101; }
.resume-act { position: relative; overflow: hidden; background: #010101; isolation: isolate; }
.resume-act-frame { position: relative; width: min(1840px, calc(100vw - 64px)); margin: 0 auto; }
.resume-act-intro .resume-act-frame { min-height: clamp(440px, 52vw, 720px); padding-top: 74px; }
.resume-system-label { display: flex; gap: 12px; margin: 0; color: rgba(255,255,255,.54); font-family: "JetBrains Mono", Consolas, monospace; font-size: .68rem; }
.resume-system-label b { color: rgba(219,255,77,.78); font-weight: 500; }
.resume-kinetic-title { display: grid; color: rgba(255,255,255,.96); font-family: "Arial Narrow", "Segoe UI", sans-serif; font-weight: 600; letter-spacing: -.085em; line-height: .84; }
.resume-kinetic-title span { display: block; transition: transform 520ms cubic-bezier(.22,1,.36,1); will-change: transform; }
.resume-intro-title { position: absolute; top: 86px; right: 0; font-size: clamp(5rem, 9vw, 10.6rem); text-align: right; }
.resume-intro-copy { position: absolute; bottom: 42px; left: 34%; color: rgba(255,255,255,.42); font-size: .9rem; line-height: 1.9; }
.resume-parallax-window { position: relative; width: 100%; height: clamp(390px, 39vw, 760px); overflow: hidden; }
.resume-parallax-image { --resume-parallax-focal-x: 50%; --resume-parallax-focal-y: 58%; --resume-parallax-scale: 1.12; width: 100%; height: 100%; object-fit: cover; object-position: var(--resume-parallax-focal-x) var(--resume-parallax-focal-y); transform: scale(var(--resume-parallax-scale)); transform-origin: 50% 50%; will-change: transform, object-position; }
.resume-act-career { min-height: clamp(940px, 94vw, 1280px); padding-top: clamp(72px, 7vw, 108px); }
.resume-career-frame { display: grid; grid-template-columns: minmax(560px, 1fr) minmax(520px, .86fr); gap: clamp(80px, 9vw, 170px); align-items: start; }
.resume-career-title { font-size: clamp(5.8rem, 8.4vw, 10.4rem); }
.resume-career-system { padding-top: 12px; }
.resume-career-head { display: flex; justify-content: space-between; gap: 20px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,.18); color: rgba(255,255,255,.58); font: 600 .66rem/1.4 "JetBrains Mono", Consolas, monospace; letter-spacing: .08em; }
.resume-career-head b { color: #b7ff00; font-weight: 600; }
.resume-works-gallery { position: absolute; right: 0; bottom: 0; left: 0; }
.resume-works-helper { margin: 0 24px 14px; color: rgba(255,255,255,.48); font: 600 .61rem/1.2 "JetBrains Mono", Consolas, monospace; letter-spacing: .12em; text-align: right; }
.resume-works-viewport { overflow: hidden; cursor: grab; touch-action: pan-y; user-select: none; }
.resume-works-viewport:active { cursor: grabbing; }
.resume-works-track { display: flex; width: max-content; gap: 18px; padding: 0 0 20px; will-change: transform; }
.resume-work-card { --center-weight: 0; flex: 0 0 clamp(210px, 17vw, 330px); height: clamp(250px, 23vw, 430px); overflow: hidden; background: #090909; filter: brightness(calc(.72 + var(--center-weight) * .35)); transform: translate3d(0,0,0); transition: transform 360ms cubic-bezier(.22,1,.36,1), filter 360ms ease; }
.resume-work-card.is-landscape { flex-basis: clamp(320px, 26vw, 500px); }
.resume-work-card img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.resume-work-card:hover { filter: brightness(1.06) saturate(1.04); transform: translate3d(0,-10px,0) perspective(900px) rotateX(4.5deg) rotateY(8deg) scale(1.075); }
```

Add the approved kinetic title transforms:

```css
.resume-intro-title:hover span:first-child, .resume-intro-title.is-hovered span:first-child { transform: translate3d(19px,-9px,0) rotate(-1.28deg) scale(1.02); }
.resume-intro-title:hover span:last-child, .resume-intro-title.is-hovered span:last-child { transform: translate3d(15px,15px,0) rotate(-.63deg) scale(1.01); }
.resume-career-title:hover span:nth-child(1), .resume-career-title.is-hovered span:nth-child(1) { transform: translate3d(19px,-8px,0) rotate(-1.27deg) scale(1.02); }
.resume-career-title:hover span:nth-child(2), .resume-career-title.is-hovered span:nth-child(2) { transform: translate3d(-24px,6px,0) rotate(.86deg) scale(.995); }
.resume-career-title:hover span:nth-child(3), .resume-career-title.is-hovered span:nth-child(3) { transform: translate3d(15px,15px,0) rotate(-.64deg) scale(1.01); }
```

- [ ] **Step 2: Replace CSS parallax fallback**

```css
@keyframes resumeParallaxView {
  0% { object-position: var(--resume-parallax-focal-x) 73%; transform: scale(1.12); }
  52% { object-position: var(--resume-parallax-focal-x) 31%; transform: scale(1.03); }
  100% { object-position: var(--resume-parallax-focal-x) -11%; transform: scale(1.12); }
}
```

- [ ] **Step 3: Add responsive and reduced-motion overrides**

```css
@media (max-width: 1100px) {
  .resume-act-intro .resume-act-frame { min-height: 560px; }
  .resume-career-frame { grid-template-columns: 1fr; gap: 48px; }
  .resume-act-career { min-height: 1240px; }
}
@media (max-width: 759px) {
  .resume-act-frame { width: calc(100vw - 36px); }
  .resume-act-intro .resume-act-frame { min-height: 510px; padding-top: 52px; }
  .resume-intro-title { top: 132px; font-size: clamp(4.2rem, 20vw, 6rem); }
  .resume-intro-copy { right: 0; bottom: 32px; left: 0; font-size: .78rem; }
  .resume-parallax-window { height: 300px; }
  .resume-act-career { min-height: 1120px; padding-top: 58px; }
  .resume-career-title { font-size: clamp(4.4rem, 20vw, 6.4rem); }
  .resume-career-head { font-size: .56rem; }
  .resume-work-card { flex-basis: 190px; height: 260px; }
  .resume-work-card.is-landscape { flex-basis: 290px; }
  .career-detail-grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .resume-kinetic-title span, .resume-work-card, .resume-parallax-image { transition: none; animation: none; }
  .resume-kinetic-title:hover span, .resume-kinetic-title.is-hovered span, .resume-work-card:hover { transform: none; }
  .resume-parallax-image { object-position: 50% 50%; transform: scale(1.03); }
}
```

- [ ] **Step 4: Run both static scripts**

Run:

```powershell
node scripts/verify-resume-career-system.mjs
node scripts/verify-resume-parallax.mjs
```

Expected: both commands exit zero.

## Task 6: Run Browser Verification

**Files:**
- Verify only

- [ ] **Step 1: Run the viewport verification against the implemented third screen**

Run in one terminal:

```powershell
npm run dev -- --host 127.0.0.1 --port 5173
```

Run in another terminal:

```powershell
node scripts/verify-resume-viewport.mjs http://127.0.0.1:5173/
```

Expected: browser verification exits zero for `desktop-1440`, `desktop-1280`, and `mobile-390`.

## Task 7: Final Verification

**Files:**
- Verify only

- [ ] **Step 1: Run the full third-screen check set**

```powershell
node scripts/verify-resume-career-system.mjs
node scripts/verify-resume-parallax.mjs
node scripts/verify-resume-viewport.mjs http://127.0.0.1:5173/
npm run build
```

Expected: every command exits zero.

- [ ] **Step 2: Capture and inspect desktop and mobile screenshots**

Use browser automation to capture:

- `1920x1080` Act One.
- `1920x1080` Act Two with collapsed cards.
- `1920x1080` Act Two with one expanded card.
- `390x844` Act One.
- `390x844` Act Two.

Confirm visually:

- Act One uses deliberate black negative space and a restrained robot vacuum focal sweep.
- Act Two title and upper-right accordion feel balanced.
- Bottom thumbnails remain separate from resume information.
- Expanded card does not collide with the rail.
- Mobile spacing remains intentional.

- [ ] **Step 3: Inspect the diff boundary**

Run:

```powershell
git diff -- src/main.js src/styles.css scripts/verify-resume-career-system.mjs scripts/verify-resume-parallax.mjs scripts/verify-resume-viewport.mjs
```

Expected: only third-screen rendering, resume-scoped styles, and resume verification scripts change.
