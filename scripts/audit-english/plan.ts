/**
 * English-mode audit route/state plan.
 *
 * Every entry is a page plus the UI states the script can reach with a stable
 * DOM selector. States that need pointer interaction inside WebGL, sequential
 * quiz answering or unlock codes are not listed here; they are reported as
 * uncovered instead (see `STATIC_UNCOVERED_STATES`), so the audit never claims
 * full coverage.
 */

import { islands } from '../../src/data/islands';
import { findIslandShop } from '../../src/data/islandShops';

export type ViewportId = 'desktop' | 'mobile-landscape';

export interface ClickTarget {
  desktop: string;
  mobile: string;
}

export interface AuditStep {
  /** CSS selector, or one selector per viewport. Omit for a pure wait step. */
  click?: string | ClickTarget;
  /** Optional step: a missing target does not fail the state. */
  optional?: boolean;
  /** Wait for this selector after clicking. */
  waitFor?: string;
  settleMs?: number;
}

export interface AuditState {
  id: string;
  label: string;
  /** Overrides the route path (used for deep links such as `?customize=1`). */
  path?: string;
  /** Waits applied right after navigation, before any click. */
  ready?: { selector?: string; gone?: string; settleMs?: number };
  steps?: AuditStep[];
  viewports?: readonly ViewportId[];
  /** Keep dialogs that auto-open on the first visit instead of dismissing them. */
  keepOverlays?: boolean;
  note?: string;
}

export interface AuditRoute {
  id: string;
  label: string;
  path: string;
  states: AuditState[];
  /** Default ready wait for every state on this route. */
  ready?: AuditState['ready'];
  note?: string;
}

export interface UncoveredState {
  scope: string;
  label: string;
  reason: string;
}

/** The 14 grammar/quiz islands that share `IslandPage` / `IslandLandscapeView`. */
const QUIZ_ISLAND_IDS = new Set([
  'kana-island',
  'particle-island',
  'verb-island',
  'adjective-island',
  'reason-island',
  'contrast-island',
  'time-island',
  'condition-island',
  'conjecture-island',
  'extent-island',
  'voice-island',
  'onomatopoeia-island',
  'keigo-island',
  'n1-challenge-island',
]);

const CULTURE_ISLAND_IDS = new Set(['japan-geography', 'shrine-goshuin', 'traditional-crafts']);

const desktopTab = (index: number) => `.island-tabs button:nth-of-type(${index})`;
const mobileTab = (index: number) => `.island-ls-tabs button:nth-of-type(${index})`;
const tab = (desktopIndex: number, mobileIndex: number): ClickTarget => ({
  desktop: desktopTab(desktopIndex),
  mobile: mobileTab(mobileIndex),
});

const LANGUAGE_SWITCHER = '[data-language-switcher] button:nth-of-type(2)';

