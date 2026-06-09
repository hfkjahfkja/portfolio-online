import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { get } from "node:http";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const browserPaths = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"
];
const browserPath = browserPaths.find((path) => existsSync(path));
const target = process.argv[2] || "http://127.0.0.1:5173/";
const port = 9351 + Math.floor(Math.random() * 200);
const profileDir = resolve(tmpdir(), `portfolio-mobile-responsive-${Date.now()}`);

if (!browserPath) throw new Error("No supported Chrome or Edge executable found.");

const viewports = [
  { name: "mobile-390", width: 390, height: 844, mobile: true },
  { name: "mobile-430", width: 430, height: 932, mobile: true },
  { name: "tablet-760", width: 760, height: 844, mobile: true },
  { name: "desktop-1280", width: 1280, height: 720, mobile: false }
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

function fetchJson(url, timeoutMs = 2500) {
  return new Promise((resolveFetch, rejectFetch) => {
    const request = get(url, { timeout: timeoutMs }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        try {
          resolveFetch(JSON.parse(body));
        } catch (error) {
          rejectFetch(error);
        }
      });
    });
    request.on("timeout", () => request.destroy(new Error(`HTTP timeout: ${url}`)));
    request.on("error", rejectFetch);
  });
}

async function waitForDebugger() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      return await fetchJson(`http://127.0.0.1:${port}/json/version`);
    } catch {
      await delay(100);
    }
  }
  throw new Error("Timed out waiting for browser debugger.");
}

async function waitForPageDebugger() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const targets = await fetchJson(`http://127.0.0.1:${port}/json/list`);
      const page = targets.find((targetInfo) => targetInfo.type === "page" && targetInfo.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // Keep polling until Chrome exposes the initial page target.
    }
    await delay(100);
  }
  throw new Error("Timed out waiting for page debugger.");
}

function createClient(wsUrl) {
  const socket = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolveMessage, rejectMessage, timer } = pending.get(message.id);
      clearTimeout(timer);
      pending.delete(message.id);
      if (message.error) rejectMessage(new Error(message.error.message));
      else resolveMessage(message.result || {});
    }
  });

  const ready = new Promise((resolveReady, rejectReady) => {
    socket.addEventListener("open", resolveReady, { once: true });
    socket.addEventListener("error", rejectReady, { once: true });
  });

  return {
    ready,
    close: () => socket.close(),
    send(method, params = {}, timeoutMs = 6000) {
      const id = nextId;
      nextId += 1;
      socket.send(JSON.stringify({ id, method, params }));
      return new Promise((resolveMessage, rejectMessage) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          rejectMessage(new Error(`CDP ${method} timed out after ${timeoutMs}ms.`));
        }, timeoutMs);
        pending.set(id, { resolveMessage, rejectMessage, timer });
      });
    }
  };
}

async function evaluate(client, expression, timeoutMs = 8000) {
  const response = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression
  }, timeoutMs);
  if (response.exceptionDetails) {
    throw new Error(
      response.exceptionDetails.exception?.description ||
        response.exceptionDetails.exception?.value ||
        JSON.stringify(response.exceptionDetails)
    );
  }
  return response.result.value;
}

async function navigate(client) {
  await client.send("Page.navigate", { url: target });
  await delay(1300);
}

