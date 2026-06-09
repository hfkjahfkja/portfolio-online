import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const cardPath = path.join(root, "public", "works", "past-works-project-card.jpg");
const detailDir = path.join(root, "public", "works", "past-works-detail");
const thumbDir = path.join(detailDir, "thumbs");
const sourceCardPath = "F:/作品图/过往作品/00.jpg";
const removedCoverPath = "F:/作品图/过往作品/封面.jpg";

function hashFile(filePath) {
  return fs.existsSync(filePath) ? crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex") : "";
}

const main = fs.readFileSync(mainPath, "utf8");
const archiveRenderer = main.match(/function renderReferenceArchiveSection\(section\) \{[\s\S]*?function renderCreativeArchive/)?.[0] || "";
const projectArchive = main.match(/function renderProjectArchive\(\) \{[\s\S]*?function pickEntranceWorks/)?.[0] || "";
const pastWorksProject = main.match(/"past-works": \{[\s\S]*?images: PAST_WORKS_IMAGES[\s\S]*?\n  \},/)?.[0] || "";
const sourceCardHash = hashFile(sourceCardPath);
const publicCardHash = hashFile(cardPath);
const removedCoverHash = hashFile(removedCoverPath);

const detailFrames = fs.existsSync(detailDir)
  ? fs.readdirSync(detailDir).filter((fileName) => /^past-works-\d{2}\.jpg$/i.test(fileName))
  : [];
const thumbFrames = fs.existsSync(thumbDir)
  ? fs.readdirSync(thumbDir).filter((fileName) => /^past-works-thumb-\d{2}\.jpg$/i.test(fileName))
  : [];
const detailHashes = detailFrames.map((fileName) => hashFile(path.join(detailDir, fileName)));

const checks = [
  ["Reference feature supports special detail cards", /featureSpecialDetail/.test(archiveRenderer) && /data-open-special-detail="\$\{esc\(featureSpecialDetail\)\}"/.test(archiveRenderer)],
  ["Work Projects feature opens past works detail", /feature:\s*\{[\s\S]*?specialDetail:\s*"past-works"/.test(projectArchive)],
  ["Work Projects feature uses uploaded past works cover", /imageSrc:\s*"\/works\/past-works-project-card\.jpg"/.test(projectArchive)],
  ["Work Projects feature prevents fallback work detail", /openWorkId:\s*null/.test(projectArchive)],
  ["Work Projects feature title is updated", /title:\s*"\u4ee5\u5f80\u4f5c\u54c1"/.test(projectArchive)],
  ["Work Projects feature label is updated", /label:\s*"\u4ee5\u5f80\u4f5c\u54c1"/.test(projectArchive)],
  ["Past works image collection is defined", /const PAST_WORKS_IMAGES = Array\.from\(\{ length: 21 \}/.test(main)],
  ["Past works images use lightweight thumbnails", /thumbSrc:\s*`\/works\/past-works-detail\/thumbs\/past-works-thumb-\$\{frame\}\.jpg`/.test(main)],
  ["Past works images use full-screen cover fit", /alt:\s*`\u8fc7\u5f80\u4f5c\u54c1\u9879\u76ee\u89c6\u89c9 \$\{frame\}`[\s\S]*?fit:\s*"cover"/.test(main)],
  ["Past works special detail project exists", /"past-works": \{/.test(main)],
  ["Past works detail uses the image collection", /images:\s*PAST_WORKS_IMAGES/.test(pastWorksProject)],
  ["Past works detail uses full-screen landscape image browser layout", /stageFit:\s*"cover"/.test(pastWorksProject)],
  ["Past works about copy is not category-specific", !/(婴童床垫|婴儿床垫|母婴|Baby Mattress|infant mattress)/i.test(pastWorksProject)],
  ["Past works about heading is generalized", /heading:\s*"以过往商业视觉项目、卖点图文和页面节奏，呈现电商视觉表达的完整归档。"/.test(pastWorksProject)],
  ["Past works about logic is generalized", /logic:\s*"Product Campaign \/ Page System"/.test(pastWorksProject)],
  ["Past works cover asset exists", fs.existsSync(cardPath)],
  ["Past works cover uses 00.jpg", Boolean(sourceCardHash) && publicCardHash === sourceCardHash],
  ["Past works detail folder has 21 images", detailFrames.length === 21],
  ["Past works thumbnail folder has 21 images", thumbFrames.length === 21],
  ["Past works detail excludes entrance 00.jpg", Boolean(sourceCardHash) && !detailHashes.includes(sourceCardHash)],
  ["Past works detail excludes removed 封面.jpg", Boolean(removedCoverHash) && !detailHashes.includes(removedCoverHash)],
  ["Past works first detail frame exists", fs.existsSync(path.join(detailDir, "past-works-01.jpg"))],
  ["Past works first thumbnail exists", fs.existsSync(path.join(thumbDir, "past-works-thumb-01.jpg"))],
  ["Past works last detail frame exists", fs.existsSync(path.join(detailDir, "past-works-21.jpg"))],
  ["Past works last thumbnail exists", fs.existsSync(path.join(thumbDir, "past-works-thumb-21.jpg"))]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("Work Projects past works detail verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("Work Projects past works detail verification passed.");
