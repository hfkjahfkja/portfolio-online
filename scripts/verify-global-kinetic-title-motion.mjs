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

const renderKineticTitleSpans = extractFunction(source, "renderKineticTitleSpans");
const renderReferenceArchiveSection = extractFunction(source, "renderReferenceArchiveSection");
const renderPage = extractFunction(source, "renderPage");
const setupResumeTitleMotion = extractFunction(source, "setupResumeTitleMotion");
const titleStyles = extractRegion(styles, ".resume-kinetic-title", ".resume-title-accent");
const globalTitleStyles = extractRegion(styles, ".global-kinetic-title", ".resume-intro-title");
const resumeStyles = extractRegion(styles, ".resume-section", ".archives-section");
const reducedMotionStyles = extractRegion(styles, "@media (prefers-reduced-motion: reduce)", "@media (max-width: 880px)");

const checks = [
  {
    name: "shared kinetic title helper wraps each title line in spans",
    pass:
      renderKineticTitleSpans.includes("const lines = Array.isArray(title)") &&
      renderKineticTitleSpans.includes(".map((line) => `<span>${esc(line)}</span>`")
  },
  {
    name: "home hero headline uses the resume kinetic title motion contract",
    pass:
      renderPage.includes('class="hero-title resume-kinetic-title global-kinetic-title global-kinetic-title-center"') &&
      renderPage.includes("data-resume-title") &&
      renderPage.includes('renderKineticTitleSpans("Visuals that sell.")')
  },
  {
    name: "archive section English titles use the same kinetic title contract",
    pass:
      renderReferenceArchiveSection.includes('class="reference-title resume-kinetic-title global-kinetic-title"') &&
      renderReferenceArchiveSection.includes("data-resume-title") &&
      renderReferenceArchiveSection.includes("renderKineticTitleSpans(section.title)")
  },
  {
    name: "contact title uses the same kinetic title contract",
    pass:
      renderPage.includes('class="contact-title resume-kinetic-title global-kinetic-title global-kinetic-title-center"') &&
      renderPage.includes("data-resume-title") &&
      renderPage.includes('renderKineticTitleSpans(["Talents & Stage", "Integrated with Might"])')
  },
  {
    name: "existing resume title motion setup controls every shared title",
    pass:
      setupResumeTitleMotion.includes('document.querySelectorAll("[data-resume-title]")') &&
      setupResumeTitleMotion.includes('title.classList.add("is-hovered")') &&
      setupResumeTitleMotion.includes('title.classList.remove("is-hovered")')
  },
  {
    name: "shared title CSS keeps the third-screen typography base",
    pass:
      titleStyles.includes('font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;') &&
      titleStyles.includes("font-weight: 300;") &&
      titleStyles.includes("letter-spacing: 0;") &&
      titleStyles.includes("line-height: 0.84;") &&
      titleStyles.includes("text-transform: none;")
  },
  {
    name: "career-map title can receive pointer events inside the non-interactive career frame",
    pass:
      resumeStyles.includes(".resume-career-frame .resume-kinetic-title") &&
      resumeStyles.includes("pointer-events: auto;")
  },
  {
    name: "global titles define the same span-based hover offsets",
    pass:
      globalTitleStyles.includes(".global-kinetic-title > span") &&
      globalTitleStyles.includes(".global-kinetic-title:hover > span:nth-child(1)") &&
      globalTitleStyles.includes(".global-kinetic-title.is-hovered > span:nth-child(2)") &&
      globalTitleStyles.includes("pointer-events: auto;") &&
      globalTitleStyles.includes("translate3d(19px, -9px, 0)") &&
      globalTitleStyles.includes("translate3d(-24px, 6px, 0)") &&
      globalTitleStyles.includes("translate3d(15px, 15px, 0)")
  },
  {
    name: "reduced motion disables shared kinetic title transforms",
    pass:
      reducedMotionStyles.includes(".resume-kinetic-title span") &&
      reducedMotionStyles.includes(".resume-kinetic-title:hover span") &&
      reducedMotionStyles.includes(".resume-kinetic-title.is-hovered span")
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Global kinetic title motion verification failed:");
  failures.forEach((failure) => console.error(`- ${failure.name}`));
  process.exit(1);
}

console.log("Global kinetic title motion contract passed.");