const HOME_STATES: AuditState[] = [
  {
    id: 'world-map',
    label: '世界地圖（預設畫面）',
    note: '自動開啟的新手導覽會先關閉，只擷取地圖本體。',
    ready: { gone: '.world-map-boot', settleMs: 800 },
  },
  {
    id: 'welcome-planner',
    label: '首次導覽彈窗（自動開啟）',
    keepOverlays: true,
    ready: { gone: '.world-map-boot', selector: '#onboarding-title', settleMs: 500 },
  },
  {
    id: 'tour-dialog',
    label: '玩法導覽彈窗',
    steps: [{ click: { desktop: '.onboarding-button', mobile: '' }, waitFor: '#onboarding-title' }],
    viewports: ['desktop'],
  },
  {
    id: 'changelog-dialog',
    label: '更新日誌彈窗',
    steps: [{ click: { desktop: '.world-changelog-button', mobile: '' }, waitFor: '[role="dialog"]' }],
    viewports: ['desktop'],
  },
  {
    id: 'portal-dialog',
    label: '群島傳送門彈窗',
    steps: [{ click: { desktop: '.portal-hud-button', mobile: '' }, waitFor: '[role="dialog"]' }],
    viewports: ['desktop'],
  },
  {
    id: 'daily-treasure-dialog',
    label: '今日漂流瓶彈窗',
    steps: [{ click: { desktop: '.passport-daily-button', mobile: '' }, waitFor: '[role="dialog"]' }],
    viewports: ['desktop'],
  },
  {
    id: 'stamp-book-dialog',
    label: '觀光手冊彈窗',
    steps: [
      {
        click: { desktop: '.passport-actions button:nth-of-type(4)', mobile: '' },
        waitFor: '[role="dialog"]',
      },
    ],
    viewports: ['desktop'],
  },
  {
    id: 'customizer-dialog',
    label: '裝扮小人彈窗（?customize=1 深連結）',
    path: '/?customize=1',
    steps: [{ waitFor: '[role="dialog"]', settleMs: 600 }],
  },
  {
    id: 'home-shop-dialog',
    label: '名產店彈窗（?shop=kana-island 深連結）',
    path: '/?shop=kana-island',
    steps: [{ waitFor: '[role="dialog"]', settleMs: 600 }],
  },
  {
    id: 'landscape-menu',
    label: '手機橫式遊戲選單',
    steps: [{ click: '.landscape-menu-toggle', waitFor: '#landscape-menu-dialog' }],
    viewports: ['mobile-landscape'],
  },
  {
    id: 'landscape-menu-customizer',
    label: '手機橫式選單 → 裝扮小人',
    steps: [
      { click: '.landscape-menu-toggle', waitFor: '#landscape-menu-dialog' },
      { click: '.landscape-menu-actions button:nth-of-type(1)', waitFor: '[role="dialog"]' },
    ],
    viewports: ['mobile-landscape'],
  },
  {
    id: 'landscape-menu-changelog',
    label: '手機橫式選單 → 更新日誌',
    steps: [
      { click: '.landscape-menu-toggle', waitFor: '#landscape-menu-dialog' },
      { click: '.landscape-menu-chips button:nth-of-type(4)', waitFor: '[role="dialog"]' },
    ],
    viewports: ['mobile-landscape'],
  },
  {
    id: 'landscape-menu-tour',
    label: '手機橫式選單 → 玩法導覽',
    steps: [
      { click: '.landscape-menu-toggle', waitFor: '#landscape-menu-dialog' },
      { click: '.landscape-menu-actions button:nth-of-type(4)', waitFor: '#onboarding-title' },
    ],
    viewports: ['mobile-landscape'],
  },
];

function islandStates(islandId: string, hasShop: boolean): AuditState[] {
  const states: AuditState[] = [
    {
      id: 'main',
      label: QUIZ_ISLAND_IDS.has(islandId)
        ? '主要畫面：句型字卡／教學區'
        : CULTURE_ISLAND_IDS.has(islandId)
          ? '主要畫面：文化島首頁'
          : '主要畫面：島嶼首頁',
    },
  ];

  if (QUIZ_ISLAND_IDS.has(islandId)) {
    states.push(
      { id: 'quiz', label: '實戰隨堂測驗（初始卡片）', steps: [{ click: tab(2, 2) }] },
      {
        id: 'grammar-challenge',
        label: '句型快速挑戰／蓋章',
        steps: [
          {
            click: {
              desktop: '.challenge-stamp-button',
              mobile: '.lgc-challenge-button',
            },
          },
        ],
      },
    );
  }

  if (hasShop && islandId !== 'okinawa-island') {
    states.push({
      id: 'island-shop',
      label: '島嶼名產店彈窗',
      steps: [
        {
          click: {
            desktop: '.preview-shop-button',
            mobile: '.island-ls-toolbar .island-ls-tool-button:not(.island-ls-directory-toggle)',
          },
          waitFor: '[role="dialog"]',
        },
      ],
    });
  }

  switch (islandId) {
    case 'verb-island':
      states.push(
        { id: 'karuta', label: '歌牌道場', steps: [{ click: tab(3, 5) }] },
        {
          id: 'paper-plane',
          label: '紙飛機靶場（手機橫式分頁）',
          steps: [{ click: mobileTab(4) }],
          viewports: ['mobile-landscape'],
        },
      );
      break;
    case 'particle-island':
      states.push({ id: 'particle-game', label: '助詞小遊戲', steps: [{ click: tab(3, 3) }] });
      break;
    case 'n1-challenge-island':
      states.push({ id: 'openjlpt', label: 'OpenJLPT 文法題庫', steps: [{ click: tab(3, 3) }] });
      break;
    case 'kana-island':
      states.push(
        {
          id: 'kana-chart',
          label: '五十音總表（手機橫式分頁）',
          steps: [{ click: mobileTab(3) }],
          viewports: ['mobile-landscape'],
        },
        {
          id: 'kana-practice',
          label: '字帖練習（手機橫式分頁）',
          steps: [{ click: mobileTab(4) }],
          viewports: ['mobile-landscape'],
        },
      );
      break;
    case 'japan-geography':
      states.push(
        {
          id: 'map-quiz',
          label: '地圖測驗彈窗',
          steps: [{
            click: {
              desktop: '.geo-challenge-launchers .geo-launch-button:nth-of-type(1)',
              mobile: '.geo-ls-modes button:nth-of-type(1)',
            },
            waitFor: '[role="dialog"]',
          }],
        },
        {
          id: 'question-quiz',
          label: '問答測驗彈窗',
          steps: [{
            click: {
              desktop: '.geo-challenge-launchers .geo-launch-button:nth-of-type(2)',
              mobile: '.geo-ls-modes button:nth-of-type(2)',
            },
            waitFor: '[role="dialog"]',
          }],
        },
        {
          id: 'silhouette-quiz',
          label: '剪影測驗彈窗',
          steps: [{
            click: {
              desktop: '.geo-challenge-launchers .geo-launch-button:nth-of-type(3)',
              mobile: '.geo-ls-modes button:nth-of-type(3)',
            },
            waitFor: '[role="dialog"]',
          }],
        },
      );
      break;
    case 'shrine-goshuin':
      states.push(
        {
          id: 'omamori-shop',
          label: '社務所御守授與處彈窗',
          steps: [{ click: '.shrine-quick-actions button:nth-of-type(1)', waitFor: '[role="dialog"]' }],
          viewports: ['desktop'],
        },
        {
          id: 'ema-wish',
          label: '繪馬掛所許願彈窗',
          steps: [{ click: '.shrine-quick-actions button:nth-of-type(2)', waitFor: '[role="dialog"]' }],
          viewports: ['desktop'],
        },
      );
      break;
    case 'okinawa-island':
      states.push({
        id: 'header-expanded',
        label: '沖繩島標題列展開',
        steps: [{ click: '.okinawa-collapse-toggle', optional: true }],
      });
      break;
    default:
      break;
  }

  return states;
}