const snapshotExpression = `(() => {
  const rectOf = (el) => {
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      top: Math.round(rect.top),
      left: Math.round(rect.left),
      right: Math.round(rect.right),
      bottom: Math.round(rect.bottom),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  };
  return {
    viewport: { width: innerWidth, height: innerHeight, docWidth: document.documentElement.clientWidth },
    scrollWidth: document.documentElement.scrollWidth,
    heroCore: rectOf(document.querySelector(".hero-core")),
    heroTitle: rectOf(document.querySelector(".hero-title")),
    heroSubtitle: rectOf(document.querySelector(".hero-subtitle")),
    heroGlitch: rectOf(document.querySelector("#glitchLine")),
    nav: [...document.querySelectorAll(".hero-menu a")].map((link) => ({
      text: link.textContent.trim().replace(/\\s+/g, " "),
      href: link.getAttribute("href"),
      display: getComputedStyle(link).display,
      visibility: getComputedStyle(link).visibility,
      rect: rectOf(link)
    })),
    heroNav: rectOf(document.querySelector(".hero-nav")),
    workLink: rectOf(document.querySelector('.hero-menu a[href="#creative"]')),
    categoryTags: [...document.querySelectorAll("[data-category-tag]")].map((tag) => ({
      category: tag.getAttribute("data-category-tag"),
      target: tag.getAttribute("data-archive-target"),
      className: tag.className,
      display: getComputedStyle(tag).display,
      rect: rectOf(tag)
    })),
    creativeTop: Math.round(document.querySelector("#creative")?.getBoundingClientRect().top || 0),
    resumeColumns: document.querySelectorAll("[data-resume-cylinder-column]").length,
    horizontalOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  };
})()`;

function assertNoOverflow(snapshot, label) {
  assert(snapshot.horizontalOverflow <= 1, `${label}: horizontal overflow ${snapshot.horizontalOverflow}px`);
}

function assertDesktopNav(snapshot) {
  const expected = [
    ["HOME", "#home"],
    ["CV", "#resume"],
    ["WORK", "#creative"],
    ["LET'S TALK", "#contact"]
  ];
  expected.forEach(([text, href]) => {
    const link = snapshot.nav.find((item) => item.text === text && item.href === href);
    assert(link, `desktop nav missing ${text} -> ${href}`);
    assert(link.display !== "none" && link.rect.width > 0, `desktop nav link hidden: ${text}`);
  });
}

function assertMobileNav(snapshot, label) {
  const expected = [
    ["HOME", "#home"],
    ["CV", "#resume"],
    ["WORK", "#creative"],
    ["TALK", "#contact"]
  ];
  expected.forEach(([text, href]) => {
    const link = snapshot.nav.find((item) => item.href === href && item.text.includes(text));
    assert(link, `${label}: mobile nav missing ${text} -> ${href}`);
    assert(link.display !== "none" && link.visibility !== "hidden", `${label}: mobile nav hidden ${text}`);
    assertTouchTarget(link.rect, `${label}: mobile nav ${text}`, { minHeight: 38, minWidth: 40 });
  });
}

function assertTouchTarget(rect, label, options = {}) {
  const minHeight = options.minHeight || 40;
  const minWidth = options.minWidth || 40;
  assert(rect, `${label}: missing target rect`);
  assert(rect.width >= minWidth, `${label}: touch target width ${rect.width}px is below ${minWidth}px`);
  assert(rect.height >= minHeight, `${label}: touch target height ${rect.height}px is below ${minHeight}px`);
}

function assertCenteredRect(rect, viewport, label, tolerance = 12) {
  assert(rect, `${label}: missing rect`);
  const center = rect.left + rect.width / 2;
  const viewportCenter = viewport.width / 2;
  assert(Math.abs(center - viewportCenter) <= tolerance, `${label}: not centered (${Math.round(center)} vs ${Math.round(viewportCenter)})`);
  assert(rect.left >= -1, `${label}: overflowed left edge (${rect.left}px)`);
  assert(rect.right <= viewport.width + 1, `${label}: overflowed right edge (${rect.right}px vs ${viewport.width}px)`);
}

function assertMobileHeroCopy(snapshot, label) {
  assertCenteredRect(snapshot.heroCore, snapshot.viewport, `${label}: hero core`, 8);
  assertCenteredRect(snapshot.heroTitle, snapshot.viewport, `${label}: hero title`, 10);
  assertCenteredRect(snapshot.heroSubtitle, snapshot.viewport, `${label}: hero subtitle`, 10);
  assertCenteredRect(snapshot.heroGlitch, snapshot.viewport, `${label}: hero glitch pill`, 10);
}

