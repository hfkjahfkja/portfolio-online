import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mainPath = path.join(root, "src", "main.js");
const stylesPath = path.join(root, "src", "styles.css");
const assetPath = path.join(root, "public", "resume", "third-screen-bg.jpg");

const main = fs.readFileSync(mainPath, "utf8");
const styles = fs.readFileSync(stylesPath, "utf8");

function extractFunction(content, name) {
  const start = content.indexOf(`function ${name}(`);
  if (start === -1) return "";
  const next = content.slice(start + 1).search(/\nfunction\s+[A-Za-z0-9_$]+\s*\(/);
  return next === -1 ? content.slice(start) : content.slice(start, start + 1 + next);
}

function extractBalancedBlock(content, marker) {
  const start = content.indexOf(marker);
  if (start === -1) return "";
  const open = content.indexOf("{", start + marker.length);
  if (open === -1) return "";
  let depth = 0;
  for (let index = open; index < content.length; index += 1) {
    if (content[index] === "{") depth += 1;
    if (content[index] === "}") depth -= 1;
    if (depth === 0) return content.slice(start, index + 1);
  }
  return "";
}

function collectBalancedBlocks(content, marker) {
  const blocks = [];
  let cursor = 0;
  while (cursor < content.length) {
    const start = content.indexOf(marker, cursor);
    if (start === -1) break;
    const block = extractBalancedBlock(content.slice(start), marker);
    if (!block) break;
    blocks.push(block);
    cursor = start + block.length;
  }
  return blocks;
}

function collectCssBlocks(content, selectorFragment) {
  const blocks = [];
  const pattern = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = pattern.exec(content))) {
    if (match[1].includes(selectorFragment)) blocks.push(match[0]);
  }
  return blocks.join("\n");
}

function hasVerticalTranslate(content) {
  if (/translateY\s*\(/i.test(content)) return true;
  const isZero = (value) => /^0(?:\.0+)?(?:px|%|rem|em)?$/i.test(value.trim());
  const hasTranslate3dY = [...content.matchAll(/translate3d\s*\(\s*([^,]+),\s*([^,]+),\s*([^)]+)\)/gi)].some(
    (match) => !isZero(match[2])
  );
  const hasTranslateY = [...content.matchAll(/(?<!translate3d)translate\s*\(\s*([^,)]+)\s*,\s*([^)]+)\)/gi)].some(
    (match) => !isZero(match[2])
  );
  return hasTranslate3dY || hasTranslateY;
}

