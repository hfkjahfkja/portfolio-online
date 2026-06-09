import { access, readdir, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const sourceFolder = pathToFileURL("F:/作品图/无人机/");
const mainSource = await readFile(new URL("src/main.js", root), "utf8");
const styleSource = await readFile(new URL("src/styles.css", root), "utf8");
const sourceImages = (await readdir(sourceFolder)).filter((fileName) => /\.(jpe?g|png|webp)$/i.test(fileName));

if (sourceImages.length !== 19) {
  throw new Error(`Expected 19 drone source images, found ${sourceImages.length}.`);
}

const requiredMainSnippets = [
  "DRONE_IMAGES",
  "Array.from({ length: 19 }",
  '"drone"',
  'stageFit: "contain"',
  "Drone Visual System",
  'imageSrc: "/works/drone-creative-card.jpg"',
  'specialDetail: "drone"',
  "无人机场景",
  "云台镜头 / 空中影像",
  'data-open-special-detail="${esc(cardSpecialDetail.specialDetail)}',
  "setupRobotVacuumDetailMotion(overlay, project);"
];

const requiredStyleSnippets = [
  ".robot-browser-top-nav",
  ".robot-browser-stage",
  '.robot-browser[data-stage-fit="contain"] .robot-browser-stage-image',
  "object-fit: contain;",
  ".robot-browser-zoom-panel",
  ".robot-browser-about-panel"
];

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

await access(new URL("public/works/drone-creative-card.jpg", root), constants.R_OK);

for (let index = 1; index <= sourceImages.length; index += 1) {
  const fileName = `drone-${String(index).padStart(2, "0")}.jpg`;
  const assetPath = new URL(`public/works/drone-detail/${fileName}`, root);
  await access(assetPath, constants.R_OK);
}

console.log("Drone detail contract verified.");
