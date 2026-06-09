import { readFileSync } from "node:fs";

const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

const galleryIdsMatch = main.match(/const galleryWorkIds = \[([\s\S]*?)\];/);
const galleryIds = galleryIdsMatch
  ? [...galleryIdsMatch[1].matchAll(/"([^"]+)"/g)].map((match) => match[1])
  : [];
const roboticCleanerIds = galleryIds.filter((id) => /^w01(?:3[2-9]|4\d|5\d|6\d|7\d)$/.test(id));
const singleProductMotionIds = galleryIds.filter((id) => /^w00(?:3[2-9]|4\d|5[0-7])$/.test(id));

const checks = [
  {
    name: "resume gallery renders a 3D cylinder work wall",
    pass:
      main.includes("wallColumnCount = 20") &&
      main.includes("wallRows = [0, 1, 2]") &&
      main.includes("resume-cylinder-wall-scene")
  },
  {
    name: "resume gallery exposes cylinder hooks for motion",
    pass:
      main.includes("data-resume-cylinder-column") &&
      main.includes("data-cylinder-index") &&
      main.includes("data-cylinder-row")
  },
  {
    name: "resume gallery removes visible helper copy",
    pass: !main.includes("SLOW DRIFT") && !main.includes("resume-works-helper")
  },
  {
    name: "resume gallery styles a dark masked perspective wall",
    pass:
      styles.includes(".resume-cylinder-wall-scene") &&
      styles.includes(".resume-cylinder-stage") &&
      styles.includes(".resume-cylinder-wall-scene::before") &&
      styles.includes("perspective:")
  },
  {
    name: "resume gallery unifies thumbnails with edge-dark treatment",
    pass: styles.includes("saturate(0.") && styles.includes("brightness(0.")
  },
  {
    name: "resume gallery uses an expanded mixed asset pool",
    pass: galleryIds.length >= 60 && new Set(galleryIds).size === galleryIds.length
  },
  {
    name: "resume gallery keeps robotic cleaner imagery sparse instead of removing it",
    pass: roboticCleanerIds.length >= 3 && roboticCleanerIds.length <= 6
  },
  {
    name: "resume gallery avoids overusing one drone-style product group",
    pass: singleProductMotionIds.length >= 4 && singleProductMotionIds.length <= 8
  },
  {
    name: "resume gallery scales slightly larger without changing the cylinder structure",
    pass:
      styles.includes("--cylinder-card-w: clamp(246px, 16.7vw, 324px);") &&
      styles.includes("--cylinder-card-h: clamp(156px, 10.8vw, 210px);")
  },
  {
    name: "resume gallery tones image color down for a unified wall",
    pass:
      styles.includes("filter: saturate(0.44) contrast(1.02) brightness(0.78);") &&
      styles.includes("filter: saturate(0.56) contrast(1.04) brightness(0.9);")
  },
  {
    name: "resume gallery opens spacing after the larger wall scale",
    pass:
      styles.includes("--cylinder-gap: clamp(24px, 2.1vw, 40px);") &&
      main.includes("radius = clamp(width * 0.56, 780, 1160);")
  },
  {
    name: "resume gallery uses smoothed delta-time animation for drift",
    pass:
      main.includes("let smoothedFrameDelta = 1;") &&
      main.includes("const rawFrameDelta = clamp((now - previousFrameTime) / 16.6667, 0.45, 1.65);") &&
      main.includes("smoothedFrameDelta += (rawFrameDelta - smoothedFrameDelta) * 0.16;") &&
      main.includes("rotation = wrapAngle(rotation + (0.00115 + rotationVelocity) * frameDelta);")
  },
  {
    name: "resume gallery keeps original styling while reducing runtime churn",
    pass:
      styles.includes("transition: none;") &&
      styles.includes("transition: transform 720ms cubic-bezier(0.22, 1, 0.36, 1);") &&
      styles.includes("mask-image: linear-gradient(90deg, transparent 0%, #000 17%, #000 83%, transparent 100%);") &&
      styles.includes("box-shadow:\n    inset 0 0 0 1px rgba(255, 255, 255, 0.035),") &&
      styles.includes("mix-blend-mode: overlay;") &&
      main.includes("const columnRenderState = columns.map(() => ({") &&
      main.includes("if (state.zone !== zone) {") &&
      main.includes("const warmupImages = () => {")
  },
  {
    name: "resume career information remains visible",
    pass: !styles.includes(".resume-act-career .resume-act-frame {\n  display: none;")
  },
  {
    name: "portfolio microcopy remains Chinese",
    pass: !main.includes("AI Visual Engineer")
  }
];

const failed = checks.filter((check) => !check.pass);

if (failed.length) {
  console.error("Resume gallery checks failed:");
  for (const check of failed) console.error(`- ${check.name}`);
  process.exit(1);
}

console.log(`Resume gallery checks passed (${checks.length}/${checks.length}).`);
