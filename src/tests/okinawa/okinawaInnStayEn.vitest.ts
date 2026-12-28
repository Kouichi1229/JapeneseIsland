import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import ShuriInnStayPanel from '../../components/islands/okinawa/shuri/ShuriInnStayPanel';
import { getOkinawaInnCopy } from '../../components/islands/okinawa/shuri/okinawaInnCopy';
import {
  OKINAWA_INN_STAY_ACTS,
  okinawaInnAct,
} from '../../data/okinawa/shuriInnStay';
import type { OkinawaInnStayController } from '../../features/okinawa/hooks/useOkinawaInnStay';

(globalThis as unknown as { React: typeof React }).React = React;

const ROOT = join(__dirname, '../../..');
const HAN_RUN = /[\u3400-\u9fff]+/g;
const KANA = /[\u3040-\u30ff]/;

function controller(overrides: Partial<OkinawaInnStayController> = {}): OkinawaInnStayController {
  return {
    inside: true,
    actId: 'welcome',
    replyId: null,
    completed: false,
    canAdvance: false,
    enter: () => {},
    reply: () => {},
    advance: () => {},
    leave: () => {},
    ...overrides,
  };
}

function decodeEntities(html: string): string {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function probesFromMarkup(html: string): string[] {
  const probes: string[] = [];
  for (const match of html.matchAll(/>([^<>]+)</g)) probes.push(match[1]);
  for (const match of html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]*)"/g)) probes.push(match[1]);
  return probes.map((value) => decodeEntities(value)).filter(Boolean);
}

/** 英文模式只允許保留原創日文（含假名）的學習內容，其餘漢字都算漏翻。 */
function markupResidue(html: string): string[] {
  const failures: string[] = [];
  for (const probe of probesFromMarkup(html)) {
    if (KANA.test(probe)) continue;
    const han = probe.match(HAN_RUN);
    if (han) failures.push(`${han.join('／')} ← ${probe}`);
  }
  return failures;
}

function renderPanel(locale: 'zh-TW' | 'en', overrides: Partial<OkinawaInnStayController> = {}) {
  return renderToStaticMarkup(React.createElement(ShuriInnStayPanel, {
    locale,
    inn: controller(overrides),
    onExit: () => {},
  }));
}

const ALL_NEW_FILES = [
  'src/data/okinawa/shuriInnStay.ts',
  'src/features/okinawa/engine/okinawaInnStay.ts',
  'src/features/okinawa/hooks/useOkinawaInnStay.ts',
  'src/components/islands/okinawa/shuri/okinawaInnCopy.ts',
  'src/components/islands/okinawa/shuri/ShuriInnInteriorStage.tsx',
  'src/components/islands/okinawa/shuri/ShuriInnStayPanel.tsx',
  'src/components/islands/okinawa/shuri/ShuriInnStayLayer.tsx',
  'src/components/islands/okinawa/zones/shuri/ShuriMinshukuKominka.tsx',
  'src/components/islands/okinawa/zones/ShuriStreetZone.tsx',
  'src/components/islands/okinawa/OkinawaStreetScene.tsx',
  'src/components/islands/okinawa/OkinawaIslandPage.tsx',
];

const lineCount = (path: string) => readFileSync(join(ROOT, path), 'utf8').replace(/\n$/, '').split('\n').length;
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

describe('首里古民家住宿劇情的英文版與分層守門', () => {
  it('英文模式三幕對話卡只顯示日文原文＋英文，沒有中文殘留', () => {
    const failures: string[] = [];
    for (const act of OKINAWA_INN_STAY_ACTS) {
      const html = renderPanel('en', { actId: act.id, replyId: act.replies ? act.replies[0].id : null, canAdvance: true });
      const text = decodeEntities(html);
      for (const line of act.lines) {
        if (!text.includes(line.en)) failures.push(`${act.id}: 缺少英文台詞`);
        if (text.includes(line.zh)) failures.push(`${act.id}: 仍渲染中文翻譯`);
      }
      if (act.learning && !text.includes(act.learning.body.en)) failures.push(`${act.id}: 缺少英文學習卡`);
      if (act.reward) {
        if (!text.includes(act.reward.nameEn)) failures.push(`${act.id}: 缺少英文紀念品名稱`);
        if (!text.includes(act.reward.recovered.en)) failures.push(`${act.id}: 缺少英文元氣恢復說明`);
      }
      failures.push(...markupResidue(html).map((value) => `${act.id}: ${value}`));
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it('英文模式的第一幕二選一與介面文案都無中文殘留', () => {
    const copy = getOkinawaInnCopy('en');
    const failures = [...markupResidue(renderPanel('en'))];
    const rendered = markdownText(renderPanel('en'));
    for (const value of [copy.chooseHint, copy.next, copy.finish, copy.exitHint, copy.actLabel(1, 3)]) {
      if (!rendered.includes(value)) failures.push(`介面文案未渲染：${value}`);
    }
    for (const value of Object.values(copy)) {
      if (typeof value !== 'string') continue;
      if (KANA.test(value)) continue;
      const han = value.match(HAN_RUN);
      if (han) failures.push(`介面文案殘留中文：${value}`);
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it('中文模式保留中文翻譯與日文原文', () => {
    const dinner = okinawaInnAct('dinner');
    const text = decodeEntities(renderPanel('zh-TW', { actId: 'dinner', canAdvance: true }));
    for (const line of dinner.lines) {
      if (!text.includes(line.ja)) throw new Error('中文模式缺少日文原文');
      if (!text.includes(line.zh)) throw new Error('中文模式缺少中文翻譯');
      if (text.includes(line.en)) throw new Error('中文模式不應渲染英文台詞');
    }
  });

  it('新增與修改的檔案全部在 400 行以內', () => {
    const over = ALL_NEW_FILES
      .map((path) => ({ path, lines: lineCount(path) }))
      .filter((entry) => entry.lines > 400);
    expect(over).toEqual([]);
  });

  it('資料與引擎層保持純邏輯，不引入 React／three／localStorage', () => {
    const offenders = [
      'src/data/okinawa/shuriInnStay.ts',
      'src/features/okinawa/engine/okinawaInnStay.ts',
      'src/features/okinawa/hooks/useOkinawaInnStay.ts',
    ].filter((path) => /from\s+['"]three['"]|@react-three|localStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    expect(offenders).toEqual([]);
  });

  it('住宿劇情不寫入任何存檔：元件與 hook 都不接觸 localStorage', () => {
    const offenders = ALL_NEW_FILES
      .filter((path) => /localStorage|sessionStorage/.test(stripComments(readFileSync(join(ROOT, path), 'utf8'))));
    expect(offenders).toEqual([]);
  });
});

function markdownText(html: string): string {
  return probesFromMarkup(html).join(' ');
}
