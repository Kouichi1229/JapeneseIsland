// @vitest-environment jsdom
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { TEMPLE_PILGRIMAGE_STEPS, templeStep, type TempleStepId } from '@/data/culture/templePilgrimage';
import {
  answerTempleBellQuestion,
  createTempleBellQuestState,
  strikeTempleBellByHand,
  templeBellCurrentQuestion,
  templeBellQuestionCount,
  type TempleBellQuestState,
} from '@/features/culture/temple/engine/templeBellQuest';
import TemplePilgrimagePanel from '@/components/islands/temple-joya/panels/TemplePilgrimagePanel';
import TempleStepPanel from '@/components/islands/temple-joya/panels/TempleStepPanel';
import TempleBellQuestPanel from '@/components/islands/temple-joya/panels/TempleBellQuestPanel';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as unknown as { React: typeof React }).React = React;

const h = React.createElement;
const HAN = /[\u3400-\u9fff]/;
const noop = () => {};

/** 日文原文（`lang="ja"`）本來就是漢字，檢查英文殘留前先整段移除。 */
function stripJapanese(html: string): string {
  return html.replace(/<([a-z]+)[^>]*\blang="ja"[^>]*>[\s\S]*?<\/\1>/gi, '');
}

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  window.localStorage.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

/** 用 `?lang=` 指定語系，讓 `LocaleProvider` 一掛載就切到該語言。 */
function render(node: React.ReactElement, locale: 'zh-TW' | 'en' = 'zh-TW'): string {
  window.history.replaceState({}, '', `/island/temple-joya?lang=${locale}`);
  act(() => root.render(h(LocaleProvider, null, node)));
  return host.innerHTML;
}

function approach(overrides: Record<string, unknown> = {}) {
  return h(TemplePilgrimagePanel, {
    currentStep: 'sanmon',
    completedSteps: [],
    goshuinOwned: false,
    templeId: 'asakusa-kinryu',
    signatureDone: false,
    onSelectStep: noop,
    onOpenGoshuin: noop,
    onOpenBell: noop,
    onOpenSignature: noop,
    ...overrides,
  });
}

function stepPanel(stepId: TempleStepId, overrides: Record<string, unknown> = {}) {
  return h(TempleStepPanel, {
    step: templeStep(stepId),
    isLastStep: templeStep(stepId).order === 5,
    gesturePlaying: false,
    goshuinOwned: false,
    onGesture: noop,
    onNext: noop,
    onOpenBell: noop,
    onClaimGoshuin: noop,
    onClose: noop,
    ...overrides,
  });
}

function bellPanel(state: TempleBellQuestState) {
  return h(TempleBellQuestPanel, {
    state,
    onAnswer: noop,
    onAdvance: noop,
    onFinalStrike: noop,
    onHandStrike: noop,
    onModeChange: noop,
    onReplay: noop,
    onClose: noop,
  });
}

describe('古寺五步參拜面板', () => {
  it('右側動線列出五步，標出目前這一步並顯示御朱印獎勵', () => {
    const html = render(approach());
    for (const step of TEMPLE_PILGRIMAGE_STEPS) expect(html).toContain(step.nameJa);
    expect(html).toContain('is-current');
    expect(html).toContain('shrine-approach is-temple');
    expect(html).toContain('領取御朱印');
    expect(html).toContain('60');
    expect(html).toContain('108 除夜鐘');
    expect(html).toContain('temple-bell-entry');
  });

  it('已收藏御朱印後按鈕改成已收藏，五格全亮', () => {
    const html = render(approach({
      goshuinOwned: true,
      completedSteps: TEMPLE_PILGRIMAGE_STEPS.map((step) => step.id),
    }));
    expect(html).toContain('御朱印已收藏');
    expect(html).toContain('is-owned');
    expect(html).toContain('is-done');
  });

  it('英文版面板零中文殘留', () => {
    const html = render(approach(), 'en');
    expect(HAN.test(stripJapanese(html))).toBe(false);
    expect(html).toContain('Receive the goshuin');
    expect(html).toContain('108 New Year bells');
  });
});

