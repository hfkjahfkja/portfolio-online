import { existsSync, rmSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const browserPaths = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"
];
const browserPath = browserPaths.find((path) => existsSync(path));
const target = process.argv[2] || "http://127.0.0.1:5173/";
const captureResume = process.env.CAPTURE_RESUME === "1";
const port = 9337 + Math.floor(Math.random() * 300);
const profileDir = resolve(tmpdir(), `resume-cdp-${Date.now()}`);

if (!browserPath) throw new Error("No supported Chrome or Edge executable found.");

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

function withTimeout(promise, timeoutMs, label) {
  return new Promise((resolveTimeout, rejectTimeout) => {
    const timer = setTimeout(() => rejectTimeout(new Error(`${label} timed out after ${timeoutMs}ms.`)), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolveTimeout(value);
      },
      (error) => {
        clearTimeout(timer);
        rejectTimeout(error);
      }
    );
  });
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs)
  });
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
        if (res.statusCode && res.statusCode >= 400) {
          rejectFetch(new Error(`HTTP ${res.statusCode} from ${url}`));
          return;
        }
        try {
          resolveFetch(JSON.parse(body));
        } catch (error) {
          rejectFetch(error);
        }
      });
    });
    request.on("timeout", () => request.destroy(new Error(`HTTP request timed out after ${timeoutMs}ms: ${url}`)));
    request.on("error", rejectFetch);
  });
}

async function waitForHttpTarget() {
  let lastError;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const response = await fetchWithTimeout(target, {}, 3000);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return;
    } catch (error) {
      lastError = error;
      await delay(150);
    }
  }
  throw new Error(`Target is not reachable: ${target} (${lastError?.message || "unknown error"})`);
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

function createClient(wsUrl) {
  const socket = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();

  const rejectPending = (error) => {
    pending.forEach(({ rejectMessage, timer }) => {
      clearTimeout(timer);
      rejectMessage(error);
    });
    pending.clear();
  };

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

  const ready = withTimeout(
    new Promise((resolveReady, rejectReady) => {
      socket.addEventListener("open", resolveReady, { once: true });
      socket.addEventListener("error", () => rejectReady(new Error("Browser WebSocket failed before opening.")), { once: true });
      socket.addEventListener("close", () => rejectReady(new Error("Browser WebSocket closed before opening.")), { once: true });
    }),
    5000,
    "Browser WebSocket ready"
  );

  socket.addEventListener("error", () => rejectPending(new Error("Browser WebSocket error.")));
  socket.addEventListener("close", () => rejectPending(new Error("Browser WebSocket closed.")));

  return {
    ready,
    close: () => socket.close(),
    send(method, params = {}, timeoutMs = 5000) {
      if (socket.readyState !== WebSocket.OPEN) {
        return Promise.reject(new Error(`Cannot send ${method}: browser WebSocket is not open.`));
      }
      const id = nextId;
      nextId += 1;
      return new Promise((resolveMessage, rejectMessage) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          rejectMessage(new Error(`CDP ${method} timed out after ${timeoutMs}ms.`));
        }, timeoutMs);
        pending.set(id, { resolveMessage, rejectMessage, timer });
        try {
          socket.send(JSON.stringify({ id, method, params }));
        } catch (error) {
          clearTimeout(timer);
          pending.delete(id);
          rejectMessage(error);
        }
      });
    }
  };
}

