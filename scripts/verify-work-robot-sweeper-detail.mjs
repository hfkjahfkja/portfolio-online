import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const cardPath = path.join(root, "public", "works", "robot-sweeper-project-card.jpg");
const detailDir = path.join(root, "public", "works", "robot-sweeper-detail");
const thumbDir = path.join(detailDir, "thumbs");

const main = fs.readFileSync(mainPath, "utf8");
const projectArchive = main.match(/function renderProjectArchive\(\) \{[\s\S]*?function pickEntranceWorks/)?.[0] || "";
const extensionBlock = main.match(/const ROBOT_SWEEPER_IMAGE_EXTENSIONS = \[([\s\S]*?)\];/)?.[1] || "";
const sweeperProject = main.match(/"robot-sweeper": \{[\s\S]*?images: ROBOT_SWEEPER_IMAGES[\s\S]*?\n  \},/)?.[0] || "";
const lightMotionBranch = main.match(/if \(useLightMotion\) \{[\s\S]*?return;\n    \}/)?.[0] || "";

const configuredFrames = extensionBlock.match(/"[^"]+"/g)?.length || 0;
const detailFrames = fs.existsSync(detailDir)
  ? fs.readdirSync(detailDir).filter((fileName) => /^robot-sweeper-\d{2}\.(jpe?g|png)$/i.test(fileName))
  : [];
const thumbFrames = fs.existsSync(thumbDir)
  ? fs.readdirSync(thumbDir).filter((fileName) => /^robot-sweeper-thumb-\d{2}\.jpg$/i.test(fileName))
  : [];

const checks = [
  ["Work Projects third card opens robot sweeper detail", /2:\s*\{[\s\S]*?specialDetail:\s*"robot-sweeper"/.test(projectArchive)],
  ["Work Projects third card uses uploaded robot sweeper thumbnail", /imageSrc:\s*"\/works\/robot-sweeper-project-card\.jpg"/.test(projectArchive)],
  ["Work Projects third card title is updated", /cardNames:\s*\[\s*"取暖器场景",\s*"投影仪场景",\s*"扫地机场景"/.test(projectArchive)],
  ["Work Projects third card caption matches robot sweeper visual", /captionLines:\s*\[\s*"熔岩暖光 \/ 暖风科技",\s*"客厅巨幕 \/ 沉浸娱乐",\s*"床沿清扫 \/ 灰尘颗粒"/.test(projectArchive)],
  ["Robot sweeper image extension list is defined", /const ROBOT_SWEEPER_IMAGE_EXTENSIONS =/.test(main)],
  ["Robot sweeper image collection is defined", /const ROBOT_SWEEPER_IMAGES =/.test(main)],
  ["Robot sweeper image collection contains 21 frames", configuredFrames === 21],
  ["Robot sweeper images use lightweight thumbnails", /thumbSrc:\s*`\/works\/robot-sweeper-detail\/thumbs\/robot-sweeper-thumb-\$\{frame\}\.jpg`/.test(main)],
  ["Robot sweeper special detail project exists", /"robot-sweeper": \{/.test(main)],
  ["Robot sweeper detail uses the image collection", /images:\s*ROBOT_SWEEPER_IMAGES/.test(sweeperProject)],
  ["Robot sweeper detail uses full-screen landscape image browser layout", /stageFit:\s*"cover"/.test(sweeperProject)],
  ["Robot sweeper detail limits heavy full-image preload radius", /preloadRadius:\s*1/.test(sweeperProject)],
  ["Robot sweeper detail uses lightweight transition mode", /motionMode:\s*"light"/.test(sweeperProject)],
  ["Special detail preload respects project-specific radius", /preloadSpecialProjectImages\(project,\s*index,\s*project\.preloadRadius\s*\?\?\s*2\)/.test(main)],
  ["Robot detail motion has a lightweight branch", /project\.motionMode\s*===\s*"light"/.test(main)],
  ["Lightweight robot sweeper transition fills the preview cluster", /fillCluster\(targetIndex\)/.test(lightMotionBranch)],
  ["Lightweight robot sweeper transition reveals the preview cluster", /cluster\.setAttribute\("aria-hidden",\s*"false"\)/.test(lightMotionBranch) && /\.set\(cluster,\s*\{\s*autoAlpha:\s*1\s*\}\)/.test(lightMotionBranch)],
  ["Lightweight robot sweeper transition animates preview thumbnails", /\.fromTo\(\s*clusterCards/.test(lightMotionBranch)],
  ["Lightweight robot sweeper transition hides the preview cluster", /cluster\.setAttribute\("aria-hidden",\s*"true"\)/.test(lightMotionBranch) && /gsap\.set\(cluster,\s*\{\s*autoAlpha:\s*0\s*\}\)/.test(lightMotionBranch)],
  ["Robot sweeper thumbnail asset exists", fs.existsSync(cardPath)],
  ["Robot sweeper detail folder has 21 images", detailFrames.length === 21],
  ["Robot sweeper thumbnail folder has 21 images", thumbFrames.length === 21],
  ["Robot sweeper first detail frame exists", fs.existsSync(path.join(detailDir, "robot-sweeper-01.jpg"))],
  ["Robot sweeper first thumbnail exists", fs.existsSync(path.join(thumbDir, "robot-sweeper-thumb-01.jpg"))],
  ["Robot sweeper last thumbnail exists", fs.existsSync(path.join(thumbDir, "robot-sweeper-thumb-21.jpg"))],
  ["Robot sweeper PNG detail frame is preserved", fs.existsSync(path.join(detailDir, "robot-sweeper-04.png"))],
  ["Robot sweeper last detail frame exists", fs.existsSync(path.join(detailDir, "robot-sweeper-21.jpg"))]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("Work Projects robot sweeper detail verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("Work Projects robot sweeper detail verification passed.");
