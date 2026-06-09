import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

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

function extractCssRule(content, selector) {
  const start = content.indexOf(`${selector} {`);
  if (start === -1) return "";
  const end = content.indexOf("\n}", start);
  return end === -1 ? "" : content.slice(start, end + 2);
}

function includesInOrder(content, snippets) {
  let cursor = -1;
  return snippets.every((snippet) => {
    cursor = content.indexOf(snippet, cursor + 1);
    return cursor !== -1;
  });
}

const renderResume = extractFunction(source, "renderResume");
const renderCareerNode = extractFunction(source, "renderCareerNode");
const setupResumeNodes = extractFunction(source, "setupResumeNodes");
const setupResumeStageChrome = extractFunction(source, "setupResumeStageChrome");
const setupResumeWorksGallery = extractFunction(source, "setupResumeWorksGallery");
const boot = extractFunction(source, "boot");
const resumeStyles = extractRegion(styles, ".resume-section", ".archives-section");
const resumeKineticTitleRule = extractCssRule(resumeStyles, ".resume-kinetic-title");
const resumeTitleAccentRule = extractCssRule(resumeStyles, ".resume-title-accent");
const resumeMarkup = `${renderResume}\n${renderCareerNode}`;
const galleryIdsMatch = renderResume.match(/const galleryWorkIds = \[([\s\S]*?)\];/);
const galleryIds = galleryIdsMatch
  ? [...galleryIdsMatch[1].matchAll(/"([^"]+)"/g)].map((match) => match[1])
  : [];
const roboticCleanerIds = galleryIds.filter((id) => /^w01(?:3[2-9]|4\d|5\d|6\d|7\d)$/.test(id));
const singleProductMotionIds = galleryIds.filter((id) => /^w00(?:3[2-9]|4\d|5[0-7])$/.test(id));
const hasClasses = (content, classNames) =>
  [...content.matchAll(/class=["']([^"']+)["']/g)].some((match) => {
    const tokens = match[1].split(/\s+/);
    return classNames.every((className) => tokens.includes(className));
  });
const careerPairs = [
  ["2024 - 至今", "AI 视觉工程师"],
  ["2020 - 2024", "商业视觉负责人"],
  ["2018 - 2020", "电商视觉策略"],
  ["2016 - 2018", "材质与精修体系"]
];
const careerPairsAreOrdered = careerPairs.every(([period, title], index) => {
  const pairPattern = new RegExp(
    `period:\\s*["']${period}["'][\\s\\S]*?title:\\s*["']${title}["']`
  );
  const match = pairPattern.exec(renderResume);
  if (!match) return false;
  const nextPair = careerPairs[index + 1];
  if (!nextPair) return true;
  const nextPeriodIndex = renderResume.indexOf(nextPair[0]);
  return match.index < nextPeriodIndex;
});