const snapshotExpression = `(() => {
  const section = document.querySelector("#resume");
  const intro = document.querySelector(".resume-act-intro");
  const career = document.querySelector(".resume-act-career");
  const studyBar = document.querySelector(".resume-study-bar");
  const heroNav = document.querySelector(".hero-nav");
  const parallax = document.querySelector("[data-resume-parallax-image]");
  const railViewport = document.querySelector("[data-resume-works-viewport]");
  const track = document.querySelector("[data-resume-works-track]");
  const cylinderColumns = [...document.querySelectorAll("[data-resume-cylinder-column]")];
  const nodes = [...document.querySelectorAll("[data-career-node]")];
  const cards = [...document.querySelectorAll("[data-resume-work-card]")];
  const active = document.querySelector("[data-career-node].is-active");
  const rectOf = (el) => {
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      top: Math.round(rect.top),
      bottom: Math.round(rect.bottom),
      left: Math.round(rect.left),
      right: Math.round(rect.right),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  };
  const styleOf = (el, property) => el ? getComputedStyle(el)[property] : null;
  return {
    viewport: {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight
    },
    browserWindow: { width: innerWidth, height: innerHeight },
    scrollWidth: document.documentElement.scrollWidth,
    actCount: document.querySelectorAll(".resume-act").length,
    introHeight: Math.round(intro?.getBoundingClientRect().height || 0),
    careerHeight: Math.round(career?.getBoundingClientRect().height || 0),
    studyBarExists: Boolean(studyBar),
    resumeStageActive: document.body.classList.contains("is-resume-stage"),
    heroNavOpacity: styleOf(heroNav, "opacity"),
    nodeCount: nodes.length,
    activeTitle: active?.querySelector(".career-node-heading strong")?.textContent || null,
    expanded: nodes.map((node) => node.querySelector("button")?.getAttribute("aria-expanded")),
    parallaxExists: Boolean(parallax),
    parallaxPosition: styleOf(parallax, "objectPosition"),
    parallaxTransform: styleOf(parallax, "transform"),
    railViewportExists: Boolean(railViewport),
    railExists: Boolean(track),
    railCardCount: cards.length,
    railTransform: styleOf(track, "transform"),
    cylinderColumnTransforms: cylinderColumns.map((column) => column.style.transform || styleOf(column, "transform")),
    cylinderVisibleColumns: cylinderColumns.filter((column) => Number(styleOf(column, "opacity")) > 0.08).length,
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    section: rectOf(section),
    intro: rectOf(intro),
    career: rectOf(career)
  };
})()`;

async function evaluateValue(client, expression) {
  const response = await client.send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true
  });
  if (response.exceptionDetails) {
    throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text || "Runtime.evaluate failed.");
  }
  return response.result.value;
}

async function waitForDomReady(client) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const ready = await evaluateValue(
      client,
      `document.readyState !== "loading" && Boolean(document.querySelector("#resume"))`
    );
    if (ready) return;
    await delay(100);
  }
  throw new Error(`Timed out waiting for #resume DOM readiness at ${target}`);
}

async function collectSnapshot(client) {
  return evaluateValue(client, snapshotExpression);
}

async function captureScreenshot(client, filename) {
  const { data } = await client.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false
  });
  writeFileSync(resolve(root, filename), Buffer.from(data, "base64"));
}

async function collectCareerState(client) {
  return evaluateValue(
    client,
    `(() => {
      const nodes = [...document.querySelectorAll("[data-career-node]")];
      const active = document.querySelector("[data-career-node].is-active");
      return {
        activeTitle: active?.querySelector(".career-node-heading strong")?.textContent || null,
        expanded: nodes.map((node) => node.querySelector("button")?.getAttribute("aria-expanded"))
      };
    })()`
  );
}

function matrixTranslateY(transform) {
  if (!transform || transform === "none") return 0;
  const matrix3d = transform.match(/^matrix3d\((.+)\)$/);
  if (matrix3d) {
    const values = matrix3d[1].split(",").map(Number);
    return values.length === 16 && Number.isFinite(values[13]) ? values[13] : null;
  }
  const matrix = transform.match(/^matrix\((.+)\)$/);
  if (matrix) {
    const values = matrix[1].split(",").map(Number);
    return values.length === 6 && Number.isFinite(values[5]) ? values[5] : null;
  }
  return null;
}

async function stopBrowser(browser) {
  if (process.platform === "win32" && browser.pid) {
    spawnSync("taskkill", ["/pid", String(browser.pid), "/t", "/f"], { stdio: "ignore" });
  }
  try {
    browser.kill();
  } catch {
    // The process tree may already be gone after taskkill.
  }
  await withTimeout(
    new Promise((resolveExit) => {
      if (browser.exitCode !== null) resolveExit();
      else browser.once("exit", resolveExit);
    }),
    2500,
    "Browser exit"
  ).catch(() => {});
  await delay(350);
}

