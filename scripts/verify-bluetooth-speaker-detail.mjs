import { access, readdir, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const sourceFolder = pathToFileURL("G:/2026-AI案例/2026-Tronsmart 蓝牙音箱/场景/");
const mainSource = await readFile(new URL("src/main.js", root), "utf8");
const styleSource = await readFile(new URL("src/styles.css", root), "utf8");
const sourceImages = (await readdir(sourceFolder)).filter((fileName) => /\.(jpe?g|png|webp)$/i.test(fileName));

if (sourceImages.length !== 6) {
  throw new Error(`Expected 6 Bluetooth speaker source images, found ${sourceImages.length}.`);
}

const requiredMainSnippets = [
  "BLUETOOTH_SPEAKER_IMAGES",
  "Array.from({ length: 6 }",
  '"bluetooth-speaker"',
  'stageFit: "contain"',
  "Tronsmart Speaker Visual System",
  'imageSrc: "/works/bluetooth-speaker-creative-card.jpg"',
  'specialDetail: "bluetooth-speaker"',
  "小音响场景",
  "枝干场景 / 便携声场",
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

await access(new URL("public/works/bluetooth-speaker-creative-card.jpg", root), constants.R_OK);

for (let index = 1; index <= sourceImages.length; index += 1) {
  const fileName = `speaker-${String(index).padStart(2, "0")}.jpg`;
  const assetPath = new URL(`public/works/bluetooth-speaker-detail/${fileName}`, root);
  await access(assetPath, constants.R_OK);
}

console.log("Bluetooth speaker detail contract verified.");
