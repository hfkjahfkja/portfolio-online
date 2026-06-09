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
    name: "resume renders a Lu78-style cylinder wall scene",
    pass:
      renderResume.includes("wallColumnCount = 20") &&
      renderResume.includes("wallRows = [0, 1, 2]") &&
      renderResume.includes("resume-cylinder-wall-scene") &&
      renderResume.includes("data-resume-cylinder-scene")
  },
  {
    name: "wall markup uses 20 columns with three stacked cards",
    pass:
      renderResume.includes("data-resume-cylinder-column") &&
      renderResume.includes("data-cylinder-index") &&
      renderResume.includes("data-cylinder-row") &&
      renderResume.includes("resume-cylinder-card")
  },
  {
    name: "wall controller animates a 3D carousel with drag inertia",
    pass:
      setupResumeWorksGallery.includes("[data-resume-cylinder-column]") &&
      setupResumeWorksGallery.includes("requestAnimationFrame") &&
      setupResumeWorksGallery.includes("rotationVelocity") &&
      setupResumeWorksGallery.includes("activePointerId") &&
      setupResumeWorksGallery.includes("rotateY(") &&
      setupResumeWorksGallery.includes("translate3d(")
  },
  {
    name: "wall controller supports vertical pointer tilt and edge opacity",
    pass:
      setupResumeWorksGallery.includes("targetPitch") &&
      setupResumeWorksGallery.includes("columnTiltOffsets") &&
      setupResumeWorksGallery.includes("pointerEvents") &&
      setupResumeWorksGallery.includes("style.opacity")
  },
  {
    name: "CSS creates a perspective stage with static edge fade",
    pass:
      resumeStyles.includes(".resume-cylinder-wall-scene") &&
      resumeStyles.includes(".resume-cylinder-stage") &&
      resumeStyles.includes("perspective:") &&
      resumeStyles.includes(".resume-cylinder-wall-scene::before") &&
      resumeStyles.includes("linear-gradient(90deg")
  },
  {
    name: "CSS defines 3D column and card layers",
    pass:
      resumeStyles.includes(".resume-cylinder-column") &&
      resumeStyles.includes(".resume-cylinder-card") &&
      resumeStyles.includes("transform-style: preserve-3d") &&
      resumeStyles.includes("backface-visibility: hidden") &&
      resumeStyles.includes("will-change: transform")
  },
  {
    name: "CSS keeps mobile and reduced-motion fallbacks",
    pass:
      resumeStyles.includes("@media (max-width: 759px)") &&
      resumeStyles.includes("@media (prefers-reduced-motion: reduce)") &&
      resumeStyles.includes(".resume-cylinder-wall-scene")
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  throw new Error(`Resume cylinder wall verification failed:\n${failures.map((failure) => `- ${failure.name}`).join("\n")}`);
}

console.log("Resume cylinder wall contract passed.");
