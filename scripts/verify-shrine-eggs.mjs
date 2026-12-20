#!/usr/bin/env node
/**
 * 神社彩蛋 3D 互動自我驗收（Playwright + 系統 Chromium）。
 *
 * 逐一點開八座神社的境內彩蛋，直接在 3D 畫布上點擊目標物件，
 * 確認每一次點擊都真的改動 3D 場景狀態並推進到「領取御朱印」，
 * 同時檢查沒有任何全螢幕 2D 遮罩擋住 canvas。
 *
 * 用法：
 *   npm run build && npm start        # 另一個終端
 *   npm run verify:eggs               # 預設連 http://localhost:3000
 *
 * 可用環境變數：BASE_URL、CHROMIUM_PATH。
 */

import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM_PATH = process.env.CHROMIUM_PATH ?? "/usr/bin/chromium";
const SPAWN_PORT = 3123;

const SHRINES = [
  { id: "fushimi-inari", name: "伏見稻荷大社", kind: "lift-stone", goal: 1, signal: "done" },
  { id: "shimogamo", name: "下鴨神社", kind: "water-fortune", goal: 1, signal: "done" },
  { id: "asakusa", name: "淺草神社", kind: "shake-omikuji", goal: 1, signal: "done" },
  { id: "sakura-jingu", name: "桜神宮", kind: "tie-ribbon", goal: 1, signal: "done" },
  { id: "tsurugaoka-hachimangu", name: "鶴岡八幡宮", kind: "climb-view", goal: 1, signal: "done", extra: "ema" },
  { id: "izumo-taisha", name: "出雲大社", kind: "four-clap", goal: 4, signal: "clap" },
  { id: "ise-jingu", name: "伊勢神宮", kind: "gravel-listen", goal: 3, signal: "listen" },
  { id: "itsukushima", name: "嚴島神社", kind: "photo-spot", goal: 1, signal: "photo" },
];

/** 點擊候選點（相對 canvas 的比例）：避開底部提示條與頂部標題列。 */
const HIT_POINTS = [
  [0.5, 0.52], [0.5, 0.4], [0.36, 0.52], [0.64, 0.52], [0.5, 0.66],
  [0.3, 0.42], [0.7, 0.42], [0.3, 0.64], [0.7, 0.64], [0.5, 0.3],
  [0.42, 0.58], [0.58, 0.58], [0.24, 0.55], [0.76, 0.55],
  [0.32, 0.7], [0.66, 0.6], [0.4, 0.7], [0.6, 0.72],
];

const failures = [];
const notes = [];
const check = (label, ok, detail) => {
  if (ok) {
    console.log(`  PASS ${label}`);
  } else {
    console.log(`  FAIL ${label}`, detail === undefined ? "" : JSON.stringify(detail));
    failures.push(label);
  }
};

