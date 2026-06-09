import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(resolve(root, "src/main.js"), "utf8");
const styles = readFileSync(resolve(root, "src/styles.css"), "utf8");

function extractFunction(content, name) {
  const start = content.indexOf(`function ${name}(`);
  if (start === -1) return "";
  const next = content.slice(start + 1).search(/\nfunction\s+[A-Za-z0-9_$]+\s*\(/);
  return next === -1 ? content.slice(start) : content.slice(start, start + 1 + next);
}

function extractRegion(content, startMarker, endMarker) {
  const start = content.indexOf(startMarker);
  if (start === -1) return "";
  const end = content.indexOf(endMarker, start + startMarker.length);
  return end === -1 ? content.slice(start) : content.slice(start, end);
}

const renderResume = extractFunction(source, "renderResume");
const setupResumeWorksGallery = extractFunction(source, "setupResumeWorksGallery");
const resumeStyles = extractRegion(styles, ".resume-section", ".archives-section");

const checks = [
  {
    name: "resume career act exposes a Lu78-style cylinder wall scene after the career copy",
    pass:
      renderResume.includes('class="resume-works-gallery resume-work-wall-scene resume-cylinder-wall-scene"') &&
      renderResume.includes("data-resume-work-wall-scene") &&
      renderResume.includes("data-resume-cylinder-scene")
  },
  {
    name: "wall scene uses 20 columns with three stacked rows",
    pass:
      renderResume.includes("wallColumnCount = 20") &&
      renderResume.includes("wallRows = [0, 1, 2]") &&
      renderResume.includes("Array.from({ length: wallColumnCount }") &&
      renderResume.includes("columnIndex * wallRows.length")
  },
  {
    name: "wall columns and cards expose cylinder position data",
    pass:
      renderResume.includes("data-wall-zone") &&
      renderResume.includes("data-cylinder-index") &&
      renderResume.includes("data-cylinder-row") &&
      renderResume.includes("--column-index:") &&
      renderResume.includes("--row-index:")
  },
  {
    name: "wall controller supports 3D column rotation, pointer tilt, and drag inertia",
    pass:
      setupResumeWorksGallery.includes("[data-resume-cylinder-column]") &&
      setupResumeWorksGallery.includes("requestAnimationFrame") &&
      setupResumeWorksGallery.includes("rotationVelocity") &&
      setupResumeWorksGallery.includes("activePointerId") &&
      setupResumeWorksGallery.includes("targetPitch") &&
      setupResumeWorksGallery.includes("translate3d(") &&
      setupResumeWorksGallery.includes("rotateY(") &&
      setupResumeWorksGallery.includes("rotateX(")
  },
  {
    name: "desktop wall geometry locks the five-clear-card Lu78-style arc profile",
    pass:
      setupResumeWorksGallery.includes("width < 760") &&
      setupResumeWorksGallery.includes("radiusScale: 0.48") &&
      setupResumeWorksGallery.includes("minRadius: 780") &&
      setupResumeWorksGallery.includes("maxRadius: 980") &&
      setupResumeWorksGallery.includes("depthScale: 0.82") &&
      setupResumeWorksGallery.includes("visibleStartFactor: 2.0") &&
      setupResumeWorksGallery.includes("visibleEndFactor: 5.35") &&
      setupResumeWorksGallery.includes("centerFactor: 1") &&
      setupResumeWorksGallery.includes("nearFactor: 3.3") &&
      setupResumeWorksGallery.includes("spacingScale: 1.06") &&
      setupResumeWorksGallery.includes("arcProfile.depthScale")
  },
  {
    name: "wall geometry controls horizontal spacing independently from card width",
    pass:
      setupResumeWorksGallery.includes("arcProfile.spacingScale") &&
      setupResumeWorksGallery.includes("radius * Math.sin(angle) * arcProfile.spacingScale") &&
      setupResumeWorksGallery.includes("spacingScale: 1")
  },
  {
    name: "CSS places the gallery below the career content as its own scene",
    pass:
      resumeStyles.includes(".resume-work-wall-scene") &&
      resumeStyles.includes("position: relative;") &&
      resumeStyles.includes("height: clamp(720px, 88vh, 900px);") &&
      resumeStyles.includes("margin-top: clamp(12px, 2vh, 34px);") &&
      resumeStyles.includes("z-index: 1;")
  },
  {
    name: "CSS reserves real vertical space for the career content above the wall",
    pass:
      resumeStyles.includes(".resume-career-frame") &&
      resumeStyles.includes("z-index: 3;") &&
      resumeStyles.includes("min-height: clamp(520px, 58vh, 620px);")
  },
  {
    name: "CSS creates the reference-style center-bright edge-dark treatment",
    pass:
      resumeStyles.includes('[data-wall-zone="center"]') &&
      resumeStyles.includes('[data-wall-zone="near-edge"]') &&
      resumeStyles.includes('[data-wall-zone="far-edge"]') &&
      resumeStyles.includes('[data-wall-zone="hidden"]') &&
      resumeStyles.includes("saturate(") &&
      resumeStyles.includes("brightness(") &&
      resumeStyles.includes("radial-gradient(ellipse at 50% 50%")
  },
  {
    name: "CSS keeps five columns readable by separating edge and hidden filters",
    pass:
      resumeStyles.includes("brightness(0.66)") &&
      resumeStyles.includes("brightness(0.46)") &&
      resumeStyles.includes(".resume-cylinder-column[data-wall-zone=\"hidden\"] .resume-cylinder-card img")
  },
  {
    name: "CSS slightly narrows desktop cylinder cards so the center row keeps breathing room",
    pass:
      resumeStyles.includes("--cylinder-card-w: clamp(224px, 14.8vw, 286px);") &&
      resumeStyles.includes("--cylinder-card-h: clamp(156px, 10.8vw, 210px);") &&
      resumeStyles.includes("--cylinder-gap: clamp(24px, 2.1vw, 40px);")
  },
  {
    name: "CSS adds perspective and edge fade to the wall",
    pass:
      resumeStyles.includes("perspective: 1150px;") &&
      resumeStyles.includes("width: min(2140px, 112vw);") &&
      resumeStyles.includes("mask-image: linear-gradient(90deg, transparent 0%, #000 8%, #000 92%, transparent 100%);") &&
      resumeStyles.includes("rotateX(") &&
      resumeStyles.includes("rotateY(") &&
      resumeStyles.includes("transform-style: preserve-3d") &&
      resumeStyles.includes(".resume-cylinder-wall-scene::before") &&
      resumeStyles.includes("linear-gradient(90deg")
  },
  {
    name: "CSS defines the cylinder column and card layers",
    pass:
      resumeStyles.includes(".resume-cylinder-column") &&
      resumeStyles.includes(".resume-cylinder-card") &&
      resumeStyles.includes("backface-visibility: hidden") &&
      resumeStyles.includes("will-change: transform")
  },
  {
    name: "CSS includes entrance and reduced-motion wall handling",
    pass:
      resumeStyles.includes("resumeCylinderWallReveal") &&
      resumeStyles.includes("@media (prefers-reduced-motion: reduce)") &&
      resumeStyles.includes(".resume-cylinder-wall-scene")
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Resume work wall scene verification failed:");
  failures.forEach((failure) => console.error(`- ${failure.name}`));
  process.exit(1);
}

console.log("Resume work wall scene contract passed.");
