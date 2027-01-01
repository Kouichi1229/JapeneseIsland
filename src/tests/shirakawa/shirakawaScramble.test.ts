import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_CHIEF_LESSON } from '@/data/shirakawa/kasetsu';
import { SHIRAKAWA_CHIEF_SCRAMBLES, shirakawaScramble, shirakawaScrambleAnswerJa } from '@/data/shirakawa/kasetsu/scramble';
import { SHIRAKAWA_VIEW_COPY } from '@/data/shirakawa/uiView';
import {
  clearScramble,
  createScrambleState,
  insertScrambleTile,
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

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const clampSource = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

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

describe('手機版拼字卡：Pointer 拖曳與「＋」中間插入槽', () => {
  const BOARD = read('src/components/islands/shirakawa/ShirakawaScrambleBoard.tsx');
  const BOARD_CODE = clampSource(BOARD);
  const KASETSU_CSS = read('src/styles/shirakawaKasetsu.css');
  const solution = SOLVED_ORDER.tiles.map((_, index) => shirakawaScrambleTileId(SOLVED_ORDER.questionId, index));

  it('移除原生 HTML5 drag & drop，改用 Pointer 事件與 touch-action: none', () => {
    assert.equal(BOARD_CODE.includes('draggable'), false, '不得再掛原生 draggable 屬性');
    assert.equal(/onDragStart|onDragOver|onDrop=/.test(BOARD_CODE), false, '不得再綁 HTML5 拖放事件');
    assert.match(BOARD, /onPointerDown=\{startDrag\(tileId, 'pool', -1\)\}/);
    assert.match(BOARD, /onPointerMove=\{moveDrag\}/);
    assert.match(BOARD, /onPointerUp=\{endDrag\}/);
    assert.match(BOARD, /onPointerCancel=\{endDrag\}/);
    assert.match(KASETSU_CSS, /\.shirakawa-scramble-tile \{\n  touch-action: none;/);
    assert.match(KASETSU_CSS, /\.shirakawa-scramble-slot \{[\s\S]{0,400}?touch-action: none;/);
  });

  it('選中積木後點作答區的「＋」插入點，直接插進句子中間', () => {
    let state = createScrambleState(SOLVED_ORDER, seededRng(SEED));
    // 手機流程：先點兩塊積木（依序排到句尾），最後點的那塊是選中態。
    state = pickScrambleTile(state, solution[0]);
    state = pickScrambleTile(state, solution[1]);
    assert.deepEqual(state.answer, [solution[0], solution[1]]);
    // 再點「solution[0] 與 solution[1] 之間」的插入點（index 1）放入第三塊。
    state = insertScrambleTile(state, solution[2], 1);
    assert.deepEqual(state.answer, [solution[0], solution[2], solution[1]]);
    assert.equal(state.pool.includes(solution[2]), false);
  });

  it('作答區的「＋」插入點夾在每兩塊積木之間，並帶無障礙名稱', () => {
    assert.match(BOARD, /data-scramble-slot=\{index\}/);
    assert.match(BOARD, /const insertSelected = \(index: number\) => \{/);
    assert.match(BOARD, /insertScrambleTile\(current, selectedTile, index\)/);
    assert.match(BOARD, /aria-label=\{viewCopy\.scrambleInsertSlot\}/);
    assert.match(BOARD, /selectedTile && index > 0 && insertSlot\(index\)/);
    assert.match(BOARD, /shirakawa-scramble-tile[^`]*is-selected/);
    assert.match(KASETSU_CSS, /\.shirakawa-scramble-tile\.is-selected \{/);
    assert.match(KASETSU_CSS, /\.shirakawa-scramble-slot \{/);
  });

  it('插入點與選中態文案中英成對，英文版零中文殘留', () => {
    for (const key of ['scrambleInsertHint', 'scrambleInsertSlot'] as const) {
      assert.ok(SHIRAKAWA_VIEW_COPY.zh[key].length > 0, `繁中缺少 ${key}`);
      assert.ok(SHIRAKAWA_VIEW_COPY.en[key].length > 0, `英文缺少 ${key}`);
      assert.equal(hasChinese(SHIRAKAWA_VIEW_COPY.en[key]), false, `英文版 ${key} 有中文殘留`);
    }
    assert.match(BOARD, /viewCopy\.scrambleInsertHint/);
  });
});
