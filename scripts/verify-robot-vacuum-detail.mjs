import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

const root = new URL("../", import.meta.url);
const mainSource = await readFile(new URL("src/main.js", root), "utf8");
const styleSource = await readFile(new URL("src/styles.css", root), "utf8");

const requiredMainSnippets = [
  'specialDetail: "robot-vacuum"',
  'data-open-special-detail="${esc(referenceHeroSpecialDetail)}"',
  "function buildRobotVacuumDetail()",
  "function openSpecialDetail(type, trigger)",
  "function setupRobotVacuumDetailMotion(overlay, project",
  "ROBOT_VACUUM_IMAGES",
  'data-robot-browser',
  'data-robot-stage-image',
  'data-robot-cluster',
  'data-robot-thumb',
  'data-robot-control="next"',
  'data-robot-arrow="prev"',
  'data-robot-arrow="next"',
  'data-robot-about-toggle',
  'data-robot-work-toggle',
  'data-robot-about-panel',
  'data-robot-about-content',
  "function preloadRobotVacuumImages()",
  "preloadRobotVacuumImages();"
];

const requiredStyleSnippets = [
  ".robot-browser",
  ".robot-browser-stage",
  ".robot-browser-stage-image",
  ".robot-browser-filmstrip",
  ".robot-browser-cluster",
  ".robot-browser-card",
  ".robot-browser-arrow",
  ".robot-browser-top-nav",
  ".robot-browser-top-nav::before",
  ".robot-browser-nav-link:focus-visible",
  '.robot-browser-nav-link[aria-pressed="true"]',
  ".robot-browser-top-nav .detail-close {",
  "top: auto;",
  "left: auto;",
  ".robot-browser-top-nav .detail-close:hover svg",
  ".robot-browser-about-panel",
  ".robot-browser-about-content",
  ".robot-browser.is-about-open"
];

const requiredRobotNavRules = [
  {
    selector: ".robot-browser-top-nav",
    snippets: [
      "gap: 18px;",
      "border-radius: 999px;",
      "background: rgba(8, 8, 8, 0.48);",
      "backdrop-filter: blur(24px);"
    ]
  },
  {
    selector: ".robot-browser-top-nav .detail-close,\n.robot-browser-nav-link",
    snippets: [
      'font-family: Inter, "SF Pro Display", "Segoe UI", Arial, sans-serif;',
      "font-size: 0.7rem;",
      "font-weight: 600;",
      "border-radius: 999px;"
    ]
  },
  {
    selector: ".robot-browser-nav-link.is-active,\n.robot-browser-nav-link[aria-pressed=\"true\"]",
    snippets: [
      "border-color: rgba(255, 255, 255, 0.78);",
      "background: rgba(255, 255, 255, 0.88);",
      "color: #050505;"
    ]
  }
];

const forbiddenMainSnippets = [
  "<h2>扫地机器人</h2>",
  "robot-detail-copy",
  "robot-detail-gallery",
  "robot-detail-next",
  "robot-detail-scroll",
  "robot-detail-meta",
  'loading="${index < 6 ? "eager" : "lazy"}"',
  '<span aria-hidden="true">+</span>',
  ".robot-browser-plus"
];

const forbiddenStyleSnippets = [
  ".robot-detail-copy",
  ".robot-detail-gallery",
  ".robot-detail-next",
  ".robot-detail-scroll",
  ".robot-detail-meta",
  ".robot-browser-plus",
  ".robot-browser-top-nav .detail-close::before",
  ".robot-browser-nav-link::after"
];

const getRuleBody = (selector) => {
  const start = styleSource.indexOf(`${selector} {`);
  if (start === -1) return "";
  const bodyStart = styleSource.indexOf("{", start) + 1;
  const bodyEnd = styleSource.indexOf("\n}", bodyStart);
  return bodyEnd === -1 ? "" : styleSource.slice(bodyStart, bodyEnd);
};

for (const snippet of requiredMainSnippets) {
  if (!mainSource.includes(snippet)) {
    throw new Error(`Missing main.js snippet: ${snippet}`);
  }
}

for (const snippet of requiredStyleSnippets) {
  if (!styleSource.includes(snippet)) {
    throw new Error(`Missing styles.css snippet: ${snippet}`);
  }
}

for (const { selector, snippets } of requiredRobotNavRules) {
  const ruleBody = getRuleBody(selector);
  if (!ruleBody) {
    throw new Error(`Missing styles.css rule: ${selector}`);
  }
  for (const snippet of snippets) {
    if (!ruleBody.includes(snippet)) {
      throw new Error(`Missing robot nav style in ${selector}: ${snippet}`);
    }
  }
}

for (const snippet of forbiddenMainSnippets) {
  if (mainSource.includes(snippet)) {
    throw new Error(`Forbidden old robot detail markup still present in main.js: ${snippet}`);
  }
}

for (const snippet of forbiddenStyleSnippets) {
  if (styleSource.includes(snippet)) {
    throw new Error(`Forbidden old robot detail style still present in styles.css: ${snippet}`);
  }
}

for (let index = 1; index <= 24; index += 1) {
  const fileName = `robot-${String(index).padStart(2, "0")}.jpg`;
  const assetPath = new URL(`public/works/robot-vacuum-detail/${fileName}`, root);
  await access(assetPath, constants.R_OK);
}

console.log("Robot vacuum detail contract verified.");
