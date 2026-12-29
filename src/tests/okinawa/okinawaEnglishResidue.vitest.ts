import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { OKINAWA_LEVELS, OKINAWA_PASSPORT_CARDS, OKINAWA_SOUVENIRS } from '../../data/okinawa';
import { OKINAWA_RAIL_STATIONS } from '../../data/okinawa/railStations';
import { OKINAWA_SHAVED_ICE_FLAVORS, OKINAWA_GOYA_ACHIEVEMENT } from '../../data/okinawa/shavedIce';
import { OKINAWA_TOUR_ZONES } from '../../data/okinawa/tourZones';
import { SHURI_CASTLE_PLAQUES } from '../../data/okinawa/shuriCastle';
import { OKINAWA_CASUAL_NPCS, OKINAWA_GRANDMA_ENCOUNTER } from '../../data/okinawa/travelCasualChats';
import { OKINAWA_RAIL_BROADCASTS, OKINAWA_RAIL_BROADCAST_IDS } from '../../features/okinawa/engine/okinawaRailBroadcast';
import { OKINAWA_RADAR_MAP_ENTRIES } from '../../features/okinawa/engine/okinawaRadarTargets';
import { OKINAWA_SPOT_CARDS } from '../../features/okinawa/engine/okinawaSpotDeck';
import { getOkinawaCopy } from '../../components/islands/okinawa/okinawaCopy';
import { getOkinawaRailCopy } from '../../components/islands/okinawa/rail/okinawaRailCopy';
import { getOkinawaCasualCopy } from '../../components/islands/okinawa/casual/okinawaCasualCopy';
import { getOkinawaShavedIceCopy } from '../../components/islands/okinawa/senaga/okinawaShavedIceCopy';
import { getOkinawaShuttleBusCopy } from '../../components/islands/okinawa/senaga/okinawaShuttleBusCopy';
import { shuttleBusDestinationsForMap, shuttleBusStopForMap } from '../../data/okinawa/shuttleBus';
import SenagaShuttleBusPanel from '../../components/islands/okinawa/senaga/SenagaShuttleBusPanel';
import SenagaShuttleBusOverlay from '../../components/islands/okinawa/senaga/SenagaShuttleBusOverlay';
import { OkinawaSpotCardView } from '../../components/islands/okinawa/OkinawaSpotCard';
import OkinawaCasualChatCard from '../../components/islands/okinawa/casual/OkinawaCasualChatCard';
import OkinawaGrandmaTalk from '../../components/islands/okinawa/casual/OkinawaGrandmaTalk';
import OkinawaAchievementsCard from '../../components/islands/okinawa/casual/OkinawaAchievementsCard';
import OkinawaSouvenirBook from '../../components/islands/okinawa/OkinawaSouvenirBook';
import SenagaShavedIcePanel from '../../components/islands/okinawa/senaga/SenagaShavedIcePanel';
import SenagaShavedIceHeldCard from '../../components/islands/okinawa/senaga/SenagaShavedIceHeldCard';
import OkinawaRailMapPanel from '../../components/islands/okinawa/rail/OkinawaRailMapPanel';
import OkinawaRailRideOverlay from '../../components/islands/okinawa/rail/OkinawaRailRideOverlay';
import OkinawaStageHeader from '../../components/islands/okinawa/OkinawaStageHeader';
import OkinawaLevelList from '../../components/islands/okinawa/OkinawaLevelList';
import OkinawaGuideRadar from '../../components/islands/okinawa/OkinawaGuideRadar';
import OkinawaAdminGate from '../../components/islands/okinawa/OkinawaAdminGate';
import OkinawaAchievementBanner from '../../components/islands/okinawa/casual/OkinawaAchievementBanner';
import OkinawaCasualChatPanel from '../../components/islands/okinawa/casual/OkinawaCasualChatPanel';
import OkinawaBenchPrompt from '../../components/islands/okinawa/OkinawaBenchPrompt';
import SouvenirCollectionModal from '../../components/shop/SouvenirCollectionModal';
import { resolveEnglishText } from '../../i18n/translate';

(globalThis as unknown as { React: typeof React }).React = React;

const HAN_RUN = /[\u3400-\u9fff]+/g;
const KANA = /[\u3040-\u30ff]/;

