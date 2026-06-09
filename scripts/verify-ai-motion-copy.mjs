import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const mainPath = path.join(root, "src", "main.js");
const main = fs.readFileSync(mainPath, "utf8");

const expectedDeck = "以香薰氛围短片和扫地机器人清扫场景为入口，将产品卖点、场景情绪与镜头运动压缩成可播放的 AI 动态视觉。";

const checks = [
  ["AI Motion deck matches current video entries", main.includes(`deck: "${expectedDeck}"`)],
  ["AI Motion first card remains fragrance video", /cardNames:\s*\["香薰视频场景",\s*"扫地机器人视频场景"/.test(main)],
  ["AI Motion second card remains robot vacuum video", /specialDetail:\s*"robot-vacuum-motion-video"/.test(main)]
];

const failed = checks.filter(([, passed]) => !passed);

if (failed.length) {
  console.error("AI Motion copy verification failed:");
  for (const [label] of failed) {
    console.error(`- ${label}`);
  }
  process.exit(1);
}

console.log("AI Motion copy verification passed.");