async function verifyWorkJump(client, label) {
  await navigate(client);
  await evaluate(client, `document.querySelector('.hero-menu a[href="#creative"]')?.click()`);
  await delay(900);
  const result = await evaluate(client, `(() => ({
    hash: location.hash,
    creativeTop: Math.round(document.querySelector("#creative")?.getBoundingClientRect().top || 99999)
  }))()`);
  assert(result.hash === "#creative", `${label}: WORK link should set #creative hash`);
  assert(Math.abs(result.creativeTop) <= 140, `${label}: WORK link did not align creative section (${result.creativeTop})`);
}

async function verifyCategoryTouch(client, label) {
  await navigate(client);
  await evaluate(client, `document.querySelector("#works")?.scrollIntoView({ block: "start" })`);
  await delay(500);
  const result = await evaluate(client, `(() => {
    const tag = document.querySelector('[data-category-tag="creative-visuals"]');
    tag?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch", clientX: 120, clientY: 120 }));
    tag?.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch", clientX: 120, clientY: 120 }));
    tag?.click();
    return {
      activeCategory: document.querySelector("[data-works-preview]")?.dataset.activeCategory || "",
      className: tag?.className || "",
      ariaPressed: tag?.getAttribute("aria-pressed") || ""
    };
  })()`);
  assert(result.activeCategory === "creative-visuals", `${label}: category touch should set active category`);
  assert(result.className.includes("is-touch-active") || result.className.includes("is-hovered"), `${label}: category touch should show active feedback`);
}

async function verifySecondScreenBackdrop(client, label) {
  await navigate(client);
  await evaluate(client, `document.querySelector("#works")?.scrollIntoView({ block: "start" })`);
  await delay(900);
  const result = await evaluate(client, `(() => {
    const visibleHeight = (rect) => Math.max(0, Math.min(innerHeight, rect.top + rect.height) - Math.max(0, rect.top));
    const visibleWidth = (rect) => Math.max(0, Math.min(innerWidth, rect.left + rect.width) - Math.max(0, rect.left));
    const cards = [...document.querySelectorAll(".second-bg-card")].map((card) => {
      const rect = card.getBoundingClientRect();
      const styles = getComputedStyle(card);
      const blur = Number.parseFloat((styles.filter.match(/blur\\(([\\d.]+)px\\)/) || [])[1] || "0");
      const brightness = Number.parseFloat((styles.filter.match(/brightness\\(([\\d.]+)\\)/) || [])[1] || "1");
      return {
        className: card.className,
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        blur,
        brightness,
        opacity: Number.parseFloat(styles.opacity || "1"),
        visibleHeight: Math.round(visibleHeight(rect)),
        visibleWidth: Math.round(visibleWidth(rect))
      };
    });
    return {
      cards,
      visibleCount: cards.filter((card) => card.visibleHeight >= 80 && card.visibleWidth >= 24).length
    };
  })()`);
  assert(result.cards.length >= 3, `${label}: second screen should render three background columns`);
  assert(result.visibleCount >= 3, `${label}: all three second-screen columns should be visible on mobile (${JSON.stringify(result.cards)})`);
  result.cards.forEach((card) => {
    assert(card.opacity >= 0.55, `${label}: second screen column too dim (${JSON.stringify(card)})`);
    assert(card.blur <= 4.2, `${label}: second screen column too blurred (${JSON.stringify(card)})`);
    assert(card.brightness >= 0.52, `${label}: second screen column too dark (${JSON.stringify(card)})`);
  });
}

async function verifyResumeDrag(client, label) {
  await navigate(client);
  await evaluate(client, `document.querySelector("#resume")?.scrollIntoView({ block: "start" })`);
  await delay(1200);
  const result = await evaluate(client, `(() => {
    const viewport = document.querySelector("[data-resume-cylinder-viewport]");
    const column = document.querySelector("[data-resume-cylinder-column]");
    const before = column?.style.transform || getComputedStyle(column).transform;
    const rect = viewport?.getBoundingClientRect();
    if (!viewport || !rect) return { before, after: before, dragging: false };
    viewport.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 7, clientX: rect.left + rect.width * 0.62, clientY: rect.top + rect.height * 0.5 }));
    viewport.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 7, clientX: rect.left + rect.width * 0.28, clientY: rect.top + rect.height * 0.5 }));
    viewport.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 7, clientX: rect.left + rect.width * 0.28, clientY: rect.top + rect.height * 0.5 }));
    const after = column?.style.transform || getComputedStyle(column).transform;
    return { before, after, dragging: viewport.classList.contains("is-dragging") };
  })()`);
  assert(result.before && result.after && result.before !== result.after, `${label}: resume cylinder drag should change transform`);
}

