import { access, readdir, readFile } from "node:fs/promises";
import { constants } from "node:fs";

const root = new URL("../", import.meta.url);
const sourceFolder = new URL("file:///F:/%E4%BD%9C%E5%93%81%E5%9B%BE/%E5%85%85%E7%94%B5%E5%AE%9D/");
const mainSource = await readFile(new URL("src/main.js", root), "utf8");
const styleSource = await readFile(new URL("src/styles.css", root), "utf8");
const sourceImages = (await readdir(sourceFolder)).filter((fileName) => /\.(jpe?g|png|webp)$/i.test(fileName));

if (sourceImages.length !== 8) {
  throw new Error(`Expected 8 source power bank images, found ${sourceImages.length}.`);
}

const requiredMainSnippets = [
  "POWER_BANK_IMAGES",
  "Array.from({ length: 8 }",
  '"power-bank"',
  'stageFit: "contain"',
  "Power Bank Visual System",
  'data-stage-fit="${esc(project.stageFit || "cover")}"',
  'imageSrc: "/works/power-bank-creative-card.jpg"',
  'specialDetail: "power-bank"',
  'data-open-special-detail="${esc(cardSpecialDetail.specialDetail)}"',
  "setupRobotVacuumDetailMotion(overlay, project);"
];

const requiredStyleSnippets = [
  ".robot-browser-top-nav",
  ".robot-browser-stage",
  '.robot-browser[data-stage-fit="contain"] .robot-browser-stage-image',
  "object-fit: contain;",
  ".robot-browser-filmstrip",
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

await access(new URL("public/works/power-bank-creative-card.jpg", root), constants.R_OK);

for (let index = 1; index <= sourceImages.length; index += 1) {
  const fileName = `power-bank-${String(index).padStart(2, "0")}.jpg`;
  const assetPath = new URL(`public/works/power-bank-detail/${fileName}`, root);
  await access(assetPath, constants.R_OK);
}

console.log("Power bank detail contract verified.");
