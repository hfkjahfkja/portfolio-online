import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const cardPath = path.join(root, "public", "works", "heater-project-card.jpg");
const detailDir = path.join(root, "public", "works", "heater-detail");

const main = fs.readFileSync(mainPath, "utf8");
const projectArchive = main.match(/function renderProjectArchive\(\) \{[\s\S]*?function pickEntranceWorks/)?.[0] || "";
const heaterImages = main.match(/const HEATER_IMAGES =[\s\S]*?\n\}\);/)?.[0] || "";
const heaterProject = main.match(/"heater": \{[\s\S]*?images: HEATER_IMAGES[\s\S]*?\n  \},/)?.[0] || "";

const detailFrames = fs.existsSync(detailDir)
  ? fs.readdirSync(detailDir).filter((fileName) => /^heater-\d{2}\.jpg$/i.test(fileName))
  : [];

const checks = [
  ["Work Projects first card opens heater detail", /specialCards:\s*\{\s*0:\s*\{[\s\S]*?specialDetail:\s*"heater"/.test(projectArchive)],
  ["Work Projects first card uses uploaded heater thumbnail", /imageSrc:\s*"\/works\/heater-project-card\.jpg"/.test(projectArchive)],
  ["Work Projects first card title is updated", /cardNames:\s*\[\s*"取暖器场景"/.test(projectArchive)],
  ["Work Projects first card caption matches heater visual", /captionLines:\s*\[\s*"熔岩暖光 \/ 暖风科技"/.test(projectArchive)],
  ["Heater image collection is defined", /const HEATER_IMAGES =/.test(main)],
  ["Heater image collection contains 17 frames", /length:\s*17/.test(heaterImages)],
  ["Heater special detail project exists", /"heater": \{/.test(main)],
  ["Heater detail uses the image collection", /images:\s*HEATER_IMAGES/.test(heaterProject)],
  ["Heater detail uses Creative Visual image browser layout", /stageFit:\s*"contain"/.test(heaterProject)],
  ["Heater thumbnail asset exists", fs.existsSync(cardPath)],
  ["Heater detail folder has 17 images", detailFrames.length === 17],
  ["Heater first detail frame exists", fs.existsSync(path.join(detailDir, "heater-01.jpg"))],
  ["Heater last detail frame exists", fs.existsSync(path.join(detailDir, "heater-17.jpg"))]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("Work Projects heater detail verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("Work Projects heater detail verification passed.");
