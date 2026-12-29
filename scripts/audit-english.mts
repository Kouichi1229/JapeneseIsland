/**
 * English-mode DOM audit (development tool, not shipped in the app bundle).
 *
 * Opens the built app in Chromium, switches to English with `?lang=en`, walks
 * every island's reachable screens and dialog states, harvests DOM text, and
 * reports Han characters that are not Japanese learning content. Also captures
 * desktop and mobile-landscape screenshots with an index.
 *
 * Usage:
 *   npm run build
 *   npm run audit:english                       # spawns `next start` if needed
 *   npm run audit:english -- --base-url=http://localhost:3000
 *   npm run audit:english -- --only=home,kana-island --viewports=desktop
 *   npm run audit:english -- --list             # print the plan only
 *
 * Options (all optional):
 *   --base-url=<url>      default AUDIT_BASE_URL or http://localhost:3000
 *   --out=<dir>           default artifacts/english-audit
 *   --only=<a,b>          run routes whose id/label contains any value
 *   --viewports=<a,b>     desktop,mobile-landscape (default both)
 *   --chromium=<path>     default CHROMIUM_PATH or a system Chromium
 *   --timeout=<ms>        per navigation timeout (default 30000)
 *   --allow=<text>        extra confirmed-decorative label (repeatable)
 *   --full-page           capture full-page screenshots instead of the viewport
 *   --no-screenshots      skip PNG capture (index will be empty)
 *   --fail-on-residue     exit 1 when any residue is found
 *   --headful             show the browser window
 *   --list                print the planned routes/states and exit
 *
 * Whitelist: text with kana, elements marked `lang="ja"` / `data-japanese` /
 * `.font-jp`, and the 朱／印 seal decorations are intentional Japanese content.
 *
 * Coverage: only states with a stable DOM entry point are automated. Everything
 * else is listed under "未覆蓋狀態"; this tool never claims full coverage.
 *
 * Output: report.md, residuals.json, uncovered-states.md, screenshot-index.md,
 * screenshot-index.json and screenshots/<viewport>/<route>--<state>.png.
 */

import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright-core';
import { HAN_PATTERN, residualText } from './audit-english/rules';
import {
  LANGUAGE_SWITCHER_SELECTOR,
  STATIC_UNCOVERED_STATES,
  buildAuditPlan,
  type AuditRoute,
  type AuditState,
  type ViewportId,
} from './audit-english/plan';
import { collectTextSamples, collectVisibleDialogs, waitForSettled } from './audit-english/scan';
import {
  renderReport,
  renderScreenshotIndex,
  renderUncoveredFile,
} from './audit-english/report';
import type {
  AuditResult,
  ResidualRecord,
  ScreenshotEntry,
  SkippedState,
} from './audit-english/types';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SPAWN_PORT = '3127';

interface Options {
  baseUrl: string;
  outDir: string;
  only: string[];
  viewports: ViewportId[];
  chromiumPath: string | null;
  timeoutMs: number;
  allow: Set<string>;
  fullPage: boolean;
  screenshots: boolean;
  failOnResidue: boolean;
  headful: boolean;
  list: boolean;
}

interface ViewportConfig {
  width: number;
  height: number;
  options: { hasTouch: boolean; isMobile: boolean; deviceScaleFactor: number };
}