async function verifyDetailTouch(client, label, viewport) {
  await navigate(client);
  await evaluate(client, `document.querySelector("#creative")?.scrollIntoView({ block: "start" })`);
  await delay(900);
  const result = await evaluate(client, `(() => {
    const opener = document.querySelector('[data-open-special-detail="robot-vacuum"]');
    opener?.click();
    return { clicked: Boolean(opener) };
  })()`);
  assert(result.clicked, `${label}: no robot detail opener found`);
  await delay(900);
  const opened = await evaluate(client, `(() => {
    const detail = document.querySelector("[data-robot-browser]");
    const image = detail?.querySelector("[data-robot-stage-image]");
    return {
      open: document.querySelector("#detailOverlay")?.classList.contains("is-open") || false,
      robot: Boolean(detail),
      index: image?.dataset.robotIndex || ""
    };
  })()`);
  assert(opened.open && opened.robot, `${label}: robot detail should open`);

  const detailTouchTargets = await evaluate(client, `(() => {
    const rectOf = (el) => {
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        left: Math.round(rect.left),
        top: Math.round(rect.top)
      };
    };
    return {
      close: rectOf(document.querySelector("[data-close-detail]")),
      work: rectOf(document.querySelector("[data-robot-work-toggle]")),
      about: rectOf(document.querySelector("[data-robot-about-toggle]")),
      prev: rectOf(document.querySelector('[data-robot-arrow="prev"]')),
      next: rectOf(document.querySelector('[data-robot-arrow="next"]')),
      zoomOut: rectOf(document.querySelector("[data-robot-zoom-out]")),
      zoomIn: rectOf(document.querySelector("[data-robot-zoom-in]")),
      firstThumb: rectOf(document.querySelector("[data-robot-thumb]")),
      filmstrip: rectOf(document.querySelector(".robot-browser-filmstrip"))
    };
  })()`);
  assertTouchTarget(detailTouchTargets.close, `${label}: detail Back button`);
  assertTouchTarget(detailTouchTargets.work, `${label}: detail Work button`);
  assertTouchTarget(detailTouchTargets.about, `${label}: detail About button`);
  assertTouchTarget(detailTouchTargets.prev, `${label}: detail previous arrow`);
  assertTouchTarget(detailTouchTargets.next, `${label}: detail next arrow`);
  assertTouchTarget(detailTouchTargets.zoomOut, `${label}: detail zoom out`);
  assertTouchTarget(detailTouchTargets.zoomIn, `${label}: detail zoom in`);
  assertTouchTarget(detailTouchTargets.firstThumb, `${label}: detail thumbnail`, { minHeight: 44, minWidth: 44 });
  assert(detailTouchTargets.filmstrip?.width <= viewport.width - 20, `${label}: detail filmstrip should fit inside mobile viewport`);

  const nextState = await evaluate(client, `(() => {
    document.querySelector('[data-robot-control="next"]')?.click();
    return { clicked: Boolean(document.querySelector('[data-robot-control="next"]')) };
  })()`);
  assert(nextState.clicked, `${label}: robot next arrow missing`);
  await delay(1600);
  const afterNext = await evaluate(client, `(() => {
    const detail = document.querySelector("[data-robot-browser]");
    const image = detail?.querySelector("[data-robot-stage-image]");
    return {
      index: image?.dataset.robotIndex || "",
      counter: detail?.querySelector("[data-robot-counter]")?.textContent || ""
    };
  })()`);
  assert(afterNext.index !== opened.index, `${label}: robot next arrow should change image index`);

  const afterThumb = await evaluate(client, `(() => {
    const thumb = document.querySelector('[data-robot-thumb][data-robot-index="2"]');
    thumb?.click();
    return { clicked: Boolean(thumb) };
  })()`);
  assert(afterThumb.clicked, `${label}: robot thumbnail missing`);
  await delay(1600);
  const thumbState = await evaluate(client, `document.querySelector("[data-robot-stage-image]")?.dataset.robotIndex || ""`);
  assert(thumbState === "2", `${label}: robot thumbnail should select image 2, got ${thumbState}`);

  const zoomState = await evaluate(client, `(() => {
    const image = document.querySelector("[data-robot-stage-image]");
    const zoomIn = document.querySelector("[data-robot-zoom-in]");
    image?.click();
    zoomIn?.click();
    const detail = document.querySelector("[data-robot-browser]");
    return {
      zoomed: detail?.classList.contains("is-zoomed") || false,
      zoomOpen: detail?.classList.contains("is-zoom-open") || false,
      scale: document.querySelector("[data-robot-zoom-frame]")?.style.getPropertyValue("--robot-zoom-scale") || ""
    };
  })()`);
  assert(zoomState.zoomed && zoomState.zoomOpen && zoomState.scale !== "1.00", `${label}: robot zoom controls should update scale`);

  const aboutState = await evaluate(client, `(() => {
    document.querySelector("[data-robot-about-toggle]")?.click();
    const detail = document.querySelector("[data-robot-browser]");
    const about = document.querySelector("[data-robot-about-toggle]");
    const work = document.querySelector("[data-robot-work-toggle]");
    return {
      aboutOpen: detail?.classList.contains("is-about-open") || false,
      aboutPressed: about?.getAttribute("aria-pressed") || "",
      workPressed: work?.getAttribute("aria-pressed") || ""
    };
  })()`);
  assert(aboutState.aboutOpen && aboutState.aboutPressed === "true" && aboutState.workPressed === "false", `${label}: robot About toggle should open`);

  const workState = await evaluate(client, `(() => {
    document.querySelector("[data-robot-work-toggle]")?.click();
    const detail = document.querySelector("[data-robot-browser]");
    return { aboutOpen: detail?.classList.contains("is-about-open") || false };
  })()`);
  assert(!workState.aboutOpen, `${label}: robot Work toggle should close About`);

  await evaluate(client, `document.querySelector("[data-close-detail]")?.click()`);
  await delay(350);
  const closed = await evaluate(client, `document.querySelector("#detailOverlay")?.classList.contains("is-open") || false`);
  assert(!closed, `${label}: detail overlay should close`);
}