describe('古寺步驟彈窗', () => {
  it('山門一禮說明鳥居與山門之別，並有 3D 動作按鈕', () => {
    const html = render(stepPanel('sanmon'));
    expect(html).toContain('山門');
    expect(html).toContain('鳥居');
    expect(html).toContain('門檻');
    expect(html).toContain('temple-step-actions');
  });

  it('常香爐列出撥煙的兩句日文祈福語', () => {
    const html = render(stepPanel('censer'));
    expect(html).toContain('頭が良くなりますように');
    expect(html).toContain('体が丈夫になりますように');
  });

  it('大本堂標註不可拍手，納經所給領印說明', () => {
    expect(render(stepPanel('hondo'))).toContain('temple-no-clap-badge');
    expect(render(stepPanel('nokyosho'))).toContain('temple-step-note');
  });

  it('英文版步驟彈窗零中文殘留', () => {
    const html = render(stepPanel('hondo'), 'en');
    expect(HAN.test(stripJapanese(html))).toBe(false);
  });
});

describe('108 除夜鐘雙模式面板', () => {
  it('快問快答模式顯示第一題與 0 / 108 進度', () => {
    const state = createTempleBellQuestState(() => 0.35);
    const html = render(bellPanel(state));
    expect(html).toContain(templeBellCurrentQuestion(state).promptJa);
    expect(html).toContain('0 / 108');
    expect(html).toContain('temple-bell-mode is-active');
    expect(html).toContain(`${templeBellQuestionCount(state)} 問`);
  });

  it('答對第一題後一定出現「下一題 →」按鈕，回饋與按鈕同一列不會卡題', () => {
    const state = createTempleBellQuestState(() => 0.35);
    const answered = answerTempleBellQuestion(state, templeBellCurrentQuestion(state).answerId).state;
    const html = render(bellPanel(answered));
    expect(html).toContain('答對了，撞鐘一次，煩惱消散。');
    expect(html).toContain('temple-bell-feedback-row');
    expect(html).toContain('temple-bell-next');
    expect(html).toContain('下一題 →');
  });

  it('英文版答對後同樣看得到下一步按鈕', () => {
    const state = createTempleBellQuestState(() => 0.35);
    const answered = answerTempleBellQuestion(state, templeBellCurrentQuestion(state).answerId).state;
    const html = render(bellPanel(answered), 'en');
    expect(html).toContain('Next question →');
    expect(HAN.test(stripJapanese(html))).toBe(false);
  });

  it('十題答完後出現親手敲第 108 下的按鈕', () => {
    const html = render(bellPanel({
      ...createTempleBellQuestState(() => 0.35),
      correctCount: templeBellQuestionCount(createTempleBellQuestState()),
      quizProgress: 107,
      awaitingFinalStrike: true,
    }));
    expect(html).toContain('107 / 108');
    expect(html).toContain('temple-bell-final-button');
    expect(html).toContain('親手敲響第 108 響新年鐘聲');
  });

  it('親手連敲模式有撞木按鈕，滿 108 下顯示隱藏稱號', () => {
    let state: TempleBellQuestState = { ...createTempleBellQuestState(() => 0.35), mode: 'hand' };
    for (let i = 0; i < 108; i += 1) state = strikeTempleBellByHand(state);
    const html = render(bellPanel(state));
    expect(html).toContain('108 / 108');
    expect(html).toContain('temple-bell-strike-button');
    expect(html).toContain('temple-bell-ascetic');
    expect(html).toContain('除夜苦行僧');
  });

  it('英文版鐘樓面板零中文殘留', () => {
    const html = render(bellPanel(createTempleBellQuestState(() => 0.35)), 'en');
    expect(HAN.test(stripJapanese(html))).toBe(false);
  });
});
