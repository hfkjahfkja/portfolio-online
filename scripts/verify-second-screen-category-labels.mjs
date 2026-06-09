import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(resolve(root, "src/main.js"), "utf8");

const start = source.indexOf("function renderCategoryTags");
const end = source.indexOf("function renderWorksPreview", start);
const renderCategoryTags = start === -1 || end === -1 ? "" : source.slice(start, end);

const checks = [
  {
    name: "second-screen creative category button displays Chinese",
    pass: renderCategoryTags.includes('"creative-visuals": { label: "创意视觉", type: "creative" }')
  },
  {
    name: "second-screen AI category button displays Chinese",
    pass: renderCategoryTags.includes('"ai-dynamic": { label: "AI动态", type: "motion" }')
  },
  {
    name: "second-screen work category button displays Chinese",
    pass: renderCategoryTags.includes('"work-projects": { label: "工作项目", type: "project" }')
  },
  {
    name: "second-screen category buttons no longer use English labels",
    pass:
      !renderCategoryTags.includes('label: "Creative Visual"') &&
      !renderCategoryTags.includes('label: "AI Motion"') &&
      !renderCategoryTags.includes('label: "Work Projects"')
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Second-screen category label verification failed:");
  failures.forEach((failure) => console.error(`- ${failure.name}`));
  process.exit(1);
}

console.log("Second-screen category labels verification passed.");