const ISLAND_READY_SELECTOR: Record<string, string> = {
  'japan-geography': '.geo-island-page',
  'shrine-goshuin': '.shrine-island-page',
  'traditional-crafts': '.crafts-island-page',
  'okinawa-island': '.okinawa-page',
};

function buildIslandRoutes(): AuditRoute[] {
  return islands.map((island) => ({
    id: island.id,
    label: island.name,
    path: `/island/${island.id}`,
    states: islandStates(island.id, Boolean(findIslandShop(island.id))),
    ready: { selector: ISLAND_READY_SELECTOR[island.id] ?? 'main', settleMs: 800 },
    note: '2D 島嶼學習頁；3D 觀光漫遊與島內景點彈窗另列未覆蓋。',
  }));
}

const PAGE_ROUTES: AuditRoute[] = [
  {
    id: 'home',
    label: '世界地圖首頁',
    path: '/',
    states: HOME_STATES,
    ready: { gone: '.world-map-boot', settleMs: 600 },
  },
  {
    id: 'progress',
    label: '學習進度頁',
    path: '/progress',
    states: [{ id: 'main', label: '學習進度總覽' }],
    ready: { selector: 'main', settleMs: 500 },
  },
  {
    id: 'review',
    label: '錯題複習頁',
    path: '/review',
    states: [{ id: 'main', label: '錯題複習總覽' }],
    ready: { selector: 'main', settleMs: 500 },
  },
  {
    id: 'vocab-rpg',
    label: '單字冒險島（獨立路由）',
    path: '/vocab-rpg',
    states: [{ id: 'main', label: '單字冒險首頁' }],
    ready: { selector: 'main', settleMs: 1000 },
  },
];

export function buildAuditPlan(): AuditRoute[] {
  return [...PAGE_ROUTES, ...buildIslandRoutes()];
}

/** Re-exported for the language-switch fallback in the runner. */
export const LANGUAGE_SWITCHER_SELECTOR = LANGUAGE_SWITCHER;

/**
 * States the runner cannot open reliably. They are printed in the report and
 * in the PR, so a short residual list is never mistaken for full coverage.
 */