const VIEWPORTS: Record<ViewportId, ViewportConfig> = {
  desktop: {
    width: 1440,
    height: 900,
    options: { hasTouch: false, isMobile: false, deviceScaleFactor: 1 },
  },
  'mobile-landscape': {
    width: 844,
    height: 390,
    options: { hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  },
};

const ALL_VIEWPORT_IDS = Object.keys(VIEWPORTS) as ViewportId[];

function parseArgs(argv: string[]): Options {
  const options: Options = {
    baseUrl: process.env.AUDIT_BASE_URL ?? 'http://localhost:3000',
    outDir: join(ROOT, 'artifacts', 'english-audit'),
    only: [],
    viewports: [...ALL_VIEWPORT_IDS],
    chromiumPath: process.env.CHROMIUM_PATH ?? findChromium(),
    timeoutMs: 30000,
    allow: new Set(),
    fullPage: false,
    screenshots: true,
    failOnResidue: false,
    headful: false,
    list: false,
  };

  for (const argument of argv) {
    if (argument === '--no-screenshots') options.screenshots = false;
    else if (argument === '--fail-on-residue') options.failOnResidue = true;
    else if (argument === '--full-page') options.fullPage = true;
    else if (argument === '--headful') options.headful = true;
    else if (argument === '--list') options.list = true;
    else if (argument.startsWith('--base-url=')) options.baseUrl = argument.slice('--base-url='.length);
    else if (argument.startsWith('--out=')) options.outDir = resolve(process.cwd(), argument.slice('--out='.length));
    else if (argument.startsWith('--only=')) options.only.push(...splitList(argument.slice('--only='.length)));
    else if (argument.startsWith('--viewports=')) options.viewports = parseViewports(argument.slice('--viewports='.length));
    else if (argument.startsWith('--chromium=')) options.chromiumPath = argument.slice('--chromium='.length);
    else if (argument.startsWith('--timeout=')) options.timeoutMs = Number(argument.slice('--timeout='.length)) || options.timeoutMs;
    else if (argument.startsWith('--allow=')) options.allow.add(argument.slice('--allow='.length));
    else if (argument === '--help' || argument === '-h') {
      console.log('See the header of scripts/audit-english.mts for usage.');
      process.exit(0);
    } else {
      throw new Error(`未知參數：${argument}`);
    }
  }

  if (!options.chromiumPath) {
    throw new Error('找不到 Chromium，請設定 CHROMIUM_PATH 或使用 --chromium=<path>。');
  }
  return options;
}

function splitList(value: string): string[] {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

function parseViewports(value: string): ViewportId[] {
  const parsed = splitList(value);
  const invalid = parsed.filter((item) => !ALL_VIEWPORT_IDS.includes(item as ViewportId));
  if (invalid.length) throw new Error(`未知視埠：${invalid.join(', ')}`);
  return parsed as ViewportId[];
}

function findChromium(): string | null {
  const candidates = [
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
  ];
  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

async function waitForServer(baseUrl: string, attempts = 40): Promise<boolean> {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(baseUrl, { redirect: 'manual' });
      if (response.status < 500) return true;
    } catch {
      /* Server is still starting. */
    }
    await sleep(500);
  }
  return false;
}

async function ensureServer(baseUrl: string): Promise<ChildProcess | null> {
  if (await waitForServer(baseUrl)) return null;
  if (!existsSync(join(ROOT, '.next', 'BUILD_ID'))) {
    throw new Error('找不到 .next 建置產物，請先執行 npm run build。');
  }
  const port = new URL(baseUrl).port || SPAWN_PORT;
  console.log(`[audit-english] BASE_URL 無回應，啟動 next start -p ${port}…`);
  const child = spawn('npx', ['next', 'start', '-p', port], {
    cwd: ROOT,
    stdio: 'ignore',
    env: process.env,
  });
  if (!(await waitForServer(baseUrl, 60))) {
    child.kill();
    throw new Error(`無法啟動或連線到 ${baseUrl}`);
  }
  return child;
}

function withLang(path: string): string {
  const url = new URL(path, 'http://audit.invalid');
  url.searchParams.set('lang', 'en');
  return `${url.pathname}${url.search}${url.hash}`;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message.replace(/\s+/g, ' ').slice(0, 240) : String(error);
}

async function isEnglish(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.dataset.locale === 'en' || document.documentElement.lang === 'en',
  );
}

/** Navigate in English mode. Returns an error message when English cannot be forced. */
async function openEnglish(page: Page, path: string, options: Options): Promise<string | null> {
  const url = new URL(withLang(path), options.baseUrl).toString();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: options.timeoutMs });
  try {
    await page.waitForFunction(
      () => document.documentElement.dataset.locale === 'en' || document.documentElement.lang === 'en',
      null,
      { timeout: Math.min(options.timeoutMs, 8000) },
    );
  } catch {
    /* Fall back to the language switcher below. */
  }
  if (!(await isEnglish(page))) {
    const switcher = page.locator(LANGUAGE_SWITCHER_SELECTOR).first();
    if ((await switcher.count()) > 0 && (await switcher.isVisible().catch(() => false))) {
      await switcher.click({ timeout: 3000 }).catch(() => undefined);
      await page.waitForTimeout(400);
    }
  }
  return (await isEnglish(page)) ? null : '無法切換到英文模式（html lang／data-locale 不是 en）';
}

