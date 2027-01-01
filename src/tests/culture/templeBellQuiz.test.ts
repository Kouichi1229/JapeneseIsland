import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  TEMPLE_BELL,
  TEMPLE_BELL_QUESTION_POOL,
  TEMPLE_BONNOU_WORDS,
} from '@/data/culture/templeBellQuest';
import {
  answerTempleBellQuestion,
  createTempleBellQuestState,
  prepareTempleBellQuizOnOpen,
  restartTempleBellQuiz,
  templeBellCurrentQuestion,
} from '@/features/culture/temple/engine/templeBellQuest';
import {
  TEMPLE_BELL_QUIZ_SIZE,
  drawTempleBellQuiz,
  templeBellShuffle,
} from '@/features/culture/temple/engine/templeBellQuizSession';

describe('108 除夜鐘：隨機題庫與抽題', () => {
  it('題庫擴充到 30 題以上，涵蓋神社與寺廟之別、參拜禮節與煩惱詞彙', () => {
    assert.ok(TEMPLE_BELL_QUESTION_POOL.length >= 30, `題庫只有 ${TEMPLE_BELL_QUESTION_POOL.length} 題`);
    for (const category of ['culture', 'manners', 'bonnou'] as const) {
      assert.ok(
        TEMPLE_BELL_QUESTION_POOL.some((question) => question.category === category),
        `缺少 ${category} 類題目`,
      );
    }
    for (const ja of ['迷い', '焦り', '執着', '嫉妬', '怠け心', '見栄']) {
      assert.ok(TEMPLE_BONNOU_WORDS.some((word) => word.ja === ja), `缺少煩惱詞 ${ja}`);
    }
    const ids = new Set<string>();
    for (const question of TEMPLE_BELL_QUESTION_POOL) {
      assert.equal(ids.has(question.id), false, `題目 id 重複：${question.id}`);
      ids.add(question.id);
      assert.equal(question.options.length, 4);
      assert.ok(question.options.some((option) => option.id === question.answerId));
      assert.equal(new Set(question.options.map((option) => option.id)).size, 4);
      for (const value of [question.promptJa, question.promptZh, question.promptEn, question.hintZh, question.hintEn]) {
        assert.ok(value.length > 0, `${question.id} 有空白欄位`);
      }
      assert.ok(
        TEMPLE_BONNOU_WORDS.some((word) => word.ja === question.bonnouJa),
        `${question.id} 的煩惱詞 ${question.bonnouJa} 不在百八煩惱表裡`,
      );
    }
  });

  it('每次開啟挑戰隨機抽十題，且每題四個選項順序被打散', () => {
    const first = drawTempleBellQuiz(() => 0.11);
    const second = drawTempleBellQuiz(() => 0.87);
    assert.equal(first.length, TEMPLE_BELL_QUIZ_SIZE);
    assert.equal(new Set(first.map((question) => question.id)).size, TEMPLE_BELL_QUIZ_SIZE, '同一輪不重複出題');
    assert.notDeepEqual(
      first.map((question) => question.id),
      second.map((question) => question.id),
      '不同亂數應該抽到不同題目',
    );
    const shuffledSomewhere = first.some((question) => (
      question.options.map((option) => option.id).join('') !== 'abcd'
    ));
    assert.ok(shuffledSomewhere, '選項順序必須被打散');
    for (const question of first) {
      assert.equal(question.options.length, 4);
      assert.ok(question.options.some((option) => option.id === question.answerId), '洗牌後仍要對得上答案');
    }
  });

  it('洗牌不會動到來源陣列，答案索引也跟著選項移動', () => {
    const source = [1, 2, 3, 4, 5];
    const shuffled = templeBellShuffle(source, () => 0.42);
    assert.deepEqual(source, [1, 2, 3, 4, 5]);
    assert.deepEqual([...shuffled].sort((a, b) => a - b), source);
    const state = createTempleBellQuestState(() => 0.5);
    const question = templeBellCurrentQuestion(state);
    const answer = question.options.find((option) => option.id === question.answerId);
    assert.ok(answer, '正確答案必須留在選項裡');
  });

  it('開啟面板時重抽題目，但半途的作答進度不會被洗掉', () => {
    const fresh = createTempleBellQuestState(() => 0.1);
    const refreshed = prepareTempleBellQuizOnOpen(fresh, () => 0.9);
    assert.notDeepEqual(
      refreshed.questions.map((question) => question.id),
      fresh.questions.map((question) => question.id),
    );
    const started = answerTempleBellQuestion(fresh, templeBellCurrentQuestion(fresh).answerId).state;
    const kept = prepareTempleBellQuizOnOpen(started, () => 0.9);
    assert.equal(kept.correctCount, 1);
    assert.deepEqual(kept.questions.map((question) => question.id), fresh.questions.map((question) => question.id));
    const replayed = restartTempleBellQuiz(kept, () => 0.7);
    assert.equal(replayed.correctCount, 0);
    assert.equal(replayed.quizProgress, 0);
    assert.equal(replayed.questions.length, TEMPLE_BELL_QUIZ_SIZE);
  });

});