/**
 * 語言學習內容允許保留的日文漢字詞彙：站名、料理名、招牌與文法筆記裡
 * 被拿來當例句說明的日文單字。其餘任何繁體中文都視為漏翻。
 */
const JAPANESE_TERM_ALLOWLIST = new Set([
  '左側', '右側', '案内所', '泡盛', '産', '雀松朱司', '水巻咲',
  '島唐辛子', '完熟', '登窯', '斜面', '均一', '三線', '路地', '夕方',
  '荷物', '台所', '夜食', '有孔虫', '殻', '五角形', '汁', '食券',
  '紅芋', '夕日', '滑走路', '離着陸', '三脚', '変化', '一日券', '券売機',
  // 紀念品 SVG 上的日文裝飾字（設計文字，不是介面翻譯）。
  '沖縄旅行', '沖縄到着記念', '首里城', '守礼門', '御差床', '首里城公園', '奉神門',
]);

function decodeEntities(html: string): string {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

const JAPANESE_FIELD_KEYS = new Set([
  'jp', 'kana', 'furigana', 'titleJa', 'nameJa', 'roleJa', 'ledJa', 'lineJa',
  'announcementJa', 'phraseJa', 'greetingJa', 'signJa', 'chipJa',
]);

function collectJapaneseTokens(value: unknown, key: string, out: Set<string>): void {
  if (typeof value === 'string') {
    if (JAPANESE_FIELD_KEYS.has(key) || key.endsWith('Ja')) {
      for (const run of value.match(HAN_RUN) ?? []) out.add(run);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry) => collectJapaneseTokens(entry, key, out));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [childKey, child] of Object.entries(value)) collectJapaneseTokens(child, childKey, out);
  }
}

const allow = new Set<string>(JAPANESE_TERM_ALLOWLIST);
for (const source of [
  OKINAWA_LEVELS, OKINAWA_SOUVENIRS, OKINAWA_PASSPORT_CARDS, OKINAWA_RAIL_STATIONS,
  OKINAWA_SHAVED_ICE_FLAVORS, OKINAWA_GOYA_ACHIEVEMENT, OKINAWA_TOUR_ZONES,
  SHURI_CASTLE_PLAQUES, OKINAWA_CASUAL_NPCS, OKINAWA_GRANDMA_ENCOUNTER,
  OKINAWA_RAIL_BROADCASTS, OKINAWA_RADAR_MAP_ENTRIES, OKINAWA_SPOT_CARDS,
]) {
  collectJapaneseTokens(source, '', allow);
}

/** 只回傳未經白名單赦免的繁體中文片段。 */
function chineseResidue(value: string): string[] {
  if (!value) return [];
  return (value.match(HAN_RUN) ?? []).filter((run) => !allow.has(run));
}

function residueIn(value: string): string | null {
  if (!value || KANA.test(value)) return null;
  const residue = chineseResidue(value);
  return residue.length > 0 ? residue.join('／') : null;
}

