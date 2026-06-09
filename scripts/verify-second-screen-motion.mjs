import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(resolve(root, "src/main.js"), "utf8");
const styles = readFileSync(resolve(root, "src/styles.css"), "utf8");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

for (const file of ["01.jpg", "02.jpg", "03.jpg"]) {
  assert(existsSync(resolve(root, "public/second-bg-columns", file)), `missing second-screen column strip ${file}`);
  assert(source.includes(`/second-bg-columns/${file}`), `second screen should render column strip ${file}`);
}

assert(!source.includes("/second-reference/"), "reference GIF should not be used as a page background");
assert(!source.includes("secondReferenceFrames"), "reference GIF should guide motion only, not become the page background");
assert(!source.includes("640.gif") && !styles.includes("640.gif"), "F:/640.gif should not replace the existing second-screen column images");
assert(!styles.includes(".second-reference-stage"), "reference frame stage should not be rendered");

assert(source.includes("const secondBgColumns = ["), "second screen should use three long column strip images");
assert(source.includes("column: \"left\""), "left strip should be modeled as a column track");
assert(source.includes("column: \"center\""), "center strip should be modeled as a column track");
assert(source.includes("column: \"right\""), "right strip should be modeled as a column track");
assert(source.includes("return secondBgColumns"), "renderArrivalGrid should render column strips directly");
assert(!source.includes("return pickArrivalGridWorks(9)"), "second screen should no longer render nine independent cards");
assert(source.includes("class=\"arrival-tile second-bg-card second-bg-strip"), "column strips should share the second-screen motion hooks");

assert(source.includes("y0: -13.5"), "left column should start slightly raised for vertical staggering");
assert(source.includes("y0: 8.5"), "center column should start lower than the side columns");
assert(source.includes("y0: -31.5"), "right column should start highest for a stronger offset");
assert(source.includes("scrollY: -1350"), "left column should travel far enough to reveal the third strip row");
assert(source.includes("scrollY: -1750"), "center column should travel deepest and fastest like the reference");
assert(source.includes("scrollY: -1500"), "right column should travel far enough to reveal the third strip row");
assert(source.includes("imageScrollY: 86"), "left column should keep a visible internal counter-shift during the longer travel");
assert(source.includes("imageScrollY: -118"), "center column should include a stronger reverse internal image drift");
assert(source.includes("imageScrollY: 76"), "right column should keep a visible internal counter-shift during the longer travel");
assert(source.includes("scrollStart: 0.06"), "left column should have its own scroll phase");
assert(source.includes("scrollStart: 0,"), "center column should lead the parallax phase");
assert(source.includes("scrollStart: 0.03"), "right column should start between left and center");
assert(!source.includes("const columnSpeed = {"), "column speed should come from each strip's --scroll-y variable");
assert(source.includes("const scrollY = Number.parseFloat(panel.style.getPropertyValue(\"--scroll-y\")) || 0;"), "render loop should read each strip's scroll-y variable");
assert(source.includes("const scrollStart = Number.parseFloat(panel.style.getPropertyValue(\"--scroll-start\")) || 0;"), "render loop should read each strip's scroll start");
assert(source.includes("const scrollEnd = Number.parseFloat(panel.style.getPropertyValue(\"--scroll-end\")) || 1;"), "render loop should read each strip's scroll end");
assert(source.includes("const columnT = smoothstep(mapRange(currentScroll, scrollStart, scrollEnd, 0, 1));"), "each column should get an eased independent parallax phase");
assert(source.includes("const panelY = scrollY * columnT;"), "columns should slide from their own configured vertical speed and phase");
assert(source.includes("const imageY = currentScroll * imageScrollY;"), "inner image motion should stay scroll-driven");
assert(source.includes("const wheelScale = compactLayout ? 0.012 : 0.006;"), "wheel impulse should be subtle so sticky progress drives the reference-like motion");
assert(source.includes("const scrollEase = compactLayout ? 0.12 : 0.085;"), "scroll easing should use a slower desktop low-pass for smoother motion");
assert(source.includes("currentScroll += (scrollGoal - currentScroll) * scrollEase;"), "scroll easing should add smoother inertia");
assert(source.includes("const scrollGoal = clampScroll(stickyProgress + targetScroll);"), "sticky progress should use the full section height instead of ending early");
assert(source.includes("const wallT = smoothstep(mapRange(currentScroll, 0.04, 1.04, 0, 1));"), "wall should keep moving through the section without topping out too early");
assert(!source.includes("panel.style.setProperty(\"--render-x\""), "render loop should not rewrite layout x each frame");
assert(!source.includes("panel.style.setProperty(\"--render-y\""), "render loop should not rewrite layout y each frame");
assert(!source.includes("panel.style.setProperty(\"--render-w\""), "render loop should not rewrite layout width each frame");
assert(!source.includes("panel.style.setProperty(\"--render-h\""), "render loop should not rewrite layout height each frame");

