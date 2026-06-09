import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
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
const port = 9341;

if (!browserPath) throw new Error("No supported Chrome or Edge executable found.");

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

function fetchJson(url) {
  return new Promise((resolveFetch, rejectFetch) => {
    get(url, (res) => {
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
    }).on("error", rejectFetch);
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

function createClient(wsUrl) {
  const socket = new WebSocket(wsUrl);
  let nextId = 1;
  const pending = new Map();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolveMessage, rejectMessage } = pending.get(message.id);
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
    send(method, params = {}) {
      const id = nextId;
      nextId += 1;
      socket.send(JSON.stringify({ id, method, params }));
      return new Promise((resolveMessage, rejectMessage) => {
        pending.set(id, { resolveMessage, rejectMessage });
      });
    }
  };
}

async function evaluate(client, expression) {
  const response = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression
  });
  if (response.exceptionDetails) {
    throw new Error(
      response.exceptionDetails.exception?.description ||
        response.exceptionDetails.exception?.value ||
        JSON.stringify(response.exceptionDetails)
    );
  }
  return response.result.value;
}

async function runViewport(client, viewport) {
  const { width, height, name } = viewport;
  await client.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700
  });
  await client.send("Page.navigate", { url: target });
  await delay(1800);
  await evaluate(client, "document.querySelector('#archives')?.scrollIntoView({ block: 'start' });");
  await delay(1000);

  const before = await evaluate(client, `(() => {
    const sections = [...document.querySelectorAll('[data-reference-section]')].map((section) => {
      const rect = section.getBoundingClientRect();
      const grid = section.querySelector('.reference-grid');
      const cards = [...section.querySelectorAll('.reference-card')];
      const hero = section.querySelector('.reference-hero-card');
      const heroCaption = section.querySelector('.reference-hero-caption');
      const firstCard = cards[0]?.getBoundingClientRect();
      const heroRect = hero?.getBoundingClientRect();
      const heroCaptionRect = heroCaption?.getBoundingClientRect();
      const headRect = section.querySelector('.reference-head')?.getBoundingClientRect();
      const gridRect = grid?.getBoundingClientRect();
      const captionOverflows = [...section.querySelectorAll('.reference-caption strong, .reference-caption span, .reference-hero-caption strong, .reference-hero-caption span')]
        .filter((node) => node.scrollWidth > node.clientWidth + 1)
        .length;
      return {
        id: section.id,
        kind: section.dataset.referenceSection,
        title: section.querySelector('h2')?.textContent?.trim(),
        cards: cards.length,
        metaRows: section.querySelectorAll('.reference-meta').length,
        actionLabels: section.querySelectorAll('.reference-action').length,
        featureCards: section.querySelectorAll('.reference-feature-card').length,
        featureMarkers: [...section.querySelectorAll('.reference-feature-card > span')].length,
        heroCards: section.querySelectorAll('.reference-hero-card').length,
        heroCaptions: section.querySelectorAll('.reference-hero-caption').length,
        heroOpenWork: hero?.getAttribute('data-open-work') || hero?.getAttribute('data-open-special-detail') || '',
        heroLayout: heroRect && headRect && gridRect ? {
          width: Math.round(heroRect.width),
          height: Math.round(heroRect.height),
          top: Math.round(heroRect.top),
          bottom: Math.round(heroRect.bottom),
          afterHead: heroRect.top >= headRect.bottom - 2,
          beforeGrid: heroCaptionRect ? heroCaptionRect.bottom <= gridRect.top + 2 : heroRect.bottom <= gridRect.top + 2,
          ratio: Number((heroRect.width / heroRect.height).toFixed(3))
        } : null,
        heroCaption: heroCaption ? {
          title: heroCaption.querySelector('strong')?.textContent?.trim() || '',
          body: heroCaption.querySelector('span')?.textContent?.trim() || '',
          top: Math.round(heroCaptionRect.top),
          bottom: Math.round(heroCaptionRect.bottom),
          afterHero: heroCaptionRect.top >= heroRect.bottom - 2,
          beforeGrid: heroCaptionRect.bottom <= gridRect.top + 2
        } : null,
        captions: [...section.querySelectorAll('.reference-caption')].map((caption) => ({
          title: caption.querySelector('strong')?.textContent?.trim() || '',
          body: caption.querySelector('span')?.textContent?.trim() || ''
        })),
        gridColumns: grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length : 0,
        expectedCount: Number(section.dataset.referenceCount || 0),
        height: Math.round(rect.height),
        firstCard: firstCard ? {
          width: Math.round(firstCard.width),
          height: Math.round(firstCard.height),
          ratio: Number((firstCard.width / firstCard.height).toFixed(3))
        } : null,
        captionOverflows
      };
    });
    const resumeCover = document.querySelector('#resume .resume-cover')?.getBoundingClientRect();
    const firstReferenceInner = document.querySelector('[data-reference-section] .reference-inner')?.getBoundingClientRect();
    const resumeTitle = document.querySelector('#resume .resume-copy h2');
    const referenceTitle = document.querySelector('[data-reference-section] .reference-head h2');
    const resumeTitleStyle = resumeTitle ? getComputedStyle(resumeTitle) : null;
    const referenceTitleStyle = referenceTitle ? getComputedStyle(referenceTitle) : null;
    return {
      viewport: { width: innerWidth, height: innerHeight },
      scrollWidth: document.documentElement.scrollWidth,
      sections,
      openers: document.querySelectorAll('[data-reference-section] [data-open-work], [data-reference-section] [data-open-special-detail]').length,
      categoryLinks: [...document.querySelectorAll('[data-category-tag]')].map((tag) => ({
        category: tag.getAttribute('data-category-tag'),
        target: tag.getAttribute('data-archive-target'),
        opensWork: tag.hasAttribute('data-open-work')
      })),
      alignment: {
        resumeLeft: resumeCover ? Math.round(resumeCover.left) : null,
        referenceLeft: firstReferenceInner ? Math.round(firstReferenceInner.left) : null,
        resumeWidth: resumeCover ? Math.round(resumeCover.width) : null,
        referenceWidth: firstReferenceInner ? Math.round(firstReferenceInner.width) : null
      },
      titleStyle: {
        resumeFamily: resumeTitleStyle?.fontFamily || '',
        referenceFamily: referenceTitleStyle?.fontFamily || '',
        resumeWeight: resumeTitleStyle?.fontWeight || '',
        referenceWeight: referenceTitleStyle?.fontWeight || '',
        resumeLineHeight: resumeTitleStyle?.lineHeight || '',
        referenceLineHeight: referenceTitleStyle?.lineHeight || ''
      }
    };
  })()`);

  const heroClickResult = await evaluate(client, `(() => {
    const hero = document.querySelector('[data-reference-section="creative"] .reference-hero-card');
    if (!hero) return { clicked: false };
    hero.scrollIntoView({ block: 'center' });
    hero.click();
    return { clicked: true, workId: hero.getAttribute('data-open-work') || hero.getAttribute('data-open-special-detail') };
  })()`);
  await delay(900);

  const heroOpened = await evaluate(client, `(() => ({
    isOpen: document.querySelector('#detailOverlay')?.classList.contains('is-open') || false,
    hidden: document.querySelector('#detailOverlay')?.getAttribute('aria-hidden'),
    closeVisible: Boolean(document.querySelector('[data-close-detail]'))
  }))()`);

  await evaluate(client, "document.querySelector('[data-close-detail]')?.click();");
  await delay(400);

  const heroClosed = await evaluate(client, `(() => ({
    isOpen: document.querySelector('#detailOverlay')?.classList.contains('is-open') || false,
    hidden: document.querySelector('#detailOverlay')?.getAttribute('aria-hidden')
  }))()`);

  const aiClickResults = [];
  for (let index = 0; index < 2; index += 1) {
    const aiClickResult = await evaluate(client, `(() => {
      const cards = [...document.querySelectorAll('[data-reference-section="ai"] .reference-card')];
      const card = cards[${index}];
      if (!card) return { clicked: false, index: ${index} };
      card.scrollIntoView({ block: 'center' });
      card.click();
      return { clicked: true, index: ${index}, workId: card.getAttribute('data-open-work') };
    })()`);
    await delay(700);
    const aiOpened = await evaluate(client, `(() => ({
      isOpen: document.querySelector('#detailOverlay')?.classList.contains('is-open') || false,
      hidden: document.querySelector('#detailOverlay')?.getAttribute('aria-hidden'),
      closeVisible: Boolean(document.querySelector('[data-close-detail]'))
    }))()`);
    await evaluate(client, "document.querySelector('[data-close-detail]')?.click();");
    await delay(300);
    const aiClosed = await evaluate(client, `(() => ({
      isOpen: document.querySelector('#detailOverlay')?.classList.contains('is-open') || false,
      hidden: document.querySelector('#detailOverlay')?.getAttribute('aria-hidden')
    }))()`);
    aiClickResults.push({ ...aiClickResult, opened: aiOpened, closed: aiClosed });
  }

  const categoryJumpResults = [];
  for (const category of ["creative-visuals", "ai-dynamic", "work-projects"]) {
    const clickJump = await evaluate(client, `(() => {
      const tag = document.querySelector('[data-category-tag="${category}"]');
      if (!tag) return { category: "${category}", clicked: false };
      document.querySelector('#works')?.scrollIntoView({ block: 'start' });
      tag.click();
      const targetSelector = tag.getAttribute('data-archive-target');
      return {
        category: "${category}",
        clicked: true,
        targetSelector,
        overlayOpen: document.querySelector('#detailOverlay')?.classList.contains('is-open') || false
      };
    })()`);
    await delay(1300);
    const settledJump = await evaluate(client, `(() => {
      const targetSelector = ${JSON.stringify(clickJump.targetSelector)};
      const target = targetSelector ? document.querySelector(targetSelector) : null;
      return {
        targetTop: target ? Math.round(target.getBoundingClientRect().top) : null,
        scrollY: Math.round(window.scrollY)
      };
    })()`);
    categoryJumpResults.push({ ...clickJump, ...settledJump });
    await delay(100);
  }

  const clickResult = await evaluate(client, `(() => {
    const firstCard = document.querySelector('[data-reference-section] .reference-card');
    if (!firstCard) return { clicked: false };
    firstCard.scrollIntoView({ block: 'center' });
    firstCard.click();
    return { clicked: true, workId: firstCard.getAttribute('data-open-work') || firstCard.getAttribute('data-open-special-detail') };
  })()`);
  await delay(900);

  const opened = await evaluate(client, `(() => ({
    isOpen: document.querySelector('#detailOverlay')?.classList.contains('is-open') || false,
    hidden: document.querySelector('#detailOverlay')?.getAttribute('aria-hidden'),
    title: document.querySelector('#detailOverlay h2')?.textContent?.trim() || '',
    closeVisible: Boolean(document.querySelector('[data-close-detail]'))
  }))()`);

  await evaluate(client, "document.querySelector('[data-close-detail]')?.click();");
  await delay(400);

  const closed = await evaluate(client, `(() => ({
    isOpen: document.querySelector('#detailOverlay')?.classList.contains('is-open') || false,
    hidden: document.querySelector('#detailOverlay')?.getAttribute('aria-hidden')
  }))()`);

  return { name, before, heroClickResult, heroOpened, heroClosed, aiClickResults, categoryJumpResults, clickResult, opened, closed };
}