/**
 * Close the first-visit planner only. Pressing Escape or dismissing arbitrary
 * dialogs would also close the deep-linked modal a state wants to capture.
 */
async function dismissFirstVisitOverlays(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const skip = page.locator('.onboarding-skip').first();
    if ((await skip.count()) === 0) return;
    if (!(await skip.isVisible().catch(() => false))) return;
    await skip.click({ force: true, timeout: 3000 }).catch(() => undefined);
    await page.waitForTimeout(250);
  }
}

interface StateRunResult {
  ok: boolean;
  reason?: string;
}

async function runState(
  page: Page,
  route: AuditRoute,
  state: AuditState,
  viewport: ViewportId,
  options: Options,
): Promise<StateRunResult> {
  const loadError = await openEnglish(page, state.path ?? route.path, options);
  if (loadError) return { ok: false, reason: loadError };

  if (!state.keepOverlays) await dismissFirstVisitOverlays(page);

  const ready = state.ready ?? route.ready;
  if (ready?.selector) {
    await page.waitForSelector(ready.selector, { state: 'visible', timeout: 10000 }).catch(() => undefined);
  }
  if (ready?.gone) {
    await page
      .waitForFunction((selector: string) => !document.querySelector(selector), ready.gone, { timeout: 15000 })
      .catch(() => undefined);
  }
  await page.waitForTimeout(ready?.settleMs ?? 400);

  // Continuous CSS animations make Playwright's stability check time out and
  // add noise to screenshots; freeze them for the audit only.
  await page
    .addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;}' })
    .catch(() => undefined);

  for (const step of state.steps ?? []) {
    const selector = step.click
      ? typeof step.click === 'string'
        ? step.click
        : step.click[viewport === 'desktop' ? 'desktop' : 'mobile']
      : null;

    if (selector) {
      const target = page.locator(selector).first();
      const visible = (await target.count()) > 0 && (await target.isVisible().catch(() => false));
      if (!visible) {
        if (step.optional) continue;
        return { ok: false, reason: `找不到可點擊元素 ${selector}` };
      }
      // Software-rendered WebGL keeps the main thread busy and Playwright's
      // mouse dispatch can time out (or double-dispatch) even on a clickable
      // element. A DOM click still runs the React handler deterministically.
      try {
        await target.evaluate((element) => (element as HTMLElement).click());
      } catch (domError) {
        try {
          await target.click({ timeout: 4000 });
        } catch (clickError) {
          if (step.optional) continue;
          return {
            ok: false,
            reason: `點擊 ${selector} 失敗：${errorMessage(domError)}／${errorMessage(clickError)}`,
          };
        }
      }
    }

    if (step.waitFor) {
      try {
        await page.waitForSelector(step.waitFor, { state: 'visible', timeout: 5000 });
      } catch {
        return {
          ok: false,
          reason: `等不到 ${step.waitFor}${selector ? `（點擊 ${selector} 後）` : ''}`,
        };
      }
    }
    await page.waitForTimeout(step.settleMs ?? 400);
  }

  await waitForSettled(page);
  return { ok: true };
}

function recordsFromSamples(
  route: AuditRoute,
  state: AuditState,
  viewport: ViewportId,
  samples: Awaited<ReturnType<typeof collectTextSamples>>['samples'],
  allow: ReadonlySet<string>,
): ResidualRecord[] {
  const records = new Map<string, ResidualRecord>();
  for (const sample of samples) {
    const text = residualText(sample.text, {
      japaneseAncestor: sample.japaneseAncestor,
      extraAllowlist: allow,
    });
    if (!text) continue;
    const key = `${sample.source}\u0000${text}`;
    const existing = records.get(key);
    if (existing) {
      existing.occurrences += 1;
      if (existing.selectors.length < 3 && !existing.selectors.includes(sample.selector)) {
        existing.selectors.push(sample.selector);
      }
      existing.inDialog = existing.inDialog || sample.inDialog;
      continue;
    }
    records.set(key, {
      routeId: route.id,
      routeLabel: route.label,
      stateId: state.id,
      stateLabel: state.label,
      viewport,
      source: sample.source,
      text,
      occurrences: 1,
      selectors: [sample.selector],
      inDialog: sample.inDialog,
    });
  }
  return [...records.values()];
}

