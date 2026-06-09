import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const mainSource = await readFile(new URL("src/main.js", root), "utf8");
const styleSource = await readFile(new URL("src/styles.css", root), "utf8");

const requiredMainSnippets = [
  "ZoomIn",
  "ZoomOut",
  "data-robot-zoom-frame",
  "data-robot-zoom-panel",
  "data-robot-zoom-in",
  "data-robot-zoom-out",
  "data-robot-zoom-label",
  "<span data-robot-zoom-label>缩小</span>",
  "<span data-robot-zoom-label>放大</span>",
  "data-robot-zoom-level",
  "const minZoom = 1;",
  "const maxZoom = 2.6;",
  "const zoomStep = 0.22;",
  "const setZoomScale = (nextScale",
  "const resetZoom = () => setZoomScale(1",
  "stageImage.addEventListener(\"click\", handleStageImageClick)",
  "zoomInButton?.addEventListener(\"click\", handleZoomIn)",
  "zoomOutButton?.addEventListener(\"click\", handleZoomOut)",
  "event.target?.closest(\"[data-robot-zoom-frame]\")",
  "event.preventDefault();",
  "event.stopPropagation();",
  "setZoomScale(zoomScale + (event.deltaY < 0 ? zoomStep : -zoomStep), true);"
];

const requiredStyleSnippets = [
  ".robot-browser-stage-media",
  ".robot-browser.is-zoom-open .robot-browser-zoom-panel",
  ".robot-browser-stage-image",
  "cursor: zoom-in;",
  ".robot-browser.is-zoomed .robot-browser-stage-image",
  "cursor: zoom-out;",
  ".robot-browser-zoom-panel",
  ".robot-browser-zoom-action",
  ".robot-browser-zoom-level",
  "--robot-zoom-scale"
];

for (const snippet of requiredMainSnippets) {
  if (!mainSource.includes(snippet)) {
    throw new Error(`Missing main.js zoom snippet: ${snippet}`);
  }
}

for (const snippet of requiredStyleSnippets) {
  if (!styleSource.includes(snippet)) {
    throw new Error(`Missing styles.css zoom snippet: ${snippet}`);
  }
}

console.log("Special detail zoom contract verified.");
