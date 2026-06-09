import { access, readdir, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const sourceFolder = pathToFileURL("G:/2026-AI案例/2026-大疆GoPro/场景/");
const mainSource = await readFile(new URL("src/main.js", root), "utf8");
const styleSource = await readFile(new URL("src/styles.css", root), "utf8");
const sourceImages = (await readdir(sourceFolder)).filter((fileName) => /\.(jpe?g|png|webp)$/i.test(fileName));

if (sourceImages.length !== 7) {
  throw new Error(`Expected 7 DJI GoPro source images, found ${sourceImages.length}.`);
}

const requiredMainSnippets = [
  "DJI_GOPRO_IMAGES",
  "Array.from({ length: 7 }",
  '"dji-gopro"',
  'stageFit: "contain"',
  "DJI GoPro Visual System",
  'imageSrc: "/works/dji-gopro-creative-card.jpg"',
  'specialDetail: "dji-gopro"',
  "大疆GoPro场景",
  "峡谷岩层 / 运动影像",
  'data-open-special-detail="${esc(cardSpecialDetail.specialDetail)}"',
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

await access(new URL("public/works/dji-gopro-creative-card.jpg", root), constants.R_OK);

for (let index = 1; index <= sourceImages.length; index += 1) {
  const fileName = `dji-gopro-${String(index).padStart(2, "0")}.jpg`;
  const assetPath = new URL(`public/works/dji-gopro-detail/${fileName}`, root);
  await access(assetPath, constants.R_OK);
}

console.log("DJI GoPro detail contract verified.");
