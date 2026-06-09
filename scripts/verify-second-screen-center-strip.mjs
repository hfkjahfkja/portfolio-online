import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(resolve(root, "src/main.js"), "utf8");
const assetPath = resolve(root, "public/second-bg-columns/center-strip.jpg");
const uploadedAssetPath = "F:/第二屏背景/center-strip 2.jpg";

function fileHash(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

const start = source.indexOf("function renderArrivalGrid");
const end = source.indexOf("function renderCategoryTags", start);
const renderArrivalGrid = start === -1 || end === -1 ? "" : source.slice(start, end);
const centerColumnMatch = /column:\s*"center"[\s\S]*?src:\s*"([^"]+)"/.exec(renderArrivalGrid);

const checks = [
  {
    name: "second-screen center column uses uploaded center strip image",
    pass: centerColumnMatch?.[1] === "/second-bg-columns/center-strip.jpg"
  },
  {
    name: "second-screen center strip asset exists in public",
    pass: existsSync(assetPath) && statSync(assetPath).size > 300_000
  },
  {
    name: "second-screen center strip public asset matches the latest uploaded file",
    pass:
      existsSync(assetPath) &&
      existsSync(uploadedAssetPath) &&
      fileHash(assetPath) === fileHash(uploadedAssetPath)
  },
  {
    name: "second-screen side columns remain unchanged",
    pass:
      renderArrivalGrid.includes('column: "left"') &&
      renderArrivalGrid.includes('src: "/second-bg-columns/left-strip.png"') &&
      renderArrivalGrid.includes('column: "right"') &&
      renderArrivalGrid.includes('src: "/second-bg-columns/right-strip.png"')
  },
  {
    name: "second-screen center column keeps existing motion values",
    pass:
      renderArrivalGrid.includes('column: "center"') &&
      renderArrivalGrid.includes("y0: 8.5") &&
      renderArrivalGrid.includes("scrollY: -1750") &&
      renderArrivalGrid.includes("imageScrollY: -118") &&
      renderArrivalGrid.includes("scrollStart: 0,") &&
      renderArrivalGrid.includes("scrollEnd: 0.96")
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Second-screen center strip verification failed:");
  failures.forEach((failure) => console.error(`- ${failure.name}`));
  process.exit(1);
}

console.log("Second-screen center strip verification passed.");
