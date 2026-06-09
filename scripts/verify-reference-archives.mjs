import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const main = readFileSync(resolve(root, "src/main.js"), "utf8");
const css = readFileSync(resolve(root, "src/styles.css"), "utf8");

const requiredMainSnippets = [
  "renderReferenceArchiveSection",
  "renderKineticTitleSpans",
  "pickReferenceWorks",
  "reference-section-${section.kind}",
  'id: "creative"',
  'id: "ai"',
  'id: "projects"',
  'kind: "creative"',
  'kind: "ai"',
  'kind: "projects"',
  'title: "Creative Visual"',
  'title: "AI Motion Visual"',
  'title: "Work Projects"',
  "data-reference-section",
  "data-archive-target",
  "setupCategoryArchiveLinks",
  '"creative-visuals": "#creative"',
  '"ai-dynamic": "#ai"',
  '"work-projects": "#projects"',
  "referenceCount",
  "referenceCount: 2",
  "referenceCount: 9",
  "referenceHero",
  "reference-hero-card",
  "reference-hero-caption",
  "reference-feature-card",
  'class="reference-title resume-kinetic-title global-kinetic-title"',
  "data-resume-title",
  "renderKineticTitleSpans(section.title)"
];

const requiredCssSnippets = [
  ".reference-section",
  ".reference-inner",
  "width: min(1500px, calc(100vw - 88px))",
  ".reference-head",
  ".reference-head h2",
  'font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  "font-weight: 300",
  "text-shadow:",
  ".reference-grid",
  ".reference-section-creative .reference-grid",
  ".reference-section-ai .reference-grid",
  "gap: clamp(32px, 4.8vw, 70px)",
  ".reference-hero-card",
  ".reference-hero-caption",
  "aspect-ratio: 16 / 9",
  ".reference-section-ai .reference-card",
  ".reference-card",
  ".reference-card:hover img",
  ".reference-card:hover::after",
  ".reference-caption"
];

const forbiddenMainSnippets = [
  'class="archive-grid"',
  'class="float-board"',
  'class="project-dossier"',
  'class="reference-meta"',
  'class="reference-action"',
  "referenceLabelFor",
  "actionLabel:",
  "data-motion-profile",
  "data-reference-title",
  "data-reference-parallax",
  "titleLines",
  "motionProfile",
  "reference-title-accent",
  "referenceTitleMarkup",
  "setupReferenceTitleMotion",
  "setupReferenceParallax"
];

const forbiddenCssSnippets = [
  ".reference-action",
  ".reference-feature-card span",
  ".reference-kinetic-title",
  ".reference-title-accent",
  ".reference-head.is-visible",
  ".reference-media-shell",
  ".reference-card-shell",
  "--reference-media-y",
  "--reference-media-scale",
  "--reference-media-focal-y",
  ".reference-section-ai .reference-project:first-child",
  ".reference-section-ai .reference-project:nth-child(2)"
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

requiredMainSnippets.forEach((snippet) => {
  assert(main.includes(snippet), `Missing main.js snippet: ${snippet}`);
});

requiredCssSnippets.forEach((snippet) => {
  assert(css.includes(snippet), `Missing styles.css snippet: ${snippet}`);
});

forbiddenMainSnippets.forEach((snippet) => {
  assert(!main.includes(snippet), `Unexpected reference archive snippet still present: ${snippet}`);
});

forbiddenCssSnippets.forEach((snippet) => {
  assert(!css.includes(snippet), `Unexpected reference archive CSS still present: ${snippet}`);
});

const sectionCalls = main.match(/renderReferenceArchiveSection\(/g) || [];
assert(sectionCalls.length >= 3, "Expected at least three reference archive sections.");
assert(!/data-category-tag="\$\{category\}"\s+data-open-work=/.test(main), "Category entrance buttons should not open detail overlays.");

console.info("Reference archive contract verified.");