const browser = spawn(browserPath, [
  "--headless=new",
  "--no-sandbox",
  "--disable-dev-shm-usage",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${resolve(tmpdir(), `reference-archives-cdp-${Date.now()}`)}`,
  "about:blank"
], { stdio: "ignore" });

try {
  await waitForDebugger();
  const targetResponse = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" });
  if (!targetResponse.ok) throw new Error(`Unable to create page target: ${targetResponse.status}`);
  const targetInfo = await targetResponse.json();
  const client = createClient(targetInfo.webSocketDebuggerUrl);
  await client.ready;
  await client.send("Page.enable");
  await client.send("Runtime.enable");

  const results = [];
  for (const viewport of [
    { name: "desktop-1440", width: 1440, height: 920 },
    { name: "compact-355", width: 355, height: 682 },
    { name: "mobile-390", width: 390, height: 844 }
  ]) {
    results.push(await runViewport(client, viewport));
  }

  client.close();

  const failures = [];
  const expectedCaptions = {
    creative: [
      ["户外便携音箱", "防水织物 / 户外声场"],
      ["高性能显卡", "三风扇散热 / 速度质感"],
      ["智能穿戴设备", "轻量佩戴 / 健康科技"],
      ["家庭智能音响", "家居声场 / 空间融合"]
    ],
    ai: [
      ["AI 影像分镜", "以提示词控制镜头节奏，生成动态视觉实验。"],
      ["种子画面控制", "锁定主体结构，让材质和运动保持连续。"],
      ["产品动态海报", "将静态主视觉转化为短视频式视觉入口。"],
      ["循环视觉测试", "适配社媒与电商场景的 AI 动态表达。"]
    ],
    projects: [
      ["智能洗护项目", "围绕洁净、效率与家庭场景组织整套电商视觉。"],
      ["清洁系统项目", "以产品卖点拆解页面节奏和功能表达。"],
      ["智能家居项目", "从空间、设备到用户情绪构建商业叙事。"],
      ["清扫机器人项目", "突出路径规划、清洁能力与自动化体验。"]
    ]
  };
  expectedCaptions.creative[0] = ["洗衣机场景", "冰岩爆破 / 洁净科技"];

  for (const result of results) {
    const { before, heroClickResult, heroOpened, heroClosed, aiClickResults, categoryJumpResults, clickResult, opened, closed, name } = result;
    if (before.sections.length !== 3) failures.push(`${name}: expected 3 reference sections`);
    if (before.openers !== 17) failures.push(`${name}: expected 17 reference openers including creative hero and project feature`);
    const expectedCategoryTargets = {
      "creative-visuals": "#creative",
      "ai-dynamic": "#ai",
      "work-projects": "#projects"
    };
    const categoryLinks = before.categoryLinks || [];
    if (categoryLinks.length !== 3) failures.push(`${name}: expected 3 category archive links`);
    categoryLinks.forEach((link) => {
      if (link.target !== expectedCategoryTargets[link.category]) failures.push(`${name}/${link.category}: expected archive target ${expectedCategoryTargets[link.category]}`);
      if (link.opensWork) failures.push(`${name}/${link.category}: category entrance should not carry data-open-work`);
    });
    (categoryJumpResults || []).forEach((jump) => {
      if (!jump.clicked) failures.push(`${name}/${jump.category}: category link did not click`);
      if (jump.targetSelector !== expectedCategoryTargets[jump.category]) failures.push(`${name}/${jump.category}: click used wrong target ${jump.targetSelector}`);
      if (jump.overlayOpen) failures.push(`${name}/${jump.category}: category click should not open detail overlay`);
      if (jump.targetTop === null || Math.abs(jump.targetTop) > 8) failures.push(`${name}/${jump.category}: target did not align to viewport top`);
    });
    if (before.scrollWidth > before.viewport.width + 2) failures.push(`${name}: horizontal overflow ${before.scrollWidth} > ${before.viewport.width}`);
    if (name.startsWith("desktop") && before.alignment.resumeLeft !== null && before.alignment.resumeWidth !== null) {
      if (Math.abs(before.alignment.resumeLeft - before.alignment.referenceLeft) > 2) failures.push(`${name}: reference left edge should align with resume cover`);
      if (Math.abs(before.alignment.resumeWidth - before.alignment.referenceWidth) > 2) failures.push(`${name}: reference width should match resume cover`);
    }
    if (before.titleStyle.resumeFamily && before.titleStyle.referenceFamily && before.titleStyle.resumeFamily !== before.titleStyle.referenceFamily) failures.push(`${name}: reference title font family should match resume title`);
    if (before.titleStyle.resumeWeight && before.titleStyle.referenceWeight && before.titleStyle.resumeWeight !== before.titleStyle.referenceWeight) failures.push(`${name}: reference title font weight should match resume title`);
    for (const section of before.sections) {
      const expectedCards = section.kind === "creative" ? 9 : section.kind === "ai" ? 2 : 4;
      if (section.expectedCount !== expectedCards) failures.push(`${name}/${section.id}: expected data-reference-count ${expectedCards}`);
      if (section.cards !== expectedCards) failures.push(`${name}/${section.id}: expected ${expectedCards} cards`);
      if (section.kind === "creative") {
        if (section.heroCards !== 1) failures.push(`${name}/creative: expected one hero card`);
        if (section.heroCaptions !== 1) failures.push(`${name}/creative: expected one hero caption`);
        if (!section.heroOpenWork) failures.push(`${name}/creative: hero card should open a work detail`);
        if (!section.heroLayout?.afterHead || !section.heroLayout?.beforeGrid) failures.push(`${name}/creative: hero card should sit between heading and grid`);
        if (!section.heroCaption?.afterHero || !section.heroCaption?.beforeGrid) failures.push(`${name}/creative: hero caption should sit between hero image and grid`);
        if (section.heroCaption?.title !== "扫地机器人") failures.push(`${name}/creative: hero caption title should match creative hero`);
        if (section.heroCaption?.body !== "红外扫描 / 家居清洁路径") failures.push(`${name}/creative: hero caption body should match creative hero`);
        if (section.heroLayout && Math.abs(section.heroLayout.ratio - 16 / 9) > 0.025) failures.push(`${name}/creative: expected 16:9 hero ratio, got ${section.heroLayout.ratio}`);
        if (name.startsWith("desktop") && section.heroLayout && Math.abs(section.heroLayout.width - before.alignment.referenceWidth) > 2) failures.push(`${name}/creative: hero width should match reference inner width`);
      } else if (section.heroCards !== 0) {
        failures.push(`${name}/${section.id}: hero card should only appear in creative section`);
      } else if (section.heroCaptions !== 0) {
        failures.push(`${name}/${section.id}: hero caption should only appear in creative section`);
      }
      if (section.metaRows !== 0) failures.push(`${name}/${section.id}: reference meta rows should be removed`);
      if (section.actionLabels !== 0) failures.push(`${name}/${section.id}: circular action labels should be removed`);
      if (section.featureMarkers !== 0) failures.push(`${name}/${section.id}: feature circular marker should be removed`);
      if (section.captionOverflows) failures.push(`${name}/${section.id}: text overflow detected`);
      if (name.startsWith("desktop") && section.kind === "creative" && section.gridColumns !== 3) failures.push(`${name}/${section.id}: expected three-column desktop grid`);
      if (name.startsWith("desktop") && section.kind === "ai" && section.gridColumns !== 1) failures.push(`${name}/${section.id}: expected one-column desktop AI banner grid`);
      if (name.startsWith("desktop") && section.kind === "ai" && section.firstCard && Math.abs(section.firstCard.ratio - 16 / 9) > 0.025) failures.push(`${name}/${section.id}: expected 16:9 AI banner ratio, got ${section.firstCard.ratio}`);
      if (name.startsWith("desktop") && section.kind === "projects" && section.gridColumns !== 2) failures.push(`${name}/${section.id}: expected two-column desktop grid`);
      if (name.startsWith("mobile") && section.kind === "ai" && section.firstCard && Math.abs(section.firstCard.ratio - 16 / 9) > 0.025) failures.push(`${name}/${section.id}: expected 16:9 mobile AI banner ratio, got ${section.firstCard.ratio}`);
      if (name.startsWith("mobile") && section.gridColumns !== 1) failures.push(`${name}/${section.id}: expected one-column mobile grid`);
      if (name.startsWith("desktop") && section.height < before.viewport.height * 0.88) failures.push(`${name}/${section.id}: screen is shorter than expected`);
      if (section.kind === "projects" && section.featureCards !== 1) failures.push(`${name}/projects: expected one feature card`);
      if (section.kind !== "projects" && section.featureCards !== 0) failures.push(`${name}/${section.id}: unexpected feature card`);
      const expectedSectionCaptions = (expectedCaptions[section.kind] || []).slice(0, section.expectedCount || section.captions.length);
      expectedSectionCaptions.forEach(([title, body], index) => {
        const caption = section.captions[index];
        if (caption?.title !== title) {
          failures.push(`${name}/${section.id}: expected caption title ${title} at index ${index}`);
        }
        if (caption?.body !== body) {
          failures.push(`${name}/${section.id}: expected caption body ${body} at index ${index}`);
        }
      });
    }
    if (!heroClickResult.clicked || !heroClickResult.workId) failures.push(`${name}: creative hero click did not execute`);
    if (!heroOpened.isOpen || heroOpened.hidden !== "false" || !heroOpened.closeVisible) failures.push(`${name}: creative hero detail overlay did not open correctly`);
    if (heroClosed.isOpen || heroClosed.hidden !== "true") failures.push(`${name}: creative hero detail overlay did not close correctly`);
    if (!Array.isArray(aiClickResults) || aiClickResults.length !== 2) failures.push(`${name}: expected two AI banner click checks`);
    (aiClickResults || []).forEach((aiResult) => {
      if (!aiResult.clicked || !aiResult.workId) failures.push(`${name}: AI banner ${aiResult.index} click did not execute`);
      if (!aiResult.opened?.isOpen || aiResult.opened.hidden !== "false" || !aiResult.opened.closeVisible) failures.push(`${name}: AI banner ${aiResult.index} detail overlay did not open correctly`);
      if (aiResult.closed?.isOpen || aiResult.closed?.hidden !== "true") failures.push(`${name}: AI banner ${aiResult.index} detail overlay did not close correctly`);
    });
    if (!clickResult.clicked || !clickResult.workId) failures.push(`${name}: reference card click did not execute`);
    if (!opened.isOpen || opened.hidden !== "false" || !opened.closeVisible) failures.push(`${name}: detail overlay did not open correctly`);
    if (closed.isOpen || closed.hidden !== "true") failures.push(`${name}: detail overlay did not close correctly`);
  }

  console.log(JSON.stringify(results, null, 2));
  if (failures.length) throw new Error(failures.join("\\n"));
  console.log("Reference archive viewport verification passed.");
} finally {
  browser.kill();
}