async function runViewport(client, viewport) {
  const { width, height, name } = viewport;
  const supportsHover = name.startsWith("desktop");
  await client.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    screenWidth: width,
    screenHeight: height,
    deviceScaleFactor: 1,
    mobile: width < 700
  });
  await client.send("Page.navigate", { url: target }, 8000);
  await waitForDomReady(client);
  await evaluateValue(
    client,
    `(() => {
      document.documentElement.style.scrollBehavior = "auto";
      document.body.style.scrollBehavior = "auto";
      return true;
    })()`
  );
  await delay(700);

  await evaluateValue(
    client,
    `(() => {
      const section = document.querySelector("#resume");
      if (!section) return false;
      const top = section.getBoundingClientRect().top + window.scrollY;
      history.scrollRestoration = "manual";
      document.documentElement.style.setProperty("scroll-behavior", "auto", "important");
      document.scrollingElement.scrollTop = top;
      window.requestAnimationFrame(() => {
        document.scrollingElement.scrollTop = top;
      });
      return true;
    })()`
  );
  await delay(400);
  const before = await collectSnapshot(client);
  if (captureResume && name === "desktop-1440") {
    await captureScreenshot(client, "qa-third-screen-parity-act1.png");
  }

  const railVisible = await evaluateValue(
    client,
    `(() => {
      const viewport = document.querySelector("[data-resume-works-viewport]");
      const track = document.querySelector("[data-resume-works-track]");
      if (!viewport || !track) return false;
      viewport.scrollIntoView({ block: "center" });
      return true;
    })()`
  );
  if (railVisible) await delay(450);
  const railBeforeDrift = railVisible ? await collectSnapshot(client) : null;
  if (railVisible) await delay(650);
  const railAfterDrift = railVisible ? await collectSnapshot(client) : null;

  const parallaxVisible = await evaluateValue(
    client,
    `(() => {
      const parallax = document.querySelector("[data-resume-parallax]");
      if (!parallax) return false;
      parallax.scrollIntoView({ block: "center" });
      return true;
    })()`
  );
  if (parallaxVisible) await delay(350);
  const parallaxBeforeScroll = parallaxVisible ? await collectSnapshot(client) : null;
  if (parallaxVisible) {
    await evaluateValue(
      client,
      `(() => {
        const parallax = document.querySelector("[data-resume-parallax]");
        if (!parallax) return false;
        const rect = parallax.getBoundingClientRect();
        window.scrollTo(0, Math.max(0, scrollY + Math.max(160, rect.height * 0.85)));
        return true;
      })()`
    );
    await delay(450);
  }
  const parallaxAfterScroll = parallaxVisible ? await collectSnapshot(client) : null;

  await evaluateValue(
    client,
    `(() => {
      const accordion = document.querySelector(".career-accordion");
      if (!accordion) return false;
      accordion.scrollIntoView({ block: "center" });
      return true;
    })()`
  );
  await delay(400);

  let hoverTargetTitle = null;
  let hovered = null;
  let left = null;
  if (supportsHover) {
    const secondNodePoint = await evaluateValue(
      client,
      `(() => {
        const node = document.querySelectorAll("[data-career-node]")[1];
        if (!node) return null;
        const rect = node.getBoundingClientRect();
        const x = Math.round(rect.left + rect.width / 2);
        const y = Math.round(rect.top + Math.min(rect.height / 2, 32));
        const targetNode = document.elementFromPoint(x, y)?.closest("[data-career-node]");
        return {
          x,
          y,
          targetTitle: targetNode?.querySelector(".career-node-heading strong")?.textContent || null
        };
      })()`
    );
    hoverTargetTitle = secondNodePoint?.targetTitle || null;
    await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 4, y: 4 });
    if (secondNodePoint) {
      await client.send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: secondNodePoint.x,
        y: secondNodePoint.y
      });
    }
    await delay(350);
    hovered = await collectCareerState(client);

    await client.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 4, y: 4 });
    await delay(350);
    left = await collectCareerState(client);
  }

  await evaluateValue(
    client,
    `(() => {
      document.querySelectorAll("[data-career-node]")[2]?.querySelector("button")?.click();
      return true;
    })()`
  );
  await delay(350);
  const clicked = await collectCareerState(client);

  await evaluateValue(
    client,
    `(() => {
      document.querySelectorAll("[data-career-node]")[2]?.querySelector("button")?.click();
      return true;
    })()`
  );
  await delay(350);
  const collapsedAgain = await collectCareerState(client);

  if (captureResume && name === "desktop-1440") {
    await evaluateValue(
      client,
      `(() => {
        const career = document.querySelector("#career-map");
        if (!career) return false;
        document.scrollingElement.scrollTop = career.getBoundingClientRect().top + window.scrollY;
        return true;
      })()`
    );
    await delay(400);
    await captureScreenshot(client, "qa-third-screen-parity-act2.png");
  }

  return {
    name,
    supportsHover,
    before,
    railBeforeDrift,
    railAfterDrift,
    parallaxBeforeScroll,
    parallaxAfterScroll,
    hoverTargetTitle,
    hovered,
    left,
    clicked,
    collapsedAgain
  };
}