export const STATIC_UNCOVERED_STATES: readonly UncoveredState[] = [
  {
    scope: 'home',
    label: '世界地圖 3D 觀光漫遊（登島步行、島嶼熱點、NPC 對話）',
    reason: '需要在 WebGL 場景內點擊／拖曳移動，沒有穩定的 DOM 入口。',
  },
  {
    scope: 'home',
    label: '新手導覽的後續步驟與推薦結果',
    reason: '只擷取自動開啟的第一步；後續要逐題作答，未自動化。',
  },
  {
    scope: 'home',
    label: '今日漂流瓶領取後的獎勵動畫、群島傳送門各島卡片內頁',
    reason: '只擷取彈窗第一屏，領取與卡片內頁需連續操作。',
  },
  {
    scope: 'home',
    label: '主題切換器、支持我們、安裝提示等次要彈窗',
    reason: '入口為圖示按鈕或瀏覽器安裝事件，未列入自動巡檢。',
  },
  {
    scope: 'island',
    label: '所有島嶼的 3D 觀光漫遊場景與島內景點彈窗',
    reason: '與 2D 學習頁是不同畫面，需在 Canvas 內點擊景點。',
  },
  {
    scope: 'island',
    label: '測驗作答後狀態（答對／答錯、翻面詳解、連勝解鎖動畫）',
    reason: '只擷取初始卡片，回答會改變存檔進度，未自動化。',
  },
  {
    scope: 'island',
    label: '文法卡翻面、例句發音播放與遮字揭曉狀態',
    reason: '需要逐張卡片互動與音訊播放。',
  },
  {
    scope: 'island',
    label: '名產店購買確認、金幣不足與已購買狀態',
    reason: '只開啟商店首屏，未進行購買交易。',
  },
  {
    scope: 'karaoke-island',
    label: 'Disco 舞廳、卡拉 OK 遊玩與 /karaoke-calibrate 麥克風校正',
    reason: '需要麥克風權限與音訊輸入，且入口在 3D 步行場景中。',
  },
  {
    scope: 'photogenic-canal-island',
    label: '秘境解鎖動畫與四季運河漫遊',
    reason: '需要先完成解鎖條件，再進入 3D 步行情景。',
  },
  {
    scope: 'love-island',
    label: '心動劇場、角色對話、換裝舞台與解鎖碼流程',
    reason: '主畫面是 3D 沙盒，且需要站長碼或既存存檔解鎖。',
  },
  {
    scope: 'vocab-rpg-island',
    label: '單字冒險戰鬥回合、茶屋與 3D 戰場畫面',
    reason: '戰鬥需連續點擊與作答，且大量文字繪製在 Canvas 中。',
  },
  {
    scope: 'okinawa-island',
    label: 'ゆいレール乘車、接駁巴士、車內廣播條、導覽雷達與路人問候',
    reason: '島嶼需站長碼解鎖，乘車與問候是 3D 場景內連續互動。',
  },
  {
    scope: 'okinawa-island',
    label: '書本內頁的名產店',
    reason: '入口在書本翻頁流程內，需解鎖後連續操作，沒有獨立 DOM 入口。',
  },
  {
    scope: 'shrine-goshuin',
    label: '各神社參拜流程（手水、二禮二拍手、御朱印蓋章）與境內彩蛋',
    reason: '參拜流程需在 3D 場景中逐步點擊，彩蛋有隨機與計時要素。',
  },
  {
    scope: 'shrine-goshuin',
    label: '手機橫式的御守授與處與繪馬掛所',
    reason: '手機版這兩個入口只存在於 3D 場景熱點，DOM 快選列只有御朱印；桌機版已自動開啟。',
  },
  {
    scope: 'japan-geography',
    label: '都道府縣資訊卡與 3D 地圖標記點擊',
    reason: '資訊卡由 3D 地圖標記開啟，無穩定 DOM 入口。',
  },
  {
    scope: 'traditional-crafts',
    label: '藍染／和菓子／抹茶工坊實作流程',
    reason: '要先在 3D 舞台選工坊，再逐步完成手作步驟。',
  },
  {
    scope: 'canvas',
    label: '3D 場景內以貼圖或材質繪製的招牌、燈籠、旗幟文字',
    reason: '不是 DOM 文字，瀏覽器端無法擷取。',
  },
  {
    scope: 'runtime',
    label: '載入中、WebGL 失敗、離線與錯誤畫面',
    reason: '非正常操作路徑，巡檢不刻意製造異常。',
  },
];
