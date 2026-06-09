import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const cssPath = path.join(root, "src", "styles.css");
const cardPath = path.join(root, "public", "works", "robot-vacuum-motion-video-card.png");
const videoPath = path.join(root, "public", "works", "robot-vacuum-motion-video", "robot-vacuum-motion-video.mp4");

const main = fs.readFileSync(mainPath, "utf8");
const css = fs.readFileSync(cssPath, "utf8");
const videoTagMatch = main.match(/<video[\s\S]*?data-robot-stage-video[\s\S]*?<\/video>/);
const videoTag = videoTagMatch?.[0] || "";

const checks = [
  ["AI Motion second card opens robot vacuum video detail", /1:\s*{[\s\S]*?specialDetail:\s*"robot-vacuum-motion-video"/.test(main)],
  ["AI Motion second card uses uploaded robot vacuum thumbnail", /imageSrc:\s*"\/works\/robot-vacuum-motion-video-card\.png"/.test(main)],
  ["AI Motion second card renders a play badge", /1:\s*{[\s\S]*?specialDetail:\s*"robot-vacuum-motion-video"[\s\S]*?playIcon:\s*true/.test(main)],
  ["Special detail project is video-backed", /"robot-vacuum-motion-video":\s*{[\s\S]*?mediaType:\s*"video"/.test(main)],
  ["Special detail points at uploaded MP4", /videoSrc:\s*"\/works\/robot-vacuum-motion-video\/robot-vacuum-motion-video\.mp4"/.test(main)],
  ["Video detail renders a video stage element", /data-robot-stage-video/.test(main)],
  ["Video detail defaults to sound on", videoTag ? !/\smuted(\s|>|=)/.test(videoTag) : false],
  ["Play badge has CSS", /\.reference-play-badge/.test(css)],
  ["Robot vacuum thumbnail asset exists", fs.existsSync(cardPath)],
  ["Robot vacuum video asset exists", fs.existsSync(videoPath)]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("AI robot vacuum motion video verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("AI robot vacuum motion video verification passed.");