await waitForHttpTarget();

const browser = spawn(browserPath, [
  "--headless=new",
  "--no-sandbox",
  "--disable-dev-shm-usage",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profileDir}`,
  "about:blank"
], { stdio: "ignore" });

let client;
try {
  await waitForDebugger();
  const targetResponse = await fetchWithTimeout(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" }, 5000);
  if (!targetResponse.ok) throw new Error(`Unable to create page target: ${targetResponse.status}`);
  const targetInfo = await targetResponse.json();
  client = createClient(targetInfo.webSocketDebuggerUrl);
  await client.ready;
  await client.send("Page.enable");
  await client.send("Runtime.enable");

  const results = [];
  for (const viewport of [
    { name: "desktop-1440", width: 1440, height: 920 },
    { name: "desktop-1280", width: 1280, height: 820 },
    { name: "mobile-390", width: 390, height: 844 }
  ]) {
    results.push(await runViewport(client, viewport));
  }

  const failures = [];
  for (const result of results) {
    const {
      name,
      supportsHover,
      before,
      railBeforeDrift,
      railAfterDrift,
      parallaxBeforeScroll,
      parallaxAfterScroll,
      hoverTargetTitle,
      hovered,
      left,
      clicked,
      collapsedAgain
    } = result;
    const collapsedState = "false,false,false,false";

    if (before.actCount !== 2) {
      failures.push(`${name}: expected exactly 2 resume acts, found ${before.actCount}`);
    } else {
      if (!before.introHeight) failures.push(`${name}: intro act should render with a measurable height`);
      if (!before.careerHeight) failures.push(`${name}: career act should render with a measurable height`);
    }
    if (!before.studyBarExists) failures.push(`${name}: prototype study bar should render inside the resume stage`);
    if (name.startsWith("desktop") && before.heroNavOpacity !== "0") {
      failures.push(`${name}: global hero nav should yield to the resume study bar while #resume is active`);
    }

    if (before.nodeCount !== 4) {
      failures.push(`${name}: expected 4 career nodes, found ${before.nodeCount}`);
    } else {
      if (before.expanded.join(",") !== collapsedState) failures.push(`${name}: career nodes should be collapsed by default`);
      if (supportsHover) {
        if (!hoverTargetTitle) failures.push(`${name}: hover target should resolve to the second career node`);
        if (hoverTargetTitle && hovered?.activeTitle !== hoverTargetTitle) {
          failures.push(`${name}: hover should activate the mouse-targeted second career node`);
        }
        if (hovered?.expanded.join(",") !== "false,true,false,false") {
          failures.push(`${name}: hovering the second career node should expand only that node`);
        }
        if (left?.expanded.join(",") !== collapsedState) failures.push(`${name}: leaving the accordion should collapse all career nodes`);
      }
      if (clicked.expanded.join(",") !== "false,false,true,false") failures.push(`${name}: click should expand the third career node`);
      if (collapsedAgain.expanded.join(",") !== collapsedState) failures.push(`${name}: clicking the active career node again should collapse it`);
    }

    if (!before.railViewportExists || !before.railExists) {
      failures.push(`${name}: works rail viewport and track should render`);
    } else {
      if (before.railCardCount < 24) failures.push(`${name}: expected at least 24 duplicated rail cards, found ${before.railCardCount}`);
      const railTransformChanged = railBeforeDrift?.railTransform !== railAfterDrift?.railTransform;
      const cylinderTransformsChanged =
        JSON.stringify(railBeforeDrift?.cylinderColumnTransforms || []) !==
        JSON.stringify(railAfterDrift?.cylinderColumnTransforms || []);
      if (!before.reducedMotion && !railTransformChanged && !cylinderTransformsChanged) {
        failures.push(`${name}: visible works rail or cylinder columns should drift after a stable short wait`);
      }
    }

    if (!before.parallaxExists) {
      failures.push(`${name}: robot vacuum parallax image should render`);
    } else {
      const beforeTy = matrixTranslateY(parallaxBeforeScroll?.parallaxTransform);
      const afterTy = matrixTranslateY(parallaxAfterScroll?.parallaxTransform);
      if (beforeTy === null || afterTy === null) {
        failures.push(`${name}: robot vacuum transform should resolve to a CSS matrix`);
      } else if (Math.abs(beforeTy) > 0.5 || Math.abs(afterTy) > 0.5) {
        failures.push(`${name}: robot vacuum transform ty should stay near 0, found ${beforeTy} -> ${afterTy}`);
      }
      if (parallaxBeforeScroll?.parallaxPosition === parallaxAfterScroll?.parallaxPosition) {
        failures.push(`${name}: robot vacuum object-position should change after scrolling through its band`);
      }
    }

    if (before.scrollWidth > before.viewport.width + 2) {
      failures.push(`${name}: horizontal overflow ${before.scrollWidth} > ${before.viewport.width}`);
    }
  }

  const summary = results.map((result) => ({
    name: result.name,
    supportsHover: result.supportsHover,
    acts: result.before.actCount,
    resumeStageActive: result.before.resumeStageActive,
    heroNavOpacity: result.before.heroNavOpacity,
    resumeSection: result.before.section,
    careerNodes: result.before.nodeCount,
    defaultExpanded: result.before.expanded,
    rail: {
      viewport: result.before.railViewportExists,
      track: result.before.railExists,
      cards: result.before.railCardCount,
      visibleCylinderColumns: result.railBeforeDrift?.cylinderVisibleColumns || 0,
      before: result.railBeforeDrift?.railTransform || null,
      after: result.railAfterDrift?.railTransform || null,
      cylinderColumnsChanged:
        JSON.stringify(result.railBeforeDrift?.cylinderColumnTransforms || []) !==
        JSON.stringify(result.railAfterDrift?.cylinderColumnTransforms || [])
    },
    parallax: {
      beforePosition: result.parallaxBeforeScroll?.parallaxPosition || null,
      afterPosition: result.parallaxAfterScroll?.parallaxPosition || null,
      beforeTy: matrixTranslateY(result.parallaxBeforeScroll?.parallaxTransform),
      afterTy: matrixTranslateY(result.parallaxAfterScroll?.parallaxTransform)
    },
    hover: result.supportsHover
      ? {
          target: result.hoverTargetTitle,
          active: result.hovered?.activeTitle || null,
          afterLeave: result.left?.expanded || null
        }
      : "not required",
    clickExpanded: result.clicked.expanded,
    clickCollapsedAgain: result.collapsedAgain.expanded,
    horizontalOverflow: Math.max(0, result.before.scrollWidth - result.before.viewport.width)
  }));

  console.log(JSON.stringify(summary, null, 2));
  if (failures.length) {
    console.error("Resume viewport verification failed:");
    failures.forEach((failure) => console.error(`- ${failure}`));
    process.exitCode = 1;
  } else {
    console.log("Resume viewport verification passed.");
  }
} finally {
  client?.close();
  await stopBrowser(browser);
  for (let attempt = 0; attempt < 6 && existsSync(profileDir); attempt += 1) {
    try {
      rmSync(profileDir, { recursive: true, force: true });
    } catch {
      // Browser shutdown on Windows can release profile files gradually.
    }
    if (existsSync(profileDir)) await delay(250);
  }
  if (existsSync(profileDir)) console.warn(`Unable to remove temporary browser profile: ${profileDir}`);
}