assert(styles.includes(".second-bg-strip.arrival-tile"), "column strips should have dedicated CSS");
assert(styles.includes("grid-template-rows: 100vh 420vh;"), "second screen should provide a much longer scroll runway");
assert(styles.includes("height: 520vh;"), "second screen height should let all three strip rows travel through the viewport");
assert(styles.includes("min-height: 520vh;"), "second screen min-height should match the longer scroll runway");
const stripRule = styles.match(/\.second-bg-strip\.arrival-tile,[\s\S]*?\.second-bg-strip \.second-bg-float/)?.[0] || "";
assert(stripRule.includes("overflow: hidden;"), "column strip bleed should be clipped to prevent mobile horizontal overflow");
assert(styles.includes("height: auto;"), "column strip height should follow the 600x1800 asset ratio");
assert(styles.includes(".second-bg-strip img"), "column strip images should override card image cropping");
assert(styles.includes("inset: auto;"), "column strip images should reset inherited card inset so the full strip aligns to its column");
assert(styles.includes("position: static;"), "column strip images should not inherit absolute card cropping");
assert(styles.includes("object-fit: contain;"), "provided strip images should not be internally cropped");
assert(styles.includes("width: 132%;"), "provided strip images should have enough vertical overscan for stronger parallax");
assert(styles.includes("max-width: none;"), "provided strip images should be allowed to exceed the global image max-width");
assert(styles.includes("margin-left: -16%;"), "provided strip images should stay centered after wider overscan");
assert(styles.includes("border-radius: 2px;"), "strip corners should stay sharp like the reference");

assert(styles.includes(".second-vignette-overlay {\n  z-index: 12;"), "second screen should keep a dark reference-like vignette");
assert(styles.includes(".second-dot-overlay {\n  z-index: 30;"), "second screen should keep the reference-like dot texture");
assert(styles.includes(".second-scanline-overlay {\n  z-index: 31;"), "second screen should keep the reference-like scanline texture");
assert(!styles.includes("second-bg-white-tail"), "do not copy the reference GIF's final white next-section area");

assert(styles.includes(".category-entry-layer {\n  grid-area: 1 / 1;"), "category layer should remain above the moving background");
assert(source.includes("stage.style.setProperty(\"--cat-1-x\", \"0px\");"), "category button one should not drift with pointer or scroll");
assert(source.includes("stage.style.setProperty(\"--cat-2-x\", \"0px\");"), "category button two should not drift with pointer or scroll");
assert(source.includes("stage.style.setProperty(\"--cat-3-x\", \"0px\");"), "category button three should not drift with pointer or scroll");
assert(styles.includes(".category-float {\n  animation: none;"), "category buttons should not have autonomous floating animation");
assert(source.includes("stage.style.setProperty(\"--category-y\", \"0px\");"), "category buttons should not slide during entrance");
assert(source.includes("stage.style.setProperty(\"--category-scale\", \"1\");"), "category buttons should not scale during entrance");
assert(!styles.includes("transform: translate3d(0, -6px, 0) scale(1.04);"), "category buttons should not move on hover");

console.log("Second-screen column-strip reference-motion contract passed.");