const renderResume = extractFunction(main, "renderResume");
const setupResumeParallax = extractFunction(main, "setupResumeParallax");
const boot = extractFunction(main, "boot");
const resumeParallaxViews = collectBalancedBlocks(styles, "@keyframes resumeParallaxView");
const resumeParallaxImageCss = collectCssBlocks(styles, ".resume-parallax-image");
const fallbackPattern =
  /0%\s*\{[\s\S]*?object-position:\s*var\(--resume-parallax-focal-x\)\s+92%;[\s\S]*?transform:\s*scale\(1\.2\);[\s\S]*?52%\s*\{[\s\S]*?object-position:\s*var\(--resume-parallax-focal-x\)\s+32%;[\s\S]*?transform:\s*scale\(1\.055\);[\s\S]*?100%\s*\{[\s\S]*?object-position:\s*var\(--resume-parallax-focal-x\)\s+-28%;[\s\S]*?transform:\s*scale\(1\.2\);/;
const fallbackKeyframes =
  resumeParallaxViews.length > 0 && resumeParallaxViews.every((block) => fallbackPattern.test(block));
const scopedCss = `${resumeParallaxViews.join("\n")}\n${resumeParallaxImageCss}`;

const checks = [
  {
    name: "renderResume() includes the third-screen replacement parallax window",
    pass:
      renderResume.includes("resume-parallax-window") &&
      renderResume.includes("data-resume-parallax") &&
      renderResume.includes("/resume/third-screen-bg.jpg") &&
      renderResume.includes("data-resume-parallax-image")
  },
  {
    name: "setupResumeParallax() exists and is registered",
    pass:
      Boolean(setupResumeParallax) &&
      /setupResumeParallax\s*\(\s*\)\s*;/.test(boot) &&
      setupResumeParallax.includes('windowEl.classList.add("is-js-parallax")')
  },
  {
    name: "setupResumeParallax() keeps rAF, scroll, and reduced-motion contracts",
    pass:
      setupResumeParallax.includes("requestAnimationFrame") &&
      setupResumeParallax.includes('window.addEventListener("scroll", queueRender') &&
      setupResumeParallax.includes('window.matchMedia("(prefers-reduced-motion: reduce)")')
  },
  {
    name: "setupResumeParallax() uses stronger focal sweep and center scale",
    pass:
      setupResumeParallax.includes("focalStart: 92") &&
      setupResumeParallax.includes("focalEnd: -28") &&
      setupResumeParallax.includes("maxScale: 1.2") &&
      setupResumeParallax.includes("minScale: 1.055") &&
      setupResumeParallax.includes("focalStart: 82") &&
      setupResumeParallax.includes("focalEnd: -2") &&
      setupResumeParallax.includes("maxScale: 1.16") &&
      setupResumeParallax.includes("minScale: 1.04") &&
      setupResumeParallax.includes("--resume-parallax-focal-y") &&
      setupResumeParallax.includes("--resume-parallax-scale")
  },
  {
    name: "setupResumeParallax() mirrors the approved prototype scroll window",
    pass:
      setupResumeParallax.includes("viewportHeight * 0.88") &&
      setupResumeParallax.includes("viewportHeight * 0.76 + rect.height") &&
      setupResumeParallax.includes("(start - rect.top) / travel")
  },
  {
    name: "setupResumeParallax() has no independent vertical translate layer",
    pass:
      !setupResumeParallax.includes("--resume-parallax-y") &&
      !hasVerticalTranslate(setupResumeParallax)
  },
  {
    name: "resume parallax image CSS has no independent vertical translate layer",
    pass:
      !scopedCss.includes("--resume-parallax-y") &&
      !hasVerticalTranslate(scopedCss)
  },
  {
    name: "resumeParallaxView keyframes mirror 92% -> 32% -> -28% and 1.2 -> 1.055 -> 1.2",
    pass: fallbackKeyframes
  },
  {
    name: "resume parallax image CSS keeps focal position and scale variables",
    pass:
      resumeParallaxImageCss.includes("--resume-parallax-focal-x") &&
      resumeParallaxImageCss.includes("--resume-parallax-focal-y") &&
      resumeParallaxImageCss.includes("--resume-parallax-scale") &&
      resumeParallaxImageCss.includes("object-position: var(--resume-parallax-focal-x) var(--resume-parallax-focal-y)")
  },
  {
    name: "resume parallax CSS mirrors the approved banner filter and overlay layers",
    pass:
      styles.includes("filter: saturate(0.82) brightness(0.72) contrast(1.08);") &&
      styles.includes("linear-gradient(180deg, rgba(0, 0, 0, 0.52), transparent 24%, transparent 74%, rgba(0, 0, 0, 0.42))") &&
      styles.includes("linear-gradient(90deg, rgba(0, 0, 0, 0.36), transparent 18%, transparent 78%, rgba(0, 0, 0, 0.42))") &&
      styles.includes("repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.046) 0 1px, transparent 1px 4px)")
  },
  {
    name: "resume parallax banner keeps the shortened third-screen row height",
    pass: styles.includes("grid-template-rows: 1fr minmax(260px, 29vw);")
  },
  {
    name: "resume parallax CSS keeps view-timeline and reduced-motion fallbacks",
    pass:
      styles.includes(".resume-parallax-window:not(.is-js-parallax) .resume-parallax-image") &&
      styles.includes("animation-timeline: view()") &&
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.resume-parallax-image[\s\S]*?animation:\s*none/.test(styles)
  },
  {
    name: "third-screen replacement asset exists",
    pass: fs.existsSync(assetPath) && fs.statSync(assetPath).size > 900_000
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Resume parallax verification failed:");
  failures.forEach((failure) => console.error(`- ${failure.name}`));
  process.exit(1);
}

console.log("Resume parallax verification passed.");