async function runViewport(client, viewport) {
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.mobile
  });
  await navigate(client);
  const snapshot = await evaluate(client, snapshotExpression);
  assertNoOverflow(snapshot, viewport.name);
  if (viewport.mobile) {
    assertMobileNav(snapshot, viewport.name);
    assertMobileHeroCopy(snapshot, viewport.name);
    await verifyWorkJump(client, viewport.name);
    await verifySecondScreenBackdrop(client, viewport.name);
    await verifyCategoryTouch(client, viewport.name);
    await verifyResumeDrag(client, viewport.name);
    await verifyDetailTouch(client, viewport.name, viewport);
  } else {
    assertDesktopNav(snapshot);
  }
}

const browser = spawn(browserPath, [
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profileDir}`,
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank"
], { stdio: "ignore" });

try {
  await waitForDebugger();
  const client = createClient(await waitForPageDebugger());
  await client.ready;
  await client.send("Page.enable");
  await client.send("Runtime.enable");
  for (const viewport of viewports) {
    await runViewport(client, viewport);
  }
  client.close();
  console.log("Mobile responsive interaction contract passed.");
} finally {
  browser.kill();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      rmSync(profileDir, { recursive: true, force: true });
      break;
    } catch (error) {
      if (attempt === 7) {
        console.warn(`Skipped temporary profile cleanup: ${error.message}`);
        break;
      }
      await delay(160);
    }
  }
}
