import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SHIRAKAWA_CHIEF_LESSON } from '@/data/shirakawa/kasetsu';
import { SHIRAKAWA_CHIEF_SCRAMBLES, shirakawaScramble, shirakawaScrambleAnswerJa } from '@/data/shirakawa/kasetsu/scramble';
import {
  clearScramble,
  createScrambleState,
  pickScrambleTile,
  returnScrambleTile,
  scrambleAnswerJa,
  scrambleFilled,
  shirakawaScrambleTileId,
  scrambleTileIndex,
  scrambleTileIsKey,
  shuffleScrambleTileIds,
  submitScramble,
} from '@/features/shirakawa/engine/shirakawaScramble';

const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
const hasChinese = (value: string) => HAN.test(value) && !KANA.test(value);

/** 固定序列的假隨機：讓打散結果可重現。 */
function seededRng(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

const solvedOrder = shirakawaScramble('shirakawa-chief-6');
assert.ok(solvedOrder, 'shirakawa-chief-6 缺少語序積木');
const SOLVED_ORDER = solvedOrder;
const SEED = 20251231;

describe('村長語序重組題庫', () => {
  it('九題各有一組 4～6 塊語塊，拼接後與正確解答句逐字相同', () => {
    assert.equal(SHIRAKAWA_CHIEF_SCRAMBLES.length, 9);
    assert.equal(SHIRAKAWA_CHIEF_LESSON.questions.length, 9);
    for (const question of SHIRAKAWA_CHIEF_LESSON.questions) {
      const scramble = shirakawaScramble(question.id);
      assert.ok(scramble, `${question.id} 缺少語序積木`);
      assert.ok(scramble.tiles.length >= 4 && scramble.tiles.length <= 6, `${question.id} 語塊數不在 4～6`);
      const answer = question.options.find((option) => option.kind === 'correct');
      assert.ok(answer, `${question.id} 缺少正確選項`);
      assert.equal(shirakawaScrambleAnswerJa(scramble), answer.labelJa);
      for (const fragment of scramble.highlight) {
        assert.ok(shirakawaScrambleAnswerJa(scramble).includes(fragment), `${question.id} 高亮語塊不在句子裡`);
      }
    }
  });

  it('每題都有接續規則提示與語氣情境解析，英文版零中文殘留', () => {
    for (const scramble of SHIRAKAWA_CHIEF_SCRAMBLES) {
      assert.ok(scramble.hintZh.length > 0);
      assert.ok(scramble.hintEn.length > 0);
      assert.ok(scramble.usageZh.length > 0);
      assert.ok(scramble.usageEn.length > 0);
      assert.equal(hasChinese(scramble.hintEn), false, `${scramble.questionId} 英文提示含中文`);
      assert.equal(hasChinese(scramble.usageEn), false, `${scramble.questionId} 英文解析含中文`);
    }
  });

  it('語塊 id 以題號與索引組成，可反查正解索引', () => {
    assert.equal(shirakawaScrambleTileId('shirakawa-chief-6', 2), 'shirakawa-chief-6-tile-2');
    assert.ok(SOLVED_ORDER);
    assert.equal(scrambleTileIndex(SOLVED_ORDER, 'shirakawa-chief-6-tile-2'), 2);
    assert.equal(scrambleTileIndex(SOLVED_ORDER, 'not-a-tile'), -1);
    assert.equal(scrambleTileIsKey(SOLVED_ORDER, 'shirakawa-chief-6-tile-2'), true);
    assert.equal(scrambleTileIsKey(SOLVED_ORDER, 'shirakawa-chief-6-tile-0'), false);
  });
});

describe('語序重組狀態機', () => {
  it('進場時打散，且不會一開場就是正解語序', () => {
    const ids = ['a', 'b', 'c', 'd'];
    const shuffled = shuffleScrambleTileIds(ids, () => 0.999);
    assert.deepEqual([...shuffled].sort(), [...ids].sort());
    assert.notDeepEqual(shuffled, ids);
    const state = createScrambleState(SOLVED_ORDER, seededRng(SEED));
    assert.equal(state.pool.length, SOLVED_ORDER.tiles.length);
    assert.equal(state.answer.length, 0);
    assert.equal(state.outcome, 'idle');
    assert.notDeepEqual(state.pool, SOLVED_ORDER.tiles.map((_, index) => shirakawaScrambleTileId(SOLVED_ORDER.questionId, index)));
  });

  it('點擊積木依序飛進作答區，點上方積木退回下方', () => {
    let state = createScrambleState(SOLVED_ORDER, seededRng(SEED));
    const first = state.pool[0];
    state = pickScrambleTile(state, first);
    assert.deepEqual(state.answer, [first]);
    assert.equal(state.pool.includes(first), false);

    state = returnScrambleTile(state, 0);
    assert.deepEqual(state.answer, []);
    assert.equal(state.pool.includes(first), true);

    state = pickScrambleTile(state, 'not-a-tile');
    assert.deepEqual(state.answer, []);
  });

  it('拼滿所有積木才能送出，拼對鎖成 correct', () => {
    let state = createScrambleState(SOLVED_ORDER, seededRng(SEED));
    assert.equal(scrambleFilled(state), false);
    assert.equal(submitScramble(state, SOLVED_ORDER).outcome, 'idle');

    for (const id of SOLVED_ORDER.tiles.map((_, index) => shirakawaScrambleTileId(SOLVED_ORDER.questionId, index))) {
      state = pickScrambleTile(state, id);
    }
    assert.equal(scrambleFilled(state), true);
    const solved = submitScramble(state, SOLVED_ORDER);
    assert.equal(solved.outcome, 'correct');
    assert.equal(solved.wrongIndex, null);
    assert.equal(scrambleAnswerJa(solved, SOLVED_ORDER), shirakawaScrambleAnswerJa(SOLVED_ORDER));
    // 拼對後再點積木或清空都不會破壞結果。
    assert.deepEqual(pickScrambleTile(solved, solved.answer[0]), solved);
    assert.deepEqual(clearScramble(solved, SOLVED_ORDER), solved);
  });

  it('拼錯標示第一個出錯位置，保留積木讓玩家重試', () => {
    let state = createScrambleState(SOLVED_ORDER, seededRng(SEED));
    const ids = SOLVED_ORDER.tiles.map((_, index) => shirakawaScrambleTileId(SOLVED_ORDER.questionId, index));
    const wrongOrder = [ids[0], ids[2], ids[1], ...ids.slice(3)];
    for (const id of wrongOrder) state = pickScrambleTile(state, id);
    const checked = submitScramble(state, SOLVED_ORDER);
    assert.equal(checked.outcome, 'wrong');
    assert.equal(checked.wrongIndex, 1);
    assert.equal(checked.answer.length, ids.length);
    assert.equal(checked.pool.length, 0);
    // 退回出錯的那一塊再重新排，就回到 idle。
    const retried = returnScrambleTile(checked, 1);
    assert.equal(retried.outcome, 'idle');
    assert.equal(retried.wrongIndex, null);
  });

  it('清空重排把所有積木退回並重新打散', () => {
    let state = createScrambleState(SOLVED_ORDER, seededRng(SEED));
    state = pickScrambleTile(state, state.pool[0]);
    state = pickScrambleTile(state, state.pool[0]);
    const cleared = clearScramble(state, SOLVED_ORDER, seededRng(SEED + 7));
    assert.deepEqual(cleared.answer, []);
    assert.equal(cleared.pool.length, SOLVED_ORDER.tiles.length);
    assert.equal(cleared.outcome, 'idle');
  });
});
