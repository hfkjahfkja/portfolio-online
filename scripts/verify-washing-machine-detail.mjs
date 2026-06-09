import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

const root = new URL("../", import.meta.url);
const mainSource = await readFile(new URL("src/main.js", root), "utf8");
const styleSource = await readFile(new URL("src/styles.css", root), "utf8");

const requiredMainSnippets = [
  "WASHING_MACHINE_IMAGES",
  "Array.from({ length: 58 }",
  "function buildWashingMachineDetail()",
  '"washing-machine"',
  'data-open-special-detail="${esc(cardSpecialDetail.specialDetail)}"',
  'imageSrc: "/works/washing-machine-creative-card.jpg"',
  'specialDetail: "washing-machine"',
  "洗衣机场景",
  "Washing Machine Visual System",
  "setupRobotVacuumDetailMotion(overlay, project);"
];

const requiredStyleSnippets = [
  ".robot-browser-top-nav",
  ".robot-browser-stage",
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

await access(new URL("public/works/washing-machine-creative-card.jpg", root), constants.R_OK);

for (let index = 1; index <= 58; index += 1) {
  const fileName = `washing-${String(index).padStart(2, "0")}.jpg`;
  const assetPath = new URL(`public/works/washing-machine-detail/${fileName}`, root);
  await access(assetPath, constants.R_OK);
}

console.log("Washing machine detail contract verified.");