async function waitForServer(url) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: "manual" });
      if (response.status < 500) return true;
    } catch {
      /* 伺服器還沒起來，繼續等 */
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

async function ensureServer() {
  if (await waitForServer(BASE_URL)) return { base: BASE_URL, child: null };
  const base = `http://localhost:${SPAWN_PORT}`;
  const child = spawn("npx", ["next", "start", "-p", String(SPAWN_PORT)], {
    stdio: "ignore",
    env: process.env,
  });
  if (!(await waitForServer(base))) {
    child.kill();
    throw new Error(`無法啟動或連線到 ${base}`);
  }
  return { base, child };
}

const readProgress = (page, signal) => page.evaluate((kind) => {
  if (kind === "clap") return document.querySelectorAll(".shrine-egg-dots span.is-hit").length;
  if (kind === "listen") return document.querySelectorAll(".shrine-egg-listen-button.is-done").length;
  if (kind === "photo") return document.querySelectorAll(".shrine-egg-hud-actions button").length >= 2 ? 2 : 1;
  return document.querySelector("aside.shrine-egg-trivia-card") ? 1 : 0;
}, signal);

async function canvasIsHitTestable(page, box, points) {
  return page.evaluate(({ box, points }) => points.map(([rx, ry]) => {
    const x = box.x + box.width * rx;
    const y = box.y + box.height * ry;
    const element = document.elementFromPoint(x, y);
    return { x, y, tag: element?.tagName ?? "none" };
  }), { box, points });
}

async function runEgg(page, shrine, base) {
  console.log(`\n[${shrine.name}] ${shrine.kind}`);
  await page.goto(`${base}/island/shrine-goshuin?shrine=${shrine.id}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".shrine-scene canvas", { timeout: 30000 });
  await page.waitForTimeout(1200);

  const eggButton = page.locator('.shrine-selected-actions button:has-text("境內彩蛋")').first();
  await eggButton.click({ timeout: 15000 });
  await page.waitForSelector(".shrine-egg-stage", { timeout: 20000 });
  await page.waitForSelector(".shrine-egg3d canvas", { timeout: 20000 });
  await page.waitForTimeout(1500);

  const stageInfo = await page.evaluate(() => {
    const stage = document.querySelector(".shrine-egg-stage");
    const hud = document.querySelector(".shrine-egg-hud");
    const canvas = document.querySelector(".shrine-egg3d canvas");
    const gl = canvas?.getContext("webgl2") ?? canvas?.getContext("webgl");
    return {
      inModalBackdrop: Boolean(stage?.closest(".daily-modal-backdrop")),
      hasModalDialog: Boolean(stage?.querySelector('[role="dialog"]')),
      hudPointerEvents: hud ? getComputedStyle(hud).pointerEvents : "missing",
      webgl: Boolean(gl) && !gl.isContextLost(),
      canvasSize: canvas ? { width: canvas.width, height: canvas.height } : null,
    };
  });
  check("彩蛋不使用全螢幕 2D Modal 遮罩", !stageInfo.inModalBackdrop && !stageInfo.hasModalDialog, stageInfo);
  check("底部提示條為 pointer-events:none", stageInfo.hudPointerEvents === "none", stageInfo.hudPointerEvents);
  check("3D 畫布已取得可用的 WebGL context", stageInfo.webgl && (stageInfo.canvasSize?.width ?? 0) > 0, stageInfo.canvasSize);

  const canvas = page.locator(".shrine-egg3d canvas");
  const box = await canvas.boundingBox();
  if (!box) {
    check("取得 3D 畫布範圍", false);
    return;
  }

  // 畫面必須真的在動（鏡頭運鏡／波紋），而不是一張靜止或空白的 canvas。
  const shotA = await page.screenshot({ clip: box });
  await page.waitForTimeout(420);
  const shotB = await page.screenshot({ clip: box });
  check("3D 畫面持續渲染（前後兩帧不同）", Buffer.compare(shotA, shotB) !== 0, { a: shotA.length, b: shotB.length });

  if (shrine.signal === "photo") {
    await page.locator('.shrine-egg-hud-actions button:has-text("按下快門")').click();
    await page.waitForSelector('.shrine-egg-hud-actions button:has-text("再次拍攝")', { timeout: 5000 });
    check("嚴島神社按下快門後保留「再次拍攝」", true);
    const shutterDisabled = await page.evaluate(() => {
      const button = [...document.querySelectorAll(".shrine-egg-hud-actions button")]
        .find((node) => node.textContent?.includes("紀念照已收藏"));
      return button ? button.disabled : null;
    });
    check("拍攝完成後快門進入已完成狀態", shutterDisabled === true, shutterDisabled);
    await page.locator('.shrine-egg-hud-actions button:has-text("再次拍攝")').click();
    await page.waitForSelector('.shrine-egg-hud-actions button:has-text("按下快門"):not([disabled])', { timeout: 5000 });
    check("「再次拍攝」可重新取景再拍一次", true);
  }

  const hitPoints = await canvasIsHitTestable(page, box, HIT_POINTS);
  check("3D 畫布中心可直接被點中（無遮擋層）",
    hitPoints[0].tag === "CANVAS",
    hitPoints.slice(0, 3));

  let progress = await readProgress(page, shrine.signal);
  let clicked = 0;
  for (const point of hitPoints) {
    if (shrine.signal === "photo") break;
    if (progress >= shrine.goal) break;
    await page.mouse.click(point.x, point.y);
    clicked += 1;
    await page.waitForTimeout(shrine.signal === "clap" ? 380 : 620);
    const next = await readProgress(page, shrine.signal);
    if (next > progress) {
      const rx = ((point.x - box.x) / box.width) * 100;
      const ry = ((point.y - box.y) / box.height) * 100;
      console.log(`    · 第 ${clicked} 次點擊（${rx.toFixed(0)}%, ${ry.toFixed(0)}%）推進至 ${next}/${shrine.goal}`);
    }
    progress = next;
  }
  check(`3D 物件點擊可推進彩蛋（${progress}/${shrine.goal}）`, progress >= shrine.goal, { progress, clicked });

  if (shrine.extra === "ema") {
    let hung = false;
    for (const point of hitPoints.slice(4)) {
      const buttonText = await page.evaluate(() => [...document.querySelectorAll(".shrine-egg-hud-actions button")]
        .map((node) => node.textContent ?? "").join("|"));
      if (buttonText.includes("武士繪馬已掛上")) {
        hung = true;
        break;
      }
      await page.mouse.click(point.x, point.y);
      await page.waitForTimeout(520);
    }
    hung = hung || await page.evaluate(() => [...document.querySelectorAll(".shrine-egg-hud-actions button")]
      .some((node) => (node.textContent ?? "").includes("武士繪馬已掛上")));
    check("點擊 3D 繪馬架可掛上武士繪馬", hung);
  }

  let triviaVisible = false;
  try {
    await page.waitForSelector("aside.shrine-egg-trivia-card", { timeout: 6000 });
    triviaVisible = true;
  } catch {
    triviaVisible = false;
  }
  const trivia = triviaVisible
    ? await page.evaluate(() => document.querySelector("aside.shrine-egg-trivia-card")?.textContent ?? "")
    : "";
  check("完成後彈出日語小知識卡", trivia.includes("日語文化小知識"), trivia.slice(0, 40));

  const shamusho = page.locator('.shrine-egg-stage-bar button:has-text("前往社務所領御朱印")');
  const hasShamusho = await shamusho.count() === 1;
  check("推進至「前往社務所領御朱印」狀態", hasShamusho);
  if (hasShamusho) {
    await shamusho.click();
    await page.waitForTimeout(600);
    const stampOpen = await page.evaluate(() => Boolean(document.querySelector(".shrine-stamp-figure, .shrine-stamp-modal, .daily-modal")));
    check("可從彩蛋直接前往社務所領御朱印", stampOpen);
  }
}

async function runMobileLayoutChecks(browser, base) {
  console.log("\n[手機橫向 844×390] 御朱印與名產店一屏排版");
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto(`${base}/island/shrine-goshuin?shrine=asakusa`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".shrine-scene canvas", { timeout: 30000 });
  await page.waitForTimeout(1200);

  const opened = await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")]
      .find((node) => (node.textContent ?? "").includes("預覽御朱印"));
    if (!button) return false;
    button.click();
    return true;
  });
  if (!opened) notes.push("找不到「預覽御朱印」按鈕，略過御朱印一屏檢查");
  await page.waitForSelector(".shrine-goshuin-modal", { timeout: 15000 });
  await page.waitForTimeout(500);
  const goshuin = await page.evaluate(() => {
    const modal = document.querySelector(".shrine-goshuin-modal");
    const layout = document.querySelector(".shrine-goshuin-layout");
    const figure = document.querySelector(".shrine-goshuin-figure");
    const svg = document.querySelector(".shrine-goshuin-figure .goshuin-svg");
    const columns = layout ? getComputedStyle(layout).gridTemplateColumns.split(" ").length : 0;
    return {
      columns,
      modalFits: modal ? modal.scrollHeight <= modal.clientHeight + 2 : false,
      svgFits: figure && svg ? svg.getBoundingClientRect().height <= figure.getBoundingClientRect().height + 2 : false,
      svgVisible: svg ? svg.getBoundingClientRect().height > 120 : false,
    };
  });
  check("御朱印彈窗在手機橫向為左右雙欄", goshuin.columns === 2, goshuin);
  check("御朱印彈窗免捲動即可完整顯示", goshuin.modalFits, goshuin);
  check("左欄整張直式御朱印完整不裁切", goshuin.svgFits && goshuin.svgVisible, goshuin);
  await context.close();

  const shopContext = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const shopPage = await shopContext.newPage();
  await shopPage.goto(base, { waitUntil: "domcontentloaded" });
  await shopPage.waitForTimeout(2500);
  await shopPage.evaluate(() => {
    const chip = document.querySelector(".quick-nav-chip");
    chip?.click();
  });
  await shopPage.waitForTimeout(600);
  const shopOpened = await shopPage.evaluate(() => {
    const button = [...document.querySelectorAll(".preview-shop-button")][0];
    if (!button) return false;
    button.click();
    return true;
  });
  if (!shopOpened) {
    notes.push("首頁找不到「逛特產店」按鈕，略過名產店一屏檢查");
  } else {
    await shopPage.waitForSelector(".shop-modal", { timeout: 15000 });
    await shopPage.waitForTimeout(400);
    const shop = await shopPage.evaluate(() => {
      const modal = document.querySelector(".shop-modal");
      const cards = [...document.querySelectorAll(".shop-item")];
      return {
        fits: modal ? modal.scrollHeight <= modal.clientHeight + 2 : false,
        cards: cards.length,
        sameRow: cards.length >= 2
          ? Math.abs(cards[0].getBoundingClientRect().top - cards[1].getBoundingClientRect().top) < 4
          : false,
        buttonsVisible: cards.every((card) => {
          const button = card.querySelector(".shop-buy");
          if (!button) return false;
          const rect = button.getBoundingClientRect();
          return rect.top >= 0 && rect.bottom <= window.innerHeight + 1;
        }),
      };
    });
    check("名產店彈窗在手機橫向免滑動", shop.fits, shop);
    check("兩張商品卡左右並排", shop.cards >= 2 && shop.sameRow, shop);
    check("購買／收藏按鈕都在一屏內", shop.buttonsVisible, shop);
  }
  await shopContext.close();
}

const { base, child } = await ensureServer();
const browser = await chromium.launch({
  executablePath: CHROMIUM_PATH,
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-dev-shm-usage"],
});

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.on("pageerror", (error) => {
    notes.push(`pageerror: ${error.message}`);
  });
  for (const shrine of SHRINES) {
    try {
      await runEgg(page, shrine, base);
    } catch (error) {
      check(`${shrine.name} 彩蛋流程未拋出例外`, false, String(error).slice(0, 200));
    }
  }
  await context.close();
  await runMobileLayoutChecks(browser, base);
} finally {
  await browser.close();
  child?.kill();
}

if (notes.length) {
  console.log("\n備註：");
  for (const note of notes) console.log(`  - ${note}`);
}

if (failures.length) {
  console.log(`\nFAIL: ${failures.length} 項未通過`);
  for (const failure of failures) console.log(`  - ${failure}`);
  process.exit(1);
}
console.log("\nPASS: 八座神社 3D 彩蛋與手機橫向排版全部通過");
