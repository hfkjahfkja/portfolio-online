import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const cardPath = path.join(root, "public", "works", "render-misc-project-card.jpg");
const detailDir = path.join(root, "public", "works", "render-misc-detail");
const thumbDir = path.join(detailDir, "thumbs");

const main = fs.readFileSync(mainPath, "utf8");
const projectArchive = main.match(/function renderProjectArchive\(\) \{[\s\S]*?function pickEntranceWorks/)?.[0] || "";
const extensionBlock = main.match(/const RENDER_MISC_IMAGE_EXTENSIONS = \[([\s\S]*?)\];/)?.[1] || "";
const renderMiscProject = main.match(/"render-misc": \{[\s\S]*?images: RENDER_MISC_IMAGES[\s\S]*?\n  \},/)?.[0] || "";

const configuredFrames = extensionBlock.match(/"[^"]+"/g)?.length || 0;
const detailFrames = fs.existsSync(detailDir)
  ? fs.readdirSync(detailDir).filter((fileName) => /^render-misc-\d{2}\.jpg$/i.test(fileName))
  : [];
const thumbFrames = fs.existsSync(thumbDir)
  ? fs.readdirSync(thumbDir).filter((fileName) => /^render-misc-thumb-\d{2}\.jpg$/i.test(fileName))
  : [];

const checks = [
  ["Work Projects fourth card opens render misc detail", /3:\s*\{[\s\S]*?specialDetail:\s*"render-misc"/.test(projectArchive)],
  ["Work Projects fourth card uses uploaded render misc thumbnail", /imageSrc:\s*"\/works\/render-misc-project-card\.jpg"/.test(projectArchive)],
  ["Work Projects fourth card title is updated", /cardNames:\s*\[[\s\S]*"\u6e32\u67d3\u6742\u56fe"/.test(projectArchive)],
  ["Work Projects fourth card caption matches render misc visual", /captionLines:\s*\[[\s\S]*"\u751f\u6d3b\u6e32\u67d3 \/ \u6c1b\u56f4\u6742\u56fe"/.test(projectArchive)],
  ["Render misc image extension list is defined", /const RENDER_MISC_IMAGE_EXTENSIONS =/.test(main)],
  ["Render misc image collection is defined", /const RENDER_MISC_IMAGES =/.test(main)],
  ["Render misc image collection contains 16 frames", configuredFrames === 16],
  ["Render misc images use lightweight thumbnails", /thumbSrc:\s*`\/works\/render-misc-detail\/thumbs\/render-misc-thumb-\$\{frame\}\.jpg`/.test(main)],
  ["Render misc special detail project exists", /"render-misc": \{/.test(main)],
  ["Render misc detail uses the image collection", /images:\s*RENDER_MISC_IMAGES/.test(renderMiscProject)],
  ["Render misc detail preserves the portrait images", /stageFit:\s*"contain"/.test(renderMiscProject)],
  ["Render misc thumbnail asset exists", fs.existsSync(cardPath)],
  ["Render misc detail folder has 16 images", detailFrames.length === 16],
  ["Render misc thumbnail folder has 16 images", thumbFrames.length === 16],
  ["Render misc first detail frame exists", fs.existsSync(path.join(detailDir, "render-misc-01.jpg"))],
  ["Render misc first thumbnail exists", fs.existsSync(path.join(thumbDir, "render-misc-thumb-01.jpg"))],
  ["Render misc last thumbnail exists", fs.existsSync(path.join(thumbDir, "render-misc-thumb-16.jpg"))]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("Work Projects render misc detail verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("Work Projects render misc detail verification passed.");
