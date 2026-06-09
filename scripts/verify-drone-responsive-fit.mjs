import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const mainSource = await readFile(new URL("src/main.js", root), "utf8");

const requiredSnippets = [
  "const DRONE_IMAGE_FITS = [",
  '"contain", "contain", "cover", "cover", "contain", "cover", "cover", "cover"',
  'fit: DRONE_IMAGE_FITS[index] || "contain"',
  "const resolveStageFit = (image) => image.fit || project.stageFit || \"cover\";",
  'data-stage-fit="${esc(resolveStageFit(hero))}"',
  "detail.dataset.stageFit = resolveStageFit(image);"
];

for (const snippet of requiredSnippets) {
  if (!mainSource.includes(snippet)) {
    throw new Error(`Missing responsive drone fit snippet: ${snippet}`);
  }
}

console.log("Drone responsive fit contract verified.");