function selectedRoutes(routes: AuditRoute[], only: string[]): AuditRoute[] {
  if (only.length === 0) return routes;
  return routes.filter((route) =>
    only.some((needle) => route.id.includes(needle) || route.label.includes(needle)),
  );
}

function statesForViewport(route: AuditRoute, viewport: ViewportId): AuditState[] {
  return route.states.filter((state) => !state.viewports || state.viewports.includes(viewport));
}

function printPlan(routes: AuditRoute[], options: Options): void {
  for (const route of routes) {
    console.log(`${route.id}  ${route.label}  ${route.path}`);
    for (const state of route.states) {
      const scopes = state.viewports ? state.viewports.join(',') : 'all';
      console.log(`  - ${state.id.padEnd(26)} ${state.label}  [${scopes}]`);
    }
  }
  console.log(`\n${routes.length} routes, ${options.viewports.join(' + ')}`);
}

async function auditViewport(
  browser: Browser,
  viewport: ViewportId,
  routes: AuditRoute[],
  options: Options,
  result: {
    residuals: ResidualRecord[];
    screenshots: ScreenshotEntry[];
    skipped: SkippedState[];
    captured: number;
  },
): Promise<void> {
  const config = VIEWPORTS[viewport];
  const context = await browser.newContext({
    viewport: { width: config.width, height: config.height },
    ...config.options,
  });
  // tsx/esbuild injects `__name(...)` into transpiled closures; the helper must
  // exist inside the page or every page.evaluate() callback throws.
  await context.addInitScript('globalThis.__name = globalThis.__name || ((target) => target);');
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  page.on('pageerror', (error) => {
    console.warn(`[audit-english] ${viewport} pageerror: ${errorMessage(error)}`);
  });

  // Start from a clean save so the audit is reproducible and the first-visit
  // planner appears every run.
  await page.goto(new URL(withLang('/'), options.baseUrl).toString(), {
    waitUntil: 'domcontentloaded',
    timeout: options.timeoutMs,
  });
  await page.evaluate(() => window.localStorage.clear()).catch(() => undefined);

  for (const route of routes) {
    for (const state of statesForViewport(route, viewport)) {
      // Every state starts from a first-visit save so gated dialogs (planner,
      // unlocks, shop wallet) render the same way on every run.
      await page.evaluate(() => window.localStorage.clear()).catch(() => undefined);
      const run = await runState(page, route, state, viewport, options);
      if (!run.ok) {
        const reason = run.reason ?? '未知錯誤';
        console.log(`[audit-english] SKIP ${viewport} ${route.id}/${state.id}: ${reason}`);
        result.skipped.push({
          routeId: route.id,
          routeLabel: route.label,
          stateId: state.id,
          stateLabel: state.label,
          viewport,
          reason,
        });
        continue;
      }

      const collected = await collectTextSamples(page, HAN_PATTERN.source);
      if (collected.truncated) {
        console.warn(`[audit-english] 樣本過多已截斷：${route.id}/${state.id} (${viewport})`);
      }
      const records = recordsFromSamples(route, state, viewport, collected.samples, options.allow);
      result.residuals.push(...records);

      let file = '';
      if (options.screenshots) {
        const relative = join('screenshots', viewport, `${route.id}--${state.id}.png`);
        const absolute = join(options.outDir, relative);
        await mkdir(dirname(absolute), { recursive: true });
        try {
          await page.screenshot({
            path: absolute,
            fullPage: options.fullPage,
            animations: 'disabled',
            timeout: options.timeoutMs,
          });
          file = relative;
        } catch (error) {
          console.warn(`[audit-english] 截圖失敗 ${route.id}/${state.id}: ${errorMessage(error)}`);
        }
      }

      const dialogs = await collectVisibleDialogs(page).catch(() => [] as string[]);
      result.screenshots.push({
        routeId: route.id,
        routeLabel: route.label,
        stateId: state.id,
        stateLabel: state.label,
        viewport,
        file,
        width: config.width,
        height: config.height,
        dialogs,
        residualCount: records.reduce((sum, record) => sum + record.occurrences, 0),
      });
      result.captured += 1;
      console.log(
        `[audit-english] OK   ${viewport} ${route.id}/${state.id}  residual ${records.length}`,
      );
    }
  }

  await context.close();
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const allRoutes = buildAuditPlan();
  const routes = selectedRoutes(allRoutes, options.only);
  if (routes.length === 0) throw new Error(`--only 沒有符合的路線：${options.only.join(',')}`);
  if (options.list) {
    printPlan(routes, options);
    return;
  }

  const plannedStates = routes.reduce(
    (sum, route) => sum + options.viewports.reduce(
      (routeSum, viewport) => routeSum + statesForViewport(route, viewport).length,
      0,
    ),
    0,
  );
  console.log(
    `[audit-english] ${routes.length} routes / ${plannedStates} states / ${options.viewports.join(' + ')}`,
  );

  const server = await ensureServer(options.baseUrl);
  let browser: Browser | null = null;
  try {
    browser = await chromium.launch({
      executablePath: options.chromiumPath ?? undefined,
      headless: !options.headful,
      args: [
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--use-gl=swiftshader',
        '--enable-unsafe-swiftshader',
        '--disable-gpu-sandbox',
      ],
    });

    const collected = {
      residuals: [] as ResidualRecord[],
      screenshots: [] as ScreenshotEntry[],
      skipped: [] as SkippedState[],
      captured: 0,
    };
    for (const viewport of options.viewports) {
      await auditViewport(browser, viewport, routes, options, collected);
    }

    const result: AuditResult = {
      generatedAt: new Date().toISOString(),
      baseUrl: options.baseUrl,
      outDir: options.outDir,
      viewports: options.viewports.map((viewport) => ({
        id: viewport,
        width: VIEWPORTS[viewport].width,
        height: VIEWPORTS[viewport].height,
      })),
      plannedStates,
      capturedStates: collected.captured,
      residuals: collected.residuals,
      screenshots: collected.screenshots,
      skipped: collected.skipped,
      staticUncovered: STATIC_UNCOVERED_STATES,
      extraAllowlist: [...options.allow],
    };

    await mkdir(options.outDir, { recursive: true });
    await writeFile(join(options.outDir, 'report.md'), renderReport(result), 'utf8');
    await writeFile(join(options.outDir, 'uncovered-states.md'), renderUncoveredFile(result), 'utf8');
    await writeFile(join(options.outDir, 'screenshot-index.md'), renderScreenshotIndex(result), 'utf8');
    await writeFile(
      join(options.outDir, 'screenshot-index.json'),
      `${JSON.stringify(result.screenshots, null, 2)}\n`,
      'utf8',
    );
    await writeFile(join(options.outDir, 'residuals.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8');

    const unique = new Set(result.residuals.map((record) => record.text)).size;
    const visibleUnique = new Set(
      result.residuals
        .filter((record) => record.source === 'text' || record.source === 'document-title')
        .map((record) => record.text),
    ).size;
    console.log('');
    console.log(`[audit-english] 狀態 ${result.capturedStates}/${plannedStates} 成功，${result.skipped.length} 個執行時失敗`);
    console.log(`[audit-english] 殘留去重 ${unique} 筆（可見文字 ${visibleUnique}、屬性 ${unique - visibleUnique}）`);
    console.log(`[audit-english] 未自動開啟狀態 ${STATIC_UNCOVERED_STATES.length} 個＋執行時失敗 ${result.skipped.length} 個`);
    console.log(`[audit-english] 報告：${join(options.outDir, 'report.md')}`);
    console.log(`[audit-english] 截圖索引：${join(options.outDir, 'screenshot-index.md')}（${result.screenshots.length} 張）`);
    console.log('[audit-english] 僅涵蓋可自動開啟的狀態，不代表全站全覆蓋。');

    if (options.failOnResidue && result.residuals.length > 0) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    if (server) server.kill();
  }
}

main().catch((error: unknown) => {
  console.error(`[audit-english] 失敗：${errorMessage(error)}`);
  process.exitCode = 1;
});