function walkEnglishFields(value: unknown, key: string, path: string, failures: string[]): void {
  if (typeof value === 'string') {
    const isEnglishField = key === 'en' || key.endsWith('En');
    if (!isEnglishField) return;
    const residue = residueIn(value);
    if (residue) failures.push(`${path}.${key}: ${residue} ← ${value}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => walkEnglishFields(entry, key, `${path}[${index}]`, failures));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [childKey, child] of Object.entries(value)) {
      walkEnglishFields(child, childKey, `${path}.${childKey}`, failures);
    }
  }
}

function probesFromMarkup(html: string): string[] {
  const probes: string[] = [];
  for (const match of html.matchAll(/>([^<>]+)</g)) probes.push(match[1]);
  for (const match of html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*)"/g)) probes.push(match[1]);
  return probes.map((value) => value.replace(/&[a-z]+;/gi, ' ')).filter(Boolean);
}

/** 共用全站彈窗走 `LegacyUiTranslator` 的字典轉譯；此處確認每個中文片段都有英文可換。 */
function runtimeMarkupResidue(html: string): string[] {
  const failures: string[] = [];
  for (const probe of probesFromMarkup(html)) {
    const residue = residueIn(probe);
    if (!residue) continue;
    const english = resolveEnglishText(probe);
    if (english === null || residueIn(english)) failures.push(`${residue} ← ${probe}`);
  }
  return failures;
}

function markupResidue(html: string): string[] {
  return probesFromMarkup(html)
    .map((probe) => residueIn(probe))
    .filter((value): value is string => Boolean(value));
}

describe('沖繩旅行島英文版零中文殘留守門', () => {
  it('所有 UI 文案映射表的英文值都無繁體中文', () => {
    const failures: string[] = [];
    for (const source of [
      getOkinawaCopy('en'), getOkinawaRailCopy('en'),
      getOkinawaCasualCopy('en'), getOkinawaShavedIceCopy('en'),
      getOkinawaShuttleBusCopy('en'),
    ]) {
      walkEnglishFields(source, '', 'copy', failures);
    }
    expect(failures).toEqual([]);
  });

  it('景點、關卡、紀念品、刨冰、雷達與廣播英文資料表都無繁體中文', () => {
    const failures: string[] = [];
    walkEnglishFields({
      levels: OKINAWA_LEVELS,
      souvenirs: OKINAWA_SOUVENIRS,
      passportCards: OKINAWA_PASSPORT_CARDS,
      railStations: OKINAWA_RAIL_STATIONS,
      railBroadcasts: OKINAWA_RAIL_BROADCAST_IDS.map((id) => OKINAWA_RAIL_BROADCASTS[id]),
      shavedIce: OKINAWA_SHAVED_ICE_FLAVORS,
      goyaAchievement: OKINAWA_GOYA_ACHIEVEMENT,
      tourZones: OKINAWA_TOUR_ZONES,
      shuriPlaques: SHURI_CASTLE_PLAQUES,
      spotCards: OKINAWA_SPOT_CARDS,
      radar: OKINAWA_RADAR_MAP_ENTRIES,
      casualNpcs: OKINAWA_CASUAL_NPCS,
      grandma: OKINAWA_GRANDMA_ENCOUNTER,
    }, 'data', '', failures);
    expect(failures).toEqual([]);
  });

  it('所有日文原文欄位都真的保留日文假名或漢字（不是被誤刪的空白）', () => {
    for (const npc of OKINAWA_CASUAL_NPCS) {
      expect(npc.nameJa.length).toBeGreaterThan(0);
      for (const line of npc.lines) {
        expect(line.jp.length).toBeGreaterThan(0);
        expect(line.kana.length).toBeGreaterThan(0);
      }
    }
    for (const level of OKINAWA_LEVELS) expect(level.titleJa.length).toBeGreaterThan(0);
  });

  it('景點說明卡 en 模式只渲染英文，不顯示中文', () => {
    for (const card of OKINAWA_SPOT_CARDS) {
      const html = renderToStaticMarkup(React.createElement(OkinawaSpotCardView, { card, locale: 'en' }));
      expect(html).toContain(card.titleEn);
      expect(html).toContain(card.bodyEn);
      expect(html).not.toContain(card.titleZh);
      expect(html).not.toContain(card.bodyZh);
      expect(markupResidue(html)).toEqual([]);
    }
  });

  it('NPC 對話框 en 模式僅顯示日文原文＋英文，隱藏繁體中文翻譯', () => {
    const failures: string[] = [];
    for (const npc of OKINAWA_CASUAL_NPCS) {
      for (const line of npc.lines) {
        const html = renderToStaticMarkup(React.createElement(OkinawaCasualChatCard, {
          npc, locale: 'en', line, index: 0, total: npc.lines.length, onNext: () => {}, onClose: () => {},
        }));
        const text = decodeEntities(html);
        // 振り仮名把「漢字(かな)」拆成 ruby，可見的漢字原文需去掉括號讀音後再比對。
        const visible = text.replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
        if (text.includes(line.zh)) failures.push(`${npc.id}: 仍渲染中文翻譯 ${line.zh}`);
        if (!visible.includes(line.jp.replace(/\([^)]*\)/g, '')) || !text.includes(line.en)) {
          failures.push(`${npc.id}: 缺少日文或英文`);
        }
        failures.push(...markupResidue(html).map((value) => `${npc.id}: ${value}`));
      }
    }
    const grandma = renderToStaticMarkup(React.createElement(OkinawaGrandmaTalk, {
      npc: OKINAWA_CASUAL_NPCS[0], locale: 'en', onHelp: () => {}, onClose: () => {},
    }));
    failures.push(...markupResidue(grandma));
    expect([...new Set(failures)]).toEqual([]);
  });

  it('成就面板、紀念品圖鑑、刨冰菜單與手持小卡 en 模式都無中文', () => {
    const failures: string[] = [];
    const cases: string[] = [];
    cases.push(renderToStaticMarkup(React.createElement(OkinawaAchievementsCard, {
      locale: 'en', unlockedIds: ['pokago-friend', 'goya-challenger'], onClose: () => {},
    })));
    cases.push(renderToStaticMarkup(React.createElement(OkinawaAchievementsCard, {
      locale: 'en', unlockedIds: [], onClose: () => {},
    })));
    const allSouvenirs = [...OKINAWA_SOUVENIRS, ...OKINAWA_PASSPORT_CARDS].map((item) => item.id);
    cases.push(renderToStaticMarkup(React.createElement(OkinawaSouvenirBook, {
      locale: 'en', unlockedIds: allSouvenirs, onClose: () => {},
    })));
    cases.push(renderToStaticMarkup(React.createElement(OkinawaSouvenirBook, {
      locale: 'en', unlockedIds: [], onClose: () => {},
    })));
    for (const coins of [0, 999]) {
      cases.push(renderToStaticMarkup(React.createElement(SenagaShavedIcePanel, {
        locale: 'en', coins,
        notice: { kind: coins === 0 ? 'insufficient' : 'purchased', flavorId: 'goya-special' },
        onBuy: () => {}, onClose: () => {},
      })));
    }
    for (const flavor of OKINAWA_SHAVED_ICE_FLAVORS) {
      cases.push(renderToStaticMarkup(React.createElement(SenagaShavedIceHeldCard, {
        locale: 'en', flavorId: flavor.id, onFinish: () => {}, onChange: () => {},
      })));
    }
    for (const html of cases) failures.push(...markupResidue(html));
    expect([...new Set(failures)]).toEqual([]);
  });

  it('ゆいレール路線圖與車內廣播字幕卡 en 模式顯示英文翻譯', () => {
    const failures: string[] = [];
    for (const station of OKINAWA_RAIL_STATIONS) {
      const html = renderToStaticMarkup(React.createElement(OkinawaRailMapPanel, {
        locale: 'en', current: station.id, onBuy: () => {}, onClose: () => {},
      }));
      failures.push(...markupResidue(html).map((value) => `${station.id}: ${value}`));
    }
    for (const id of OKINAWA_RAIL_BROADCAST_IDS) {
      const broadcast = OKINAWA_RAIL_BROADCASTS[id];
      for (const stage of ['boarding', 'cruise', 'arriving'] as const) {
        const html = renderToStaticMarkup(React.createElement(OkinawaRailRideOverlay, {
          locale: 'en', broadcast, stage, progress: 0.5, onSkip: () => {}, onReplay: () => {},
          audioStatus: stage === 'cruise' ? 'missing' : 'idle',
        }));
        if (stage !== 'boarding' && !html.includes(broadcast.lineEn)) {
          failures.push(`${id}: 字幕缺少英文廣播翻譯`);
        }
        if (html.includes(broadcast.lineZh)) failures.push(`${id}: 字幕仍顯示中文翻譯`);
        failures.push(...markupResidue(html).map((value) => `${id}/${stage}: ${value}`));
      }
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it('接駁巴士目的地面板與車內廣播字幕 en 模式都無中文', () => {
    const failures: string[] = [];
    const destinations = shuttleBusDestinationsForMap('naha-airport');
    const stopLabelJa = shuttleBusStopForMap('naha-airport')?.labelJa ?? '';
    for (const coins of [0, 20, 999]) {
      failures.push(...markupResidue(renderToStaticMarkup(React.createElement(SenagaShuttleBusPanel, {
        locale: 'en', coins, destinations, stopLabelJa, onBuy: () => {}, onClose: () => {},
      }))).map((value) => `panel/${coins}: ${value}`));
    }
    for (const destination of destinations) {
      for (const stage of ['boarding', 'cruise', 'arriving'] as const) {
        const html = renderToStaticMarkup(React.createElement(SenagaShuttleBusOverlay, {
          locale: 'en', destination, stage, progress: 0.5, onSkip: () => {},
        }));
        if (stage !== 'boarding' && !html.includes(destination.announcementEn)) {
          failures.push(`${destination.id}/${stage}: 字幕缺少英文到站提示`);
        }
        if (html.includes(destination.announcementZh)) {
          failures.push(`${destination.id}/${stage}: 字幕仍顯示中文翻譯`);
        }
        failures.push(...markupResidue(html).map((value) => `${destination.id}/${stage}: ${value}`));
      }
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it('成就橫幅、NPC 對話面板與長椅坐下／起身提示 en 模式都無中文', () => {
    const failures: string[] = [];
    for (const achievementId of ['pokago-friend', 'goya-challenger'] as const) {
      failures.push(...markupResidue(renderToStaticMarkup(React.createElement(OkinawaAchievementBanner, {
        locale: 'en', achievementId, onClose: () => {},
      }))));
    }
    for (const npc of OKINAWA_CASUAL_NPCS) {
      for (const grandmaUnlocked of [false, true]) {
        failures.push(...markupResidue(renderToStaticMarkup(React.createElement(OkinawaCasualChatPanel, {
          npc, locale: 'en', grandmaUnlocked, onGrandmaHelp: () => {}, onClose: () => {},
        }))).map((value) => `${npc.id}: ${value}`));
      }
    }
    for (const bench of [
      { sittingId: null, nearBenchId: 'kokusai-bench-1' },
      { sittingId: 'kokusai-bench-1', nearBenchId: null },
    ]) {
      failures.push(...markupResidue(renderToStaticMarkup(React.createElement(OkinawaBenchPrompt, {
        locale: 'en',
        bench: {
          ...bench,
          sittingSpot: null,
          sit: () => {},
          stand: () => {},
          setNearBenchId: () => {},
        },
      }))));
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it('沖繩紀念品共用的全站圖鑑彈窗，所有中文都有英文可換', () => {
    const allOkinawa = [
      ...OKINAWA_SOUVENIRS.filter((souvenir) => souvenir.kind === 'svg').map((souvenir) => souvenir.id),
      ...OKINAWA_PASSPORT_CARDS.map((card) => card.id),
    ];
    const failures: string[] = [];
    failures.push(...runtimeMarkupResidue(renderToStaticMarkup(React.createElement(SouvenirCollectionModal, {
      purchasedIds: [], okinawaUnlocked: [],
    }))));
    failures.push(...runtimeMarkupResidue(renderToStaticMarkup(React.createElement(SouvenirCollectionModal, {
      purchasedIds: [], okinawaUnlocked: allOkinawa,
    }))));
    expect([...new Set(failures)]).toEqual([]);
  });

  it('頁首、關卡清單、導覽雷達與站長檢查畫面 en 模式都無中文', () => {
    const copy = getOkinawaCopy('en');
    const failures: string[] = [];
    const cases = [
      renderToStaticMarkup(React.createElement(OkinawaStageHeader, {
        copy, completed: 2, total: 8, mapName: getOkinawaCopy('en').header.title,
        radarOpen: false, achievementHud: getOkinawaCasualCopy('en').achievementHud,
        onOpenBook: () => {}, onOpenRadar: () => {}, onOpenAchievements: () => {},
      })),
      renderToStaticMarkup(React.createElement(OkinawaLevelList, {
        locale: 'en', completedLevelIds: ['customs'], onGoLevel: () => {},
      })),
      renderToStaticMarkup(React.createElement(OkinawaGuideRadar, {
        locale: 'en', mapId: 'naha-airport', completedLevelIds: ['customs'],
        onSelectMap: () => {}, onSelectLevel: () => {}, onClose: () => {},
      })),
      renderToStaticMarkup(React.createElement(OkinawaAdminGate, { locale: 'en', onUnlock: () => true })),
    ];
    for (const html of cases) failures.push(...markupResidue(html));
    expect([...new Set(failures)]).toEqual([]);
  });
});
