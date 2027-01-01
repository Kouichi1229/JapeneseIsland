/**
 * 施工單 3/3：四大古剎圖鑑、5 款原創 SVG 御朱印、護照寫入與 108 除夜鐘紀念印的守門測試。
 *
 * 這裡同時驗「資料」與「設計稿還原度」：SVG 的路徑、八瓣蓮華頂點與三重波紋
 * 都必須與 `specs/temple-goshuin-design.md` 逐字一致，避免有人重畫替代圖案。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  DEFAULT_TEMPLE_GOSHUIN_ID,
  TEMPLE_GOSHUIN_DISCLAIMER,
  TEMPLE_GOSHUIN_ITEMS,
  TEMPLE_JOYA_GOSHUIN,
  TEMPLE_SHRINE_GOSHUIN,
  isTempleGoshuinId,
  templeGoshuinItem,
} from '@/data/culture/templeGoshuin';
import { templeGoshuinCopy, templeGoshuinFill } from '@/data/culture/templeGoshuinCopy';
import TempleGoshuinSvg from '@/components/culture/templeGoshuin/TempleGoshuinSvg';
import { createPassportAdapter } from '@/features/culture/adapters/passportAdapter';
import { getGoshuinDisplayItem } from '@/features/culture/selectors';
import type { GoshuinRecord } from '@/features/culture/types';
import {
  joyaSealClaimable,
  templeGoshuinOwned,
  templeSealClaimable,
  templeShrineGoshuinCount,
} from '@/features/culture/temple/engine/templeGoshuinCollection';
import { createTempleBellQuestState, strikeTempleBellByHand } from '@/features/culture/temple/engine/templeBellQuest';

const ROOT = join(__dirname, '../../..');

// 元件以 JSX 撰寫，Node 端渲染時需要把 React 掛到全域（與 en-residue 測試一致）。
(globalThis as unknown as { React: typeof React }).React = React;
const GOSHUIN_DIR = join(ROOT, 'src/components/culture/templeGoshuin');

function readComponent(name: string): string {
  return readFileSync(join(GOSHUIN_DIR, `TempleGoshuin${name}.tsx`), 'utf8');
}

function createMemoryStore(records: GoshuinRecord[] = []) {
  const list = [...records];
  return {
    list,
    getGoshuinRecords: () => list,
    hasGoshuin: (id: string) => list.some((record) => record.shrineId === id),
    addGoshuinRecord: (record: GoshuinRecord) => {
      list.push(record);
      return true;
    },
  };
}

describe('四大古剎圖鑑資料', () => {
  it('四座古剎依序是浅草、京都、奈良、鎌倉，且皆為原創致敬名稱', () => {
    assert.deepEqual(TEMPLE_SHRINE_GOSHUIN.map((item) => item.id), [
      'asakusa-kinryu',
      'kyoto-otowa',
      'nara-daibutsu',
      'kamakura-hase',
    ]);
    assert.deepEqual(TEMPLE_SHRINE_GOSHUIN.map((item) => item.nameJa), [
      '浅草・金龍古寺',
      '京都・音羽古寺',
      '奈良・大佛古寺',
      '鎌倉・長谷古寺',
    ]);

  });

  it('四座古剎各有看點：風雷山門、音羽三泉、南大門、露天大佛', () => {
    const text = TEMPLE_SHRINE_GOSHUIN.map((item) => `${item.landmarkZh}${item.triviaZh}`).join('|');
    for (const keyword of ['風雷山門', '108 除夜鐘', '音羽三泉', '南大門', '盧舍那', '露天青銅大佛', '紫陽花']) {
      assert.ok(text.includes(keyword), `古剎看點缺少 ${keyword}`);
    }
  });

  it('第五款是除夜百八鐘特別紀念印，且不算在 0/4 之內', () => {
    assert.equal(TEMPLE_JOYA_GOSHUIN.id, 'joya-108-bell');
    assert.equal(TEMPLE_JOYA_GOSHUIN.special, true);
    assert.equal(TEMPLE_SHRINE_GOSHUIN.length, 4);
    assert.equal(TEMPLE_GOSHUIN_ITEMS.length, 5);
    assert.equal(DEFAULT_TEMPLE_GOSHUIN_ID, 'asakusa-kinryu');
    assert.equal(templeGoshuinItem('joya-108-bell')?.nameJa, '除夜百八鐘・心願成就');
  });

  it('每座古剎都標註非寺院官方授權的原創示意聲明（中英各一份）', () => {
    assert.match(TEMPLE_GOSHUIN_DISCLAIMER.zh, /原創示意/);
    assert.match(TEMPLE_GOSHUIN_DISCLAIMER.zh, /非寺院官方授權/);
    assert.match(TEMPLE_GOSHUIN_DISCLAIMER.en, /original/i);
    assert.match(TEMPLE_GOSHUIN_DISCLAIMER.en, /not officially licensed/i);
  });

  it('ID 白名單只認 5 款古剎御朱印', () => {
    for (const item of TEMPLE_GOSHUIN_ITEMS) assert.equal(isTempleGoshuinId(item.id), true);
    for (const id of ['fushimi-inari', 'geography-master', 'asakusa', '']) {
      assert.equal(isTempleGoshuinId(id), false);
    }
  });
});

describe('5 款 SVG 御朱印 100% 對齊 specs/temple-goshuin-design.md', () => {
  it('設計稿的四組路徑與蓮華頂點逐字出現在對應元件', () => {
    const otowa = readComponent('Otowa');
    for (const path of [
      'M44 102 Q62 92 80 102 T116 102',
      'M44 114 Q62 104 80 114 T116 114',
      'M48 126 Q64 118 80 126 T112 126',
    ]) {
      assert.ok(otowa.includes(path), `音羽古寺缺少設計稿波紋：${path}`);
    }
    assert.ok(
      readComponent('Nara').includes('80,68 92,98 122,110 92,122 80,152 68,122 38,110 68,98'),
      '大佛古寺必須使用設計稿的八瓣蓮華頂點',
    );
    assert.ok(
      readComponent('Joya').includes('M56 125 L62 88 Q80 76 98 88 L104 125 Z'),
      '除夜百八鐘必須使用設計稿的梵鐘鐘身輪廓',
    );
  });

  it('五款御朱印都用 160×220 的和紙底紙與設計稿配色', () => {
    const frame = readFileSync(join(GOSHUIN_DIR, 'TempleGoshuinFrame.tsx'), 'utf8');
    for (const token of ['0 0 160 220', '#FAF5EB', '#4A3525', '#B83228', '#1F1916', '#C88A3B']) {
      assert.ok(frame.includes(token), `和紙底紙缺少設計稿配色 ${token}`);
    }
    for (const name of ['Asakusa', 'Otowa', 'Nara', 'Kamakura', 'Joya']) {
      const source = readComponent(name);
      assert.match(source, /TempleGoshuinFrame/, `${name} 必須共用和紙底紙`);
      assert.match(source, /Goshuin(VerticalText|CenterTitle)/, `${name} 必須使用毛筆直書`);
      assert.match(source, /GoshuinSignatureSeal/, `${name} 必須有右下朱紅落款印`);
    }
  });

  it('各古剎的印面文字與設計稿一致', () => {
    assert.ok(readComponent('Asakusa').includes('["金", "龍", "山"]'));
    assert.ok(readComponent('Otowa').includes('["音", "羽", "山"]'));
    assert.ok(readComponent('Nara').includes('["南", "都", "大"]'));
    assert.ok(readComponent('Kamakura').includes('["海", "光", "山"]'));
    assert.ok(readComponent('Joya').includes('["除", "夜", "鐘"]'));
    assert.ok(readComponent('Joya').includes('["心", "願", "成", "就"]'));
  });

  it('繪製器只畫白名單內的御朱印，未知 ID 不會產生圖', () => {
    const renderer = readFileSync(join(GOSHUIN_DIR, 'TempleGoshuinSvg.tsx'), 'utf8');
    assert.match(renderer, /isTempleGoshuinId/);
    for (const id of ['asakusa-kinryu', 'kyoto-otowa', 'nara-daibutsu', 'kamakura-hase', 'joya-108-bell']) {
      assert.ok(renderer.includes(id), `繪製器缺少 ${id}`);
    }
  });
});

describe('毛筆書法御朱印：五款統一的四區防跑版版面', () => {
  const brushFont = "'Yu Mincho', 'Hiragino Mincho ProN', 'BIZ UDMincho', 'Noto Serif JP', serif";

  it('中央四字毛筆大字 26px／字重 900／0.9 墨色描邊，文字改用純淨向量渲染', () => {
    const frame = readFileSync(join(GOSHUIN_DIR, 'TempleGoshuinFrame.tsx'), 'utf8');
    assert.ok(frame.includes(brushFont), '毛筆字堆必須是日文和風明朝體');
    assert.match(frame, /size: 26/);
    assert.match(frame, /weight: 900/);
    assert.match(frame, /strokeWidth: 0\.9/);
    assert.match(frame, /startY: 68/);
    assert.match(frame, /gap: 32/);
    // 文字不再套位移雜訊：feTurbulence／feDisplacementMap 會把筆畫邊緣撕成鋸齒破洞。
    const code = frame.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.equal(code.includes('feDisplacementMap'), false, '毛筆字不得再套 feDisplacementMap 位移濾鏡');
    const textBlock = code.slice(code.indexOf('export function GoshuinVerticalText'));
    assert.equal(/filter=/.test(textBlock.slice(0, textBlock.indexOf('export function GoshuinSquareSeal'))), false,
      '<text> 上不得再掛 filter 屬性');
    // 和紙紙纖維雜訊只留在底紙那一層（不影響文字筆畫）。
    assert.match(frame, /function PaperGrain/);
  });

  it('中央寶印底紋統一置中於 cx 80／cy 115 且透明度 0.28', () => {
    const frame = readFileSync(join(GOSHUIN_DIR, 'TempleGoshuinFrame.tsx'), 'utf8');
    assert.match(frame, /TEMPLE_GOSHUIN_WATERMARK = \{ cx: 80, cy: 115, opacity: 0\.28 \}/);
    for (const name of ['Asakusa', 'Otowa', 'Nara', 'Kamakura', 'Joya']) {
      const source = readComponent(name);
      assert.match(source, /GoshuinWatermark/, `${name} 的寶印底紋必須走統一的水印層`);
      assert.ok(source.includes('cx="80" cy="115"'), `${name} 的圓形底紋必須置中於 cx 80／cy 115`);
    }
  });

  it('四角配置鎖定：左上 x16/y18 山號印、右上 x136 地點直書、中央 x80、右下朱紅落款印', () => {
    const frame = readFileSync(join(GOSHUIN_DIR, 'TempleGoshuinFrame.tsx'), 'utf8');
    assert.match(frame, /nameSeal: \{ x: 16, y: 18/);
    assert.match(frame, /location: \{ x: 136, startY: 28 \}/);
    assert.match(frame, /title: \{ x: 80 \}/);
    for (const name of ['Asakusa', 'Otowa', 'Nara', 'Kamakura', 'Joya']) {
      const source = readComponent(name);
      assert.match(source, /GoshuinSquareSeal/, `${name} 缺少左上朱紅山號印`);
      assert.match(source, /GoshuinLocationText/, `${name} 缺少右上地點直書`);
      assert.match(source, /GoshuinCenterTitle/, `${name} 缺少中央毛筆大字`);
    }
  });

  it('底紙是和紙暖米色＋朱紅與暗金雙線外框', () => {
    const frame = readFileSync(join(GOSHUIN_DIR, 'TempleGoshuinFrame.tsx'), 'utf8');
    assert.match(frame, /#FAF5EB/);
    assert.match(frame, /#C88A3B/);
    assert.match(frame, /strokeOpacity=\{gold \? 1 : 0\.42\}/);
  });
});

describe('古剎御朱印寫入冒險者護照', () => {
  it('圖鑑顯示資料把古剎導向專屬 SVG 與 temple-island 來源', () => {
    const display = getGoshuinDisplayItem('kyoto-otowa');
    assert.equal(display?.source, 'temple-island');
    assert.equal(display?.templeGoshuinId, 'kyoto-otowa');
    assert.equal(display?.title, '京都・音羽古寺');
    assert.equal(getGoshuinDisplayItem('joya-108-bell')?.templeGoshuinId, 'joya-108-bell');
  });

  it('護照 adapter 接受 5 款古剎御朱印，並復用既有御朱印陣列', async () => {
    const store = createMemoryStore();
    const adapter = createPassportAdapter(store);
    for (const item of TEMPLE_GOSHUIN_ITEMS) {
      const result = await adapter.addGoshuin({
        id: item.id,
        title: item.nameJa,
        source: 'temple-island',
        collectedAtISO: '2027-01-01T00:00:00.000Z',
      });
      assert.equal(result.ok, true, `${item.id} 應寫入成功`);
    }
    assert.equal(store.list.length, 5);
    assert.deepEqual(store.list.map((record) => record.shrineId), TEMPLE_GOSHUIN_ITEMS.map((item) => item.id));
    for (const record of store.list) assert.match(record.eraLabel, /^令和/);
  });

  it('古剎御朱印不能偽裝成八座神社，未知 ID 一律拒絕', async () => {
    const adapter = createPassportAdapter(createMemoryStore());
    const mismatch = await adapter.addGoshuin({
      id: 'asakusa-kinryu',
      title: '浅草・金龍古寺',
      source: 'culture-island',
      collectedAtISO: '2027-01-01T00:00:00.000Z',
    });
    assert.deepEqual(mismatch, { ok: false, reason: 'unknown-shrine' });
    const unknown = await adapter.addGoshuin({
      id: 'not-a-temple',
      title: 'x',
      source: 'temple-island',
      collectedAtISO: '2027-01-01T00:00:00.000Z',
    });
    assert.deepEqual(unknown, { ok: false, reason: 'unknown-temple' });
  });

  it('重複領印是冪等的，不會重複寫入護照', async () => {
    const store = createMemoryStore();
    const adapter = createPassportAdapter(store);
    const input = {
      id: 'nara-daibutsu',
      title: '奈良・大佛古寺',
      source: 'temple-island' as const,
      collectedAtISO: '2027-01-01T00:00:00.000Z',
    };
    assert.equal((await adapter.addGoshuin(input)).ok, true);
    assert.deepEqual(await adapter.addGoshuin(input), { ok: true, reason: 'already-collected' });
    assert.equal(store.list.length, 1);
  });
});

describe('領印條件與圖鑑計數', () => {
  const allSteps = ['sanmon', 'censer', 'bellTower', 'hondo'] as const;

  it('五步未走完不能領印，走完才能領', () => {
    assert.equal(templeSealClaimable([]), false);
    assert.equal(templeSealClaimable([...allSteps]), true);
    assert.equal(templeSealClaimable([...allSteps, 'nokyosho']), true);
  });

  it('已收藏的古剎御朱印會反映在護照 ID 集合上', () => {
    const owned = ['asakusa-kinryu', 'joya-108-bell'];
    assert.equal(templeGoshuinOwned(owned, 'asakusa-kinryu'), true);
    assert.equal(templeGoshuinOwned(owned, 'kyoto-otowa'), false);
    assert.equal(templeGoshuinOwned(new Set(owned), 'joya-108-bell'), true);
  });

  it('四大古剎計數是 0/4，除夜百八鐘紀念印不佔名額', () => {
    assert.equal(templeShrineGoshuinCount([]), 0);
    assert.equal(templeShrineGoshuinCount(['asakusa-kinryu', 'joya-108-bell']), 1);
    assert.equal(templeShrineGoshuinCount(TEMPLE_SHRINE_GOSHUIN.map((item) => item.id)), 4);
  });

  it('敲滿 108 下才能領除夜百八鐘紀念印，領過就不再顯示可領', () => {
    let state = createTempleBellQuestState();
    for (let index = 0; index < 108; index += 1) state = strikeTempleBellByHand(state);
    assert.equal(joyaSealClaimable(state, []), true);
    assert.equal(joyaSealClaimable(state, ['joya-108-bell']), false);
    assert.equal(joyaSealClaimable(createTempleBellQuestState(), []), false);
  });
});

describe('古剎圖鑑雙語文案', () => {
  it('中英文都補齊，英文版零中文殘留', () => {
    const zh = templeGoshuinCopy('zh-TW');
    const en = templeGoshuinCopy('en');
    const hanOnly = /^[\u3400-\u4dbf\u4e00-\u9fff\s！？・、。：（）「」／％]+$/;
    for (const key of Object.keys(zh) as Array<keyof typeof zh>) {
      assert.equal(typeof en[key], 'string', `英文版缺少 ${key}`);
      assert.ok(en[key].length > 0, `英文版 ${key} 不可為空`);
      assert.equal(hanOnly.test(en[key]), false, `英文版 ${key} 有中文殘留：${en[key]}`);
    }
  });

  it('計數文案會填入 0/4 與 0/8', () => {
    const copy = templeGoshuinCopy('zh-TW');
    assert.match(templeGoshuinFill(copy.catalogCount, { done: 0, total: 4 }), /0/);
    assert.match(templeGoshuinFill(copy.tabShrinesCount, { done: 0, total: 8 }), /8/);
    assert.match(templeGoshuinCopy('en').tabTemplesCount, /\{done\}/);
  });
});

describe('御朱印元件實際渲染', () => {
  it('5 款御朱印都能渲染成 160×220 的和紙 SVG，且沒有 undefined／NaN', () => {
    for (const item of TEMPLE_GOSHUIN_ITEMS) {
      const markup = renderToStaticMarkup(React.createElement(TempleGoshuinSvg, { id: item.id, title: item.nameJa }));
      assert.match(markup, /^<svg/, `${item.id} 必須輸出 svg 根節點`);
      assert.ok(markup.includes('viewBox="0 0 160 220"'), `${item.id} 必須是設計稿的 160×220 畫布`);
      assert.ok(markup.includes(item.nameJa), `${item.id} 必須標示古剎名`);
      assert.equal(/undefined|NaN/.test(markup), false, `${item.id} 渲染出現 undefined 或 NaN`);
      assert.ok((markup.match(/<text/g) ?? []).length >= 4, `${item.id} 缺少毛筆直書字`);
      assert.ok((markup.match(/<(path|polygon|circle|ellipse|rect)/g) ?? []).length >= 4, `${item.id} 缺少印面紋樣`);
    }
  });

  it('古剎名只走 aria-label，SVG 內不得再放會跳出原生灰框的 <title>', () => {
    for (const item of TEMPLE_GOSHUIN_ITEMS) {
      const markup = renderToStaticMarkup(React.createElement(TempleGoshuinSvg, { id: item.id, title: item.nameJa }));
      assert.equal(markup.includes('<title'), false, `${item.id} 仍有 <title> 原生提示框`);
      assert.ok(markup.includes(`aria-label="${item.nameJa}"`), `${item.id} 缺少外層 aria-label 無障礙名稱`);
    }
  });

  it('五款書法文字都沒有位移雜訊濾鏡，筆畫邊緣乾淨銳利', () => {
    for (const item of TEMPLE_GOSHUIN_ITEMS) {
      const markup = renderToStaticMarkup(React.createElement(TempleGoshuinSvg, { id: item.id, title: item.nameJa }));
      assert.equal(markup.includes('feDisplacementMap'), false, `${item.id} 的文字仍被位移濾鏡撕出毛邊`);
      const textTags = markup.match(/<text[^>]*>/g) ?? [];
      assert.ok(textTags.length >= 4, `${item.id} 缺少毛筆字`);
      for (const tag of textTags) assert.equal(tag.includes('filter='), false, `${item.id} 的 <text> 仍掛著濾鏡`);
    }
  });
});
