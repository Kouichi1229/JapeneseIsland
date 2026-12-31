import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import KeigoDialogueOverlay from '../../components/world/tea-street/KeigoDialogueOverlay';
import { KEIGO_ACTS, getKeigoAct, type KeigoOption } from '../../data/keigo';
import { KEIGO_UI, KEIGO_UI_TEXT } from '../../data/keigo/ui';
import {
  advanceKeigo,
  answerKeigoOption,
  createKeigoState,
  currentKeigoQuestion,
  type KeigoDialogueState,
} from '../../features/keigo/engine/keigoDialogue';

(globalThis as unknown as { React: typeof React }).React = React;

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;

/** 印章印面與店面招牌是設計字樣，英文版也要保持漢字。 */
const DESIGN_ALLOWLIST = new Set([...KEIGO_UI.sealLines, ...KEIGO_ACTS.map((act) => act.titleJa)]);

const correctOption = (options: KeigoOption[]) => options.find((option) => option.kind === 'correct')!;

function answerCorrect(state: KeigoDialogueState): KeigoDialogueState {
  return answerKeigoOption(state, correctOption(currentKeigoQuestion(state).options).id);
}

/** 走到第一站第二題（keigo-1-2）答對為止：這一題會演「雙手捧上試吃托盤」。 */
function answeredTastingPlate(): KeigoDialogueState {
  let state = createKeigoState(1);
  state = advanceKeigo(answerCorrect(state));
  return answerCorrect(state);
}

/** 第五幕三題全部答對，進入完結公告。 */
function finishedNotice(): KeigoDialogueState {
  let state = createKeigoState(5);
  for (let guard = 0; guard < 8 && state.phase !== 'finished'; guard += 1) {
    state = advanceKeigo(answerCorrect(state));
  }
  return state;
}

function render(state: KeigoDialogueState, english: boolean): string {
  return renderToStaticMarkup(React.createElement(KeigoDialogueOverlay, {
    state,
    english,
    playerName: 'Yuchen',
    onAnswer: () => {},
    onAdvance: () => {},
    onFinishStation: () => {},
    onClaimCertificate: () => {},
    onClose: () => {},
  }));
}

function residueIn(html: string): string[] {
  return [...html.matchAll(/>([^<>]+)</g)]
    .map((match) => match[1].replace(/&[a-z]+;/gi, ' ').trim())
    .filter((value) => HAN.test(value) && !KANA.test(value))
    .filter((value) => !DESIGN_ALLOWLIST.has(value));
}

describe('金澤敬語浮層・三大學習互動與和紙完結公告', () => {
  it('每題 NPC 台詞上方都有對象與立場標籤', () => {
    const html = render(createKeigoState(1), false);
    expect(html).toContain('keigo-context-pill');
    expect(html).toContain(KEIGO_UI.contextPartnerLabel);
    expect(html).toContain(KEIGO_UI.contextGoalLabel);
    expect(html).toContain('店主（長輩・受招待方）');
    expect(html).toContain('抬高對方的動作，表達敬意');
  });

  it('答對後顯示敬語核心高亮與白話積木公式', () => {
    const html = render(answeredTastingPlate(), false);
    expect(html).toContain('keigo-formula-card');
    expect(html).toContain('<mark class="keigo-formula-mark">お持ちします</mark>');
    expect(html).toContain(KEIGO_UI.formulaLabel);
    expect(html).toContain('お ＋ 動詞連用形 ＋ する ＝ 謙譲語（放低自己的動作）');
  });

  it('知識點分支顯示文法正確補充標題，且不把未選選項標成綠色', () => {
    let state = createKeigoState(5);
    state = advanceKeigo(answerCorrect(state));
    const question = currentKeigoQuestion(state);
    const knowledge = question.options.find((option) => option.kind === 'knowledge')!;
    const html = render(answerKeigoOption(state, knowledge.id), false);
    expect(html).toContain(KEIGO_UI_TEXT.knowledgeFeedbackTitle.zh);
    expect(html).not.toContain(KEIGO_UI.correctAdvance);
    expect(html).toContain('keigo-frost-option is-chosen is-knowledge');
    expect(html).not.toContain('keigo-frost-option is-correct');
    expect(html).toContain('致詞常用「〜をもちまして」／書面公告常用「〜をもって」');
    expect(render(answerKeigoOption(state, knowledge.id), true)).toContain('Grammatically Correct! Usage Nuance:');
  });

  it('知識點分支也只出現一張公式卡，分寸說明與公式不會重複堆疊', () => {
    let state = createKeigoState(2);
    state = advanceKeigo(answerCorrect(state));
    const knowledge = currentKeigoQuestion(state).options.find((option) => option.kind === 'knowledge')!;
    const html = render(answerKeigoOption(state, knowledge.id), false);
    expect(html).toContain('keigo-frost-feedback is-knowledge');
    expect(html.match(/keigo-formula-card/g)).toHaveLength(1);
    expect(html).toContain('教えてくださいました');
  });

  it('端菓子／接茶碗／蓋印貼公告答對瞬間演動作徽章，選錯不演', () => {
    const plate = render(answeredTastingPlate(), false);
    expect(plate).toContain('keigo-action-badge');
    expect(plate).toContain('🍡');
    expect(plate).toContain('雙手捧上試吃托盤');

    const wrong = answerKeigoOption(
      createKeigoState(1),
      currentKeigoQuestion(createKeigoState(1)).options.find((option) => option.kind === 'wrong')!.id,
    );
    expect(render(wrong, false)).not.toContain('keigo-action-badge');
  });

  it('完結畫面是和紙毛筆告示牌：三行公告、朱紅方印、朋友頭像與重聽語音', () => {
    const html = render(finishedNotice(), false);
    expect(html).toContain('keigo-washi-board');
    expect(html).toContain('keigo-washi-seal');
    expect(html).toContain('keigo-friend-avatar');
    expect(html).toContain('開店から今日に至るまで、多くのお客様に支えられてまいりました。');
    expect(html).toContain('本日をもって、今年の営業を終了いたします。');
    expect(html).toContain('お礼かたがた、ご挨拶に伺いました。');
    expect(html).toContain('終わった？じゃあ、兼六園に行こう。');
    expect(html).toContain(KEIGO_UI.replayFriendVoice);
    expect(html).toContain(KEIGO_UI.claimCertificate);
    // 第五幕最後一題的蓋印動作徽章也會出現在告示牌上方。
    expect(html).toContain('📜');
  });

  it('英文版浮層零中文殘留（印章印面除外）', () => {
    const states = [
      createKeigoState(1),
      answeredTastingPlate(),
      createKeigoState(3),
      finishedNotice(),
    ];
    for (const state of states) {
      expect(residueIn(render(state, true))).toEqual([]);
    }
    const english = render(answeredTastingPlate(), true);
    expect(english).toContain('Partner');
    expect(english).toContain('Formula');
    expect(english).toContain('Tasting tray offered with both hands');
  });

  it('11 題的浮層在英文模式下都畫得出情境標籤與公式', () => {
    for (const act of KEIGO_ACTS) {
      const state = answerCorrect(createKeigoState(act.id));
      const html = render(state, true);
      expect(html).toContain('keigo-context-pill');
      expect(html).toContain('keigo-formula-card');
      expect(residueIn(html)).toEqual([]);
    }
    expect(getKeigoAct(5).questions).toHaveLength(3);
  });
});
