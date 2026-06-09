import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const cardPath = path.join(root, "public", "works", "projector-project-card.jpg");
const detailDir = path.join(root, "public", "works", "projector-detail");

const main = fs.readFileSync(mainPath, "utf8");
const projectArchive = main.match(/function renderProjectArchive\(\) \{[\s\S]*?function pickEntranceWorks/)?.[0] || "";
const projectorImages = main.match(/const PROJECTOR_IMAGES =[\s\S]*?\n\}\);/)?.[0] || "";
const projectorProject = main.match(/"projector": \{[\s\S]*?images: PROJECTOR_IMAGES[\s\S]*?\n  \},/)?.[0] || "";

const detailFrames = fs.existsSync(detailDir)
  ? fs.readdirSync(detailDir).filter((fileName) => /^projector-\d{2}\.jpg$/i.test(fileName))
  : [];

const checks = [
  ["Work Projects second card opens projector detail", /1:\s*\{[\s\S]*?specialDetail:\s*"projector"/.test(projectArchive)],
  ["Work Projects second card uses uploaded projector thumbnail", /imageSrc:\s*"\/works\/projector-project-card\.jpg"/.test(projectArchive)],
  ["Work Projects second card title is updated", /cardNames:\s*\[\s*"取暖器场景",\s*"投影仪场景"/.test(projectArchive)],
  ["Work Projects second card caption matches projector visual", /captionLines:\s*\[\s*"熔岩暖光 \/ 暖风科技",\s*"客厅巨幕 \/ 沉浸娱乐"/.test(projectArchive)],
  ["Projector image collection is defined", /const PROJECTOR_IMAGES =/.test(main)],
  ["Projector image collection contains 5 frames", /length:\s*5/.test(projectorImages)],
  ["Projector special detail project exists", /"projector": \{/.test(main)],
  ["Projector detail uses the image collection", /images:\s*PROJECTOR_IMAGES/.test(projectorProject)],
  ["Projector detail uses Creative Visual image browser layout", /stageFit:\s*"contain"/.test(projectorProject)],
  ["Projector thumbnail asset exists", fs.existsSync(cardPath)],
  ["Projector detail folder has 5 images", detailFrames.length === 5],
  ["Projector first detail frame exists", fs.existsSync(path.join(detailDir, "projector-01.jpg"))],
  ["Projector last detail frame exists", fs.existsSync(path.join(detailDir, "projector-05.jpg"))]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("Work Projects projector detail verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("Work Projects projector detail verification passed.");
