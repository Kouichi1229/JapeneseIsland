import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';
import { KEIGO_ACTS, KEIGO_FRIEND_ENDING, KEIGO_TOTAL_QUESTIONS, getKeigoAct } from '@/data/keigo';
import {
  advanceKeigo,
  advanceToNextKeigoAct,
  answerKeigoOption,
  composeKeigoBlank,
  createKeigoState,
  currentKeigoQuestion,
  keigoOverallQuestionNumber,
} from '@/features/keigo/engine/keigoDialogue';
import type { KeigoActId, KeigoOption } from '@/data/keigo';

const correctOption = (options: KeigoOption[]) => options.find((option) => option.kind === 'correct')!;

function answerAndAdvance(state: ReturnType<typeof createKeigoState>) {
  const correct = correctOption(currentKeigoQuestion(state).options);
  return advanceKeigo(answerKeigoOption(state, correct.id));
}

describe('金澤茶街敬語五幕', () => {
  it('五幕共 11 題，站點順序對應和菓子店→茶屋→旅館→會議→佈告板', () => {
    assert.equal(KEIGO_ACTS.length, 5);
    assert.equal(KEIGO_TOTAL_QUESTIONS, 11);
    assert.deepEqual(KEIGO_ACTS.map((act) => act.stationId), ['wagashi', 'tea-house', 'inn', 'meeting', 'board']);
    assert.deepEqual(KEIGO_ACTS.map((act) => act.questions.length), [2, 2, 2, 2, 3]);
  });

  it('每題都有唯一正確選項，選項至少 3 個且 wrong 都有提示', () => {
    for (const act of KEIGO_ACTS) {
      for (const question of act.questions) {
        assert.equal(question.options.filter((option) => option.kind === 'correct').length, 1, question.id);
        assert.ok(question.options.length >= 3, question.id);
        for (const option of question.options.filter((entry) => entry.kind === 'wrong')) {
          assert.ok(option.hintZh && option.hintEn, `${question.id}/${option.id} 缺提示`);
          assert.ok(option.emoji, `${question.id}/${option.id} 缺 emoji`);
        }
      }
    }
  });

  it('選錯停在原題、不前進，並留下錯誤回饋', () => {
    const state = createKeigoState(1);
    const wrong = currentKeigoQuestion(state).options.find((option) => option.kind === 'wrong')!;
    const next = answerKeigoOption(state, wrong.id);
    assert.equal(next.questionIndex, 0);
    assert.equal(next.phase, 'asking');
    assert.equal(next.outcome, 'wrong');
    assert.equal(next.selectedOptionId, wrong.id);
  });

  it('選對前進到下一題；知識點分支也前進', () => {
    const state = createKeigoState(1);
    const correct = correctOption(currentKeigoQuestion(state).options);
    const answered = answerKeigoOption(state, correct.id);
    assert.equal(answered.phase, 'answered');
    const next = advanceKeigo(answered);
    assert.equal(next.questionIndex, 1);
    assert.equal(next.phase, 'asking');

    const act2State = answerAndAdvance(createKeigoState(2));
    const knowledge = getKeigoAct(2).questions[1].options.find((option) => option.kind === 'knowledge')!;
    const onKnowledge = answerKeigoOption(act2State, knowledge.id);
    assert.equal(onKnowledge.outcome, 'knowledge');
    assert.equal(onKnowledge.phase, 'answered');
  });

  it('本幕最後一題答對後完成本幕，可前往下一幕', () => {
    let state = createKeigoState(1);
    state = answerAndAdvance(state);
    state = answerAndAdvance(state);
    assert.equal(state.phase, 'act-complete');
    assert.deepEqual(state.completedActIds, [1]);
    const next = advanceToNextKeigoAct(state);
    assert.equal(next.actId, 2);
    assert.equal(next.questionIndex, 0);
    assert.equal(next.phase, 'asking');
  });

  it('第五幕最後一題答對才蓋章並進入朋友結尾', () => {
    let state = createKeigoState(5);
    for (let index = 0; index < 2; index += 1) state = answerAndAdvance(state);
    assert.equal(state.announcementStamped, false);
    assert.equal(state.phase, 'asking');
    state = answerAndAdvance(state);
    assert.equal(state.phase, 'finished');
    assert.equal(state.announcementStamped, true);
    assert.ok(state.completedActIds.includes(5));
  });

  it('從第一幕一路答對可走完 11 題並收尾', () => {
    let state = createKeigoState(1);
    let guard = 0;
    while (state.phase !== 'finished' && guard < 40) {
      guard += 1;
      if (state.phase === 'act-complete') state = advanceToNextKeigoAct(state);
      else state = answerAndAdvance(state);
    }
    assert.equal(state.phase, 'finished');
    assert.equal(state.announcementStamped, true);
    assert.equal(state.completedActIds.length, 5);
  });

  it('浮層顯示跨五幕總題號（第 2 幕第 1 題＝3／11）', () => {
    assert.equal(keigoOverallQuestionNumber(createKeigoState(1)), 1);
    assert.equal(keigoOverallQuestionNumber(createKeigoState(2)), 3);
    assert.equal(keigoOverallQuestionNumber(createKeigoState(5)), 9);
  });

  it('第五幕填空句可組成完整公告', () => {
    const act = getKeigoAct(5);
    const first = act.questions[0];
    const answer = correctOption(first.options);
    assert.equal(composeKeigoBlank(first.blankJa, answer), '開店から今日に至るまで、多くのお客様に支えられてまいりました。');
    assert.equal(composeKeigoBlank(undefined, answer), '');
  });

  it('14 個語音檔都存在且全部被劇本引用', () => {
    const voices = new Set<string>();
    for (const act of KEIGO_ACTS) {
      for (const question of act.questions) {
        if (question.npcVoice) voices.add(question.npcVoice);
        if (question.answerVoice) voices.add(question.answerVoice);
      }
    }
    voices.add(KEIGO_FRIEND_ENDING.voice);
    assert.equal(voices.size, 14);
    for (const voice of voices) {
      assert.ok(existsSync(`public/audio/kanazawa/${voice}.mp3`), `缺音檔 ${voice}.mp3`);
    }
  });

  it('每題 NPC 台詞都有串場語音，不會只有字幕沒有聲音', () => {
    for (const act of KEIGO_ACTS) {
      for (const question of act.questions) {
        if (!question.npcLineJa) continue;
        assert.ok(question.npcVoice, `${question.id} 缺 NPC 語音`);
      }
    }
  });

  it('第五幕以外不播放整句答案語音，玩家選句維持文字', () => {
    const answerVoices = KEIGO_ACTS
      .filter((act) => act.id !== 5)
      .flatMap((act) => act.questions)
      .filter((question) => question.answerVoice);
    assert.equal(answerVoices.length, 0);
  });

  it('每個幕別都能由 id 取得，非法 id 回退第一幕', () => {
    for (const id of [1, 2, 3, 4, 5] as KeigoActId[]) assert.equal(getKeigoAct(id).id, id);
    assert.equal(getKeigoAct(9 as KeigoActId).id, 1);
  });
});
