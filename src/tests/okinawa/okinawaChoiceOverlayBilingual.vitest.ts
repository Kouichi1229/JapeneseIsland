import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ShuriInnStayPanel from '../../components/islands/okinawa/shuri/ShuriInnStayPanel';
import OkinawaGrandmaCgPanel from '../../components/islands/okinawa/casual/OkinawaGrandmaCgPanel';
import { getOkinawaCasualCopy } from '../../components/islands/okinawa/casual/okinawaCasualCopy';
import {
  OKINAWA_CASUAL_NPCS,
  OKINAWA_GRANDMA_CG_SCRIPT,
  OKINAWA_GRANDMA_NPC_ID,
} from '../../data/okinawa/travelCasualChats';
import {
  currentOkinawaGrandmaCgBeat,
  okinawaGrandmaCgProgress,
} from '../../features/okinawa/travelChats/grandmaCgFlow';
import { OKINAWA_INN_STAY_ACTS } from '../../data/okinawa/shuriInnStay';
import type { OkinawaInnStayController } from '../../features/okinawa/hooks/useOkinawaInnStay';

(globalThis as unknown as { React: typeof React }).React = React;

const grandma = OKINAWA_CASUAL_NPCS.find((npc) => npc.id === OKINAWA_GRANDMA_NPC_ID) ?? OKINAWA_CASUAL_NPCS[0];
const welcome = OKINAWA_INN_STAY_ACTS[0];

function innController(): OkinawaInnStayController {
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
  };
}

function decode(html: string): string {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function optionMarkup(html: string): string[] {
  return [...html.matchAll(/<button[^>]*class="okinawa-choice-option[^"]*"[\s\S]*?<\/button>/g)].map((m) => m[0]);
}

function optionTexts(button: string): { label: string; sub: string } {
  const label = /class="okinawa-choice-option-label"[^>]*>([\s\S]*?)<\/span>/.exec(button)?.[1] ?? '';
  const sub = /class="okinawa-choice-option-sub"[^>]*>([\s\S]*?)<\/span>/.exec(button)?.[1] ?? '';
  return { label: decode(label.replace(/<[^>]+>/g, '')), sub: decode(sub.replace(/<[^>]+>/g, '')) };
}

describe('沖繩選項浮層：兩個對話、兩種語言都完整可見', () => {
  it('民宿第一幕：每個選項都有日文主行與中文副行，且上下堆疊成一欄', () => {
    const html = renderToStaticMarkup(React.createElement(ShuriInnStayPanel, {
      locale: 'zh-TW',
      inn: innController(),
      onExit: () => {},
    }));

    const options = optionMarkup(html);
    expect(options.length).toBe(welcome.replies?.length ?? 0);
    expect(options.length).toBeGreaterThan(1);
    expect(html).toContain('class="okinawa-choice-options"');
    expect(html).not.toContain('is-row');

    welcome.replies?.forEach((reply, index) => {
      const texts = optionTexts(options[index]);
      expect(texts.label).toBe(reply.label.ja);
      expect(texts.sub).toBe(reply.label.zh);
    });
  });

  it('老奶奶提問：每個選項都有中文標題與日文副行', () => {
    const copy = getOkinawaCasualCopy('zh-TW');
    const state = { stage: 'choice' as const, line: 0 };
    const html = renderToStaticMarkup(React.createElement(OkinawaGrandmaCgPanel, {
      npc: grandma,
      locale: 'zh-TW',
      copy,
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

    const options = optionMarkup(html);
    expect(options.length).toBe(2);
    expect(html).not.toContain('is-row');

    expect(optionTexts(options[0]).label).toBe(copy.helpChoice);
    expect(optionTexts(options[0]).sub).toBe(OKINAWA_GRANDMA_CG_SCRIPT.choices.help.jp);
    expect(optionTexts(options[1]).label).toBe(copy.declineChoice);
    expect(optionTexts(options[1]).sub).toBe(OKINAWA_GRANDMA_CG_SCRIPT.choices.decline.jp);
  });
});
