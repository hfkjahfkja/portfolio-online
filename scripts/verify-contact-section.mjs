import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(resolve(root, "src/main.js"), "utf8");
const styles = readFileSync(resolve(root, "src/styles.css"), "utf8");
const contactBgAsset = resolve(root, "public/contact/washing-machine-bg.jpg");

function extractFunction(content, name) {
  const start = content.indexOf(`function ${name}(`);
  if (start === -1) return "";
  const next = content.slice(start + 1).search(/\nfunction\s+[A-Za-z0-9_$]+\s*\(/);
  return next === -1 ? content.slice(start) : content.slice(start, start + 1 + next);
}

function extractRegion(content, startMarker, endMarker) {
  const start = content.indexOf(startMarker);
  if (start === -1) return "";
  const end = content.indexOf(endMarker, start + startMarker.length);
  return end === -1 ? content.slice(start) : content.slice(start, end);
}

const renderPage = extractFunction(source, "renderPage");
const boot = extractFunction(source, "boot");
const setupContactBackgroundParallax = extractFunction(source, "setupContactBackgroundParallax");
const contactStyles = extractRegion(styles, ".contact-section", ".detail-overlay");

const checks = [
  {
    name: "contact data uses the requested contact details",
    pass:
      source.includes('const contactEmail = "1563633329@qq.com";') &&
      source.includes('const contactPhone = "15167030745";') &&
      source.includes('const contactWechat = "chu-lu-AI";') &&
      source.includes('const contactRedBook = "初路 CHU LU";') &&
      source.includes('const contactRedBookUrl = "https://www.xiaohongshu.com/user/profile/5bdf1566e78e3500015f2900";')
  },
  {
    name: "contact section renders every requested contact item",
    pass:
      renderPage.includes("Talents & Stage") &&
      renderPage.includes("Integrated with Might") &&
      renderPage.includes("微信：${contactWechat}") &&
      renderPage.includes("电话：${contactPhone}") &&
      renderPage.includes("邮箱：${contactEmail}") &&
      renderPage.includes("小红书：${contactRedBook}")
  },
  {
    name: "contact section removes the red-box copy and footer chrome",
    pass:
      renderPage.includes('class="contact-stage"') &&
      renderPage.includes('class="contact-title resume-kinetic-title global-kinetic-title global-kinetic-title-center"') &&
      renderPage.includes("data-resume-title") &&
      !renderPage.includes('class="contact-rule"') &&
      !renderPage.includes('class="contact-name"') &&
      !renderPage.includes('class="contact-actions"') &&
      !renderPage.includes('class="contact-action"') &&
      !renderPage.includes('class="contact-footer"') &&
      !renderPage.includes('class="contact-brand"') &&
      !renderPage.includes("AI VISUAL DESIGN")
  },
  {
    name: "contact links are actionable for email, phone, and xiaohongshu",
    pass:
      renderPage.includes('href="mailto:${contactEmail}"') &&
      renderPage.includes('href="tel:${contactPhone}"') &&
      renderPage.includes('href="${contactRedBookUrl}"')
  },
  {
    name: "contact background stays black",
    pass:
      contactStyles.includes("background: #050505;") &&
      !contactStyles.includes("rgba(77, 247, 255, 0.06)")
  },
  {
    name: "contact title inherits the adjusted hero typography style",
    pass:
      contactStyles.includes(".contact-title") &&
      contactStyles.includes('font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;') &&
      contactStyles.includes("font-weight: 300;") &&
      contactStyles.includes("letter-spacing: 0;") &&
      contactStyles.includes("text-transform: none;")
  },
  {
    name: "contact info sits over the requested washing-machine parallax background",
    pass:
      renderPage.includes('class="contact-background-window"') &&
      renderPage.includes("data-contact-parallax") &&
      renderPage.includes('src="/contact/washing-machine-bg.jpg"') &&
      renderPage.includes("data-contact-parallax-image") &&
      renderPage.includes('class="contact-info-row"') &&
      (renderPage.match(/class="contact-pill"/g) || []).length === 4 &&
      contactStyles.includes(".contact-background-window") &&
      contactStyles.includes(".contact-background-image") &&
      contactStyles.includes(".contact-info-row") &&
      contactStyles.includes("left: 50%;") &&
      contactStyles.includes("width: min(1120px, calc(100% - clamp(72px, 12vw, 220px)));") &&
      contactStyles.includes("transform: translate(-50%, -50%);") &&
      contactStyles.includes(".contact-pill") &&
      contactStyles.includes("min-width: clamp(178px, 12.4vw, 238px);") &&
      contactStyles.includes("border-radius: 999px;") &&
      contactStyles.includes("font-weight: 600;") &&
      contactStyles.includes("text-shadow: 0 1px 10px rgba(0, 0, 0, 0.72);")
  },
  {
    name: "contact pills invert to white background and black text on hover",
    pass:
      contactStyles.includes(".contact-pill:hover") &&
      contactStyles.includes("background: #f8f4e9;") &&
      contactStyles.includes("color: #050505;") &&
      contactStyles.includes("border-color: #f8f4e9;")
  },
  {
    name: "contact background uses the same rAF scroll parallax contract as resume",
    pass:
      Boolean(setupContactBackgroundParallax) &&
      /setupContactBackgroundParallax\s*\(\s*\)\s*;/.test(boot) &&
      setupContactBackgroundParallax.includes("[data-contact-parallax]") &&
      setupContactBackgroundParallax.includes("[data-contact-parallax-image]") &&
      setupContactBackgroundParallax.includes("requestAnimationFrame") &&
      setupContactBackgroundParallax.includes('window.addEventListener("scroll", queueRender') &&
      setupContactBackgroundParallax.includes('window.matchMedia("(prefers-reduced-motion: reduce)")') &&
      setupContactBackgroundParallax.includes("viewportHeight * 0.88") &&
      setupContactBackgroundParallax.includes("viewportHeight * 0.76 + rect.height") &&
      setupContactBackgroundParallax.includes("--contact-parallax-focal-y") &&
      setupContactBackgroundParallax.includes("--contact-parallax-scale")
  },
  {
    name: "contact washing-machine background asset exists",
    pass: existsSync(contactBgAsset) && statSync(contactBgAsset).size > 900_000
  },
  {
    name: "contact pills stay readable on narrow screens",
    pass:
      styles.includes("@media (max-width: 759px)") &&
      styles.includes(".contact-background-window {\n    height: clamp(260px, 58vw, 340px);") &&
      styles.includes(".contact-pill {\n    min-height: 44px;")
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Contact Section verification failed:");
  failures.forEach((failure) => console.error(`- ${failure.name}`));
  process.exit(1);
}

console.log("Contact Section contract passed.");
