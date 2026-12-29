import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  OKINAWA_GRANDMA_CG_SCRIPT,
  OKINAWA_GRANDMA_ENCOUNTER,
  OKINAWA_CASUAL_NPCS,
} from '../../data/okinawa/travelCasualChats';
import { getOkinawaCasualCopy } from '../../components/islands/okinawa/casual/okinawaCasualCopy';
import OkinawaGrandmaCgPanel from '../../components/islands/okinawa/casual/OkinawaGrandmaCgPanel';
import {
  advanceOkinawaGrandmaCg,
  chooseOkinawaGrandmaCg,
  currentOkinawaGrandmaCgBeat,
  okinawaGrandmaCgProgress,
  startOkinawaGrandmaCg,
  type OkinawaGrandmaCgState,
} from '../../features/okinawa/travelChats/grandmaCgFlow';

(globalThis as unknown as { React: typeof React }).React = React;

const HAN_RUN = /[\u3400-\u9fff]+/g;
const KANA = /[\u3040-\u30ff]/;
const grandma = OKINAWA_CASUAL_NPCS.find((npc) => npc.id === 'pokago-grandma')!;

function decodeEntities(html: string): string {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function probes(html: string): string[] {
  const text = decodeEntities(html);
  return [...text.matchAll(/>([^<>]+)</g)].map((match) => match[1]).filter(Boolean);
}

/** 只找「不含假名」的繁體中文片段；日文原文與品牌名自然被排除。 */
function chineseResidue(html: string): string[] {
  return probes(html)
    .filter((probe) => !KANA.test(probe))
    .flatMap((probe) => probe.match(HAN_RUN) ?? []);
}

function render(locale: 'zh-TW' | 'en', state: OkinawaGrandmaCgState): string {
  return renderToStaticMarkup(React.createElement(OkinawaGrandmaCgPanel, {
    npc: grandma,
    locale,
    copy: getOkinawaCasualCopy(locale),
    state,
    beat: currentOkinawaGrandmaCgBeat(state, OKINAWA_GRANDMA_CG_SCRIPT),
    progress: okinawaGrandmaCgProgress(state, OKINAWA_GRANDMA_CG_SCRIPT),
    script: OKINAWA_GRANDMA_CG_SCRIPT,
    onStart: () => {},
    onAdvance: () => {},
    onChoose: () => {},
    onRestart: () => {},
    onClose: () => {},
  }));
}

function allStates(): OkinawaGrandmaCgState[] {
  const script = OKINAWA_GRANDMA_CG_SCRIPT;
  const states: OkinawaGrandmaCgState[] = [{ stage: 'start', line: 0 }];
  let state = startOkinawaGrandmaCg();
  states.push(state);
  state = advanceOkinawaGrandmaCg(state, script);
  states.push(state);
  state = advanceOkinawaGrandmaCg(state, script);
  states.push(state);
  state = advanceOkinawaGrandmaCg(state, script);
  states.push(state);
  let help = chooseOkinawaGrandmaCg('help');
  for (let step = 0; step < script.help.length; step += 1) {
    states.push(help);
    help = advanceOkinawaGrandmaCg(help, script);
  }
  states.push(help);
  let decline = chooseOkinawaGrandmaCg('decline');
  states.push(decline);
  decline = advanceOkinawaGrandmaCg(decline, script);
  states.push(decline);
  return states;
}

describe('老奶奶 CG 英文模式零中文殘留', () => {
  it('每個階段只顯示日文原文＋英文翻譯，不出現中文', () => {
    const failures: string[] = [];
    for (const state of allStates()) {
      const html = decodeEntities(render('en', state));
      failures.push(...chineseResidue(html).map((value) => `${state.stage}/${state.line}: ${value}`));
      const beat = currentOkinawaGrandmaCgBeat(state, OKINAWA_GRANDMA_CG_SCRIPT);
      if (beat) {
        if (!html.includes(beat.line.en)) failures.push(`${state.stage}/${state.line}: 缺少英文翻譯`);
        if (html.includes(beat.line.zh)) failures.push(`${state.stage}/${state.line}: 仍顯示中文翻譯`);
      }
    }
    expect([...new Set(failures)]).toEqual([]);
  });

  it('成就收尾顯示英文成就名，不顯示中文成就名', () => {
    let state = chooseOkinawaGrandmaCg('help');
    for (let step = 0; step < OKINAWA_GRANDMA_CG_SCRIPT.help.length; step += 1) {
      state = advanceOkinawaGrandmaCg(state, OKINAWA_GRANDMA_CG_SCRIPT);
    }
    const html = decodeEntities(render('en', state));
    expect(state.stage).toBe('help-done');
    expect(html).toContain(OKINAWA_GRANDMA_ENCOUNTER.achievement.nameEn);
    expect(html).not.toContain(OKINAWA_GRANDMA_ENCOUNTER.achievement.nameZh);
    expect(chineseResidue(html)).toEqual([]);
  });

  it('中文模式每個階段都顯示中文副行，且不顯示英文副行', () => {
    for (const state of allStates()) {
      const html = decodeEntities(render('zh-TW', state));
      const beat = currentOkinawaGrandmaCgBeat(state, OKINAWA_GRANDMA_CG_SCRIPT);
      if (!beat) continue;
      expect(html).toContain(beat.line.zh);
      expect(html).not.toContain(beat.line.en);
    }
  });
});