const checks = [
  {
    name: "renderResume() exists",
    pass: Boolean(renderResume)
  },
  {
    name: "resume includes the visual-system intro act",
    pass: hasClasses(renderResume, ["resume-act", "resume-act-intro"])
  },
  {
    name: "resume includes the career-map act",
    pass: hasClasses(renderResume, ["resume-act", "resume-act-career"])
  },
  {
    name: "resume includes the prototype study bar",
    pass:
      hasClasses(renderResume, ["resume-study-bar"]) &&
      renderResume.includes("THIRD SCREEN / REVISED STRUCTURE") &&
      renderResume.includes("PARALLAX BANNER · CAREER INDEX · SLOW WORKS GALLERY")
  },
  {
    name: "intro title uses VISUAL / SYST(E)M. with the acid accent",
    pass:
      renderResume.includes('<span>VISUAL</span>') &&
      renderResume.includes('SYST<span class="resume-title-accent">E</span>M.')
  },
  {
    name: "career title uses CAR(E)ER MAP / BUILT IN / VERSIONS. with the acid accent",
    pass:
      renderResume.includes('CAR<span class="resume-title-accent">E</span>ER MAP') &&
      renderResume.includes("<span>BUILT IN</span>") &&
      renderResume.includes("<span>VERSIONS.</span>")
  },
  {
    name: "career header communicates 2016 -> 2026 / 10 YEARS",
    pass: renderResume.includes("2016 - 2026 / 10 YEARS")
  },
  {
    name: "career periods and titles use the confirmed newest-first pairings",
    pass: careerPairsAreOrdered
  },
  {
    name: "career detail rows keep the role, keyword, and output labels",
    pass: renderResume.includes("角色") && renderResume.includes("关键词") && renderResume.includes("产出")
  },
  {
    name: "career nodes expose collapsed aria hooks",
    pass:
      resumeMarkup.includes("data-career-node") &&
      resumeMarkup.includes('aria-expanded="false"') &&
      resumeMarkup.includes('aria-hidden="true"')
  },
  {
    name: "career node setup updates aria state",
    pass:
      setupResumeNodes.includes('setAttribute("aria-expanded"') &&
      setupResumeNodes.includes('setAttribute("aria-hidden"')
  },
  {
    name: "career node setup keeps click, hover, leave, and 680ms lock hooks",
    pass:
      setupResumeNodes.includes("allowCollapse && activeNode === currentActiveNode ? null : activeNode") &&
      setupResumeNodes.includes("mouseover") &&
      setupResumeNodes.includes("allowCollapse: false") &&
      setupResumeNodes.includes("mouseleave") &&
      setupResumeNodes.includes("setActiveCareerNode(null)") &&
      /hoverLockedUntil\s*=\s*now\s*\+\s*680/.test(setupResumeNodes)
  },
  {
    name: "career act includes the bottom works viewport and draggable track",
    pass:
      hasClasses(renderResume, ["resume-works-viewport"]) &&
      renderResume.includes("data-resume-works-viewport") &&
      hasClasses(renderResume, ["resume-works-track"]) &&
      renderResume.includes("data-resume-works-track") &&
      renderResume.includes("data-resume-work-card")
  },
  {
    name: "works wall removes rail helper copy and selected-works labels",
    pass:
      !renderResume.includes("SLOW DRIFT") &&
      !renderResume.includes("resume-works-helper") &&
      !renderResume.includes("SELECTED WORKS")
  },
  {
    name: "intro keeps the approved long-form prototype copy",
    pass:
      renderResume.includes("从材质精修、电商视觉策略到商业视觉统筹，我更关心视觉如何准确表达产品价值，并持续形成可复用的方法。") &&
      renderResume.includes("如今，这套商业判断继续进入 AI 影像流程：让技术放大创意效率，而不是替代审美与决策。")
  },
  {
    name: "works wall keeps a balanced 60-image sequence in 20 cylinder columns",
    pass:
      renderResume.includes("const galleryWorkIds = [") &&
      galleryIds.length >= 60 &&
      new Set(galleryIds).size === galleryIds.length &&
      roboticCleanerIds.length >= 3 &&
      roboticCleanerIds.length <= 6 &&
      singleProductMotionIds.length >= 4 &&
      singleProductMotionIds.length <= 8 &&
      renderResume.includes("wallColumnCount = 20") &&
      renderResume.includes("wallRows = [0, 1, 2]")
  },
  {
    name: "works cylinder controller exists and is registered",
    pass: Boolean(setupResumeWorksGallery) && /setupResumeWorksGallery\s*\(\s*\)\s*;/.test(boot)
  },
  {
    name: "resume stage chrome keeps the global nav visible above the prototype study bar",
    pass:
      Boolean(setupResumeStageChrome) &&
      /setupResumeStageChrome\s*\(\s*\)\s*;/.test(boot) &&
      setupResumeStageChrome.includes("is-resume-stage") &&
      styles.includes("body.is-resume-stage .hero-nav") &&
      styles.includes("z-index: 180;") &&
      styles.includes("opacity: 1 !important;") &&
      styles.includes("pointer-events: auto;") &&
      styles.includes("body.is-resume-stage .resume-study-bar") &&
      !styles.includes("body.is-resume-stage .hero-nav {\n  opacity: 0 !important;")
  },
  {
    name: "resume CSS region exists",
    pass: Boolean(resumeStyles)
  },
  {
    name: "both resume acts and headings have scoped styles",
    pass:
      resumeStyles.includes(".resume-act") &&
      resumeStyles.includes(".resume-act-frame") &&
      resumeStyles.includes(".resume-act-intro") &&
      resumeStyles.includes(".resume-act-career") &&
      resumeStyles.includes(".resume-study-bar") &&
      resumeStyles.includes(".resume-kinetic-title") &&
      resumeStyles.includes(".resume-title-accent") &&
      resumeStyles.includes(".resume-career-head")
  },
  {
    name: "works wall has scoped bottom-gallery and cylinder styles",
    pass:
      resumeStyles.includes(".resume-works-gallery") &&
      resumeStyles.includes(".resume-works-viewport") &&
      resumeStyles.includes(".resume-works-track") &&
      resumeStyles.includes(".resume-cylinder-wall-scene") &&
      resumeStyles.includes(".resume-cylinder-column") &&
      resumeStyles.includes(".resume-cylinder-card")
  },
  {
    name: "resume layout CSS keeps the approved prototype scale, edge positioning, and hero typography",
    pass:
      resumeStyles.includes(".resume-section {\n  min-height: 100vh;\n  padding: 0;") &&
      resumeStyles.includes(".resume-study-bar {\n  position: fixed;") &&
      resumeStyles.includes("min-height: 112vh;") &&
      resumeStyles.includes("grid-template-rows: 1fr minmax(260px, 29vw);") &&
      resumeKineticTitleRule.includes("color: #f8f4e9;") &&
      resumeKineticTitleRule.includes('font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;') &&
      resumeKineticTitleRule.includes("font-weight: 300;") &&
      resumeKineticTitleRule.includes("letter-spacing: 0;") &&
      resumeKineticTitleRule.includes("text-transform: none;") &&
      resumeStyles.includes("right: clamp(24px, 4vw, 76px);") &&
      resumeStyles.includes("left: clamp(24px, 4vw, 76px);") &&
      resumeStyles.includes("font-size: clamp(58px, 7vw, 116px);") &&
      resumeStyles.includes("font-size: clamp(52px, 6.5vw, 106px);")
  },
  {
    name: "resume title accent inherits the white heading color instead of green",
    pass:
      resumeTitleAccentRule.includes("display: inline;") &&
      resumeTitleAccentRule.includes("color: inherit;") &&
      !resumeTitleAccentRule.includes("#d8ff4f") &&
      !resumeTitleAccentRule.includes("219, 255, 77")
  },
  {
    name: "resume kinetic title keeps its hover animation hooks",
    pass:
      renderResume.includes("data-resume-title") &&
      source.includes('document.querySelectorAll("[data-resume-title]")') &&
      resumeStyles.includes(".resume-intro-title:hover > span:first-child") &&
      resumeStyles.includes(".resume-intro-title.is-hovered > span:last-child") &&
      resumeStyles.includes(".resume-career-title:hover > span:nth-child(1)") &&
      resumeStyles.includes(".resume-career-title.is-hovered > span:nth-child(3)")
  },
  {
    name: "accordion cards retain active, panel, and CSS plus-minus styles",
    pass:
      resumeStyles.includes(".career-node") &&
      resumeStyles.includes(".career-node.is-active") &&
      resumeStyles.includes(".career-node-panel") &&
      resumeStyles.includes(".career-node-icon::before") &&
      resumeStyles.includes(".career-node-icon::after") &&
      resumeStyles.includes(".career-node.is-active .career-node-icon::after")
  },
  {
    name: "resume CSS keeps a reduced-motion fallback",
    pass: resumeStyles.includes("@media (prefers-reduced-motion: reduce)")
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Resume Career System verification failed:");
  failures.forEach((failure) => console.error(`- ${failure.name}`));
  process.exit(1);
}

console.log("Resume Career System contract passed.");
