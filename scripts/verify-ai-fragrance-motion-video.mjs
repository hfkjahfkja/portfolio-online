import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const cssPath = path.join(root, "src", "styles.css");
const cardPath = path.join(root, "public", "works", "fragrance-motion-video-card.jpeg");
const videoPath = path.join(root, "public", "works", "fragrance-motion-video", "fragrance-motion-video.mp4");

const main = fs.readFileSync(mainPath, "utf8");
const css = fs.readFileSync(cssPath, "utf8");
const videoTagMatch = main.match(/<video[\s\S]*?data-robot-stage-video[\s\S]*?<\/video>/);
const videoTag = videoTagMatch?.[0] || "";

const checks = [
  ["AI Motion first card opens fragrance video detail", /specialDetail:\s*"fragrance-motion-video"/.test(main)],
  ["AI Motion first card uses uploaded fragrance thumbnail", /imageSrc:\s*"\/works\/fragrance-motion-video-card\.jpeg"/.test(main)],
  ["AI Motion first card renders a play badge", /playIcon:\s*true/.test(main)],
  ["Special detail project is video-backed", /mediaType:\s*"video"/.test(main)],
  ["Special detail points at uploaded MP4", /videoSrc:\s*"\/works\/fragrance-motion-video\/fragrance-motion-video\.mp4"/.test(main)],
  ["Video detail renders a video stage element", /data-robot-stage-video/.test(main)],
  ["Video active state preserves MP4 source", /stageImage\.tagName\s*===\s*"VIDEO"[\s\S]*image\.videoSrc/.test(main)],
  ["Video detail defaults to sound on", videoTag ? !/\smuted(\s|>|=)/.test(videoTag) : false],
  ["Play badge has CSS", /\.reference-play-badge/.test(css)],
  ["Fragrance thumbnail asset exists", fs.existsSync(cardPath)],
  ["Fragrance video asset exists", fs.existsSync(videoPath)]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("AI fragrance motion video verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("AI fragrance motion video verification passed.");
