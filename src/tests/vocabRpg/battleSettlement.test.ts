import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CHAPTER_1_REVIEW, CHAPTER_1_STAGES, chapterPool } from '@/data/vocabRpg/chapters';
import { createDefaultSave } from '@/utils/vocabRpg/progressMigration';
import { wrongWordIdsOf } from '@/utils/vocabRpg/stageFlow';
import { settleBattle, type VocabRpgBattleOutcome } from '@/features/vocabRpg/engine/battleSettlement';
import type { VocabQuestion, VocabRpgReward, VocabRpgStageDef } from '@/utils/vocabRpg/types';

const STAGE: VocabRpgStageDef = CHAPTER_1_STAGES[0];
const pool = chapterPool(STAGE.chapterId);
const [wordA, wordB, wordC] = pool;

function questionFor(wordId: string): VocabQuestion {
  return {
    id: `q-${wordId}`,
    kind: 'reading',
    wordId,
    prompt: '题干',
    options: ['a', 'b', 'c', 'd'],
    answer: 'a',
    answerIndex: 0,
  };
}

const reward = (stars: number, gold = 30): VocabRpgReward => ({ gold, exp: gold * 2, stars, perfect: false });

function outcome(partial: Partial<VocabRpgBattleOutcome> = {}): VocabRpgBattleOutcome {
  return {
    kind: 'victory',
    reward: reward(2),
    wrongWordIds: [],
    lanternSync: false,
    ...partial,
  };
}

describe('單字冒險島戰鬥結算 reducer', () => {
  it('勝利取既有最高星數，重打較低星不會掉星', () => {
    const save = { ...createDefaultSave(), clearedStages: { [STAGE.id]: 3 } };
    const settled = settleBattle({ save, stage: STAGE, questions: [], outcome: outcome({ reward: reward(1) }), locale: 'zh' });
    assert.equal(settled.save.clearedStages[STAGE.id], 3);
    assert.equal(settled.goldEarned, 30);
  });

  it('首次通關寫入本場星數，且不動其他關卡', () => {
    const save = createDefaultSave();
    const settled = settleBattle({ save, stage: STAGE, questions: [], outcome: outcome({ reward: reward(2) }), locale: 'zh' });
    assert.equal(settled.save.clearedStages[STAGE.id], 2);
    assert.equal(settled.pendingReward, null);
    assert.deepEqual(settled.drillQuestions, []);
    assert.deepEqual(settled.notebookWrongWordIds, []);
  });

  it('勝利不會產生待領獎勵，也不會蓋掉原存檔物件', () => {
    const save = createDefaultSave();
    const settled = settleBattle({
      save,
      stage: STAGE,
      questions: [],
      outcome: outcome({ pendingReward: reward(1, 15) }),
      locale: 'zh',
    });
    assert.equal(settled.pendingReward, null);
    assert.equal(save.clearedStages[STAGE.id], undefined);
  });

  it('撤退保留待領獎勵，並用本場錯題產生特訓題（seed 固定為 drill）', () => {
    const save = createDefaultSave();
    const settled = settleBattle({
      save,
      stage: STAGE,
      questions: [questionFor(wordA.id)],
      outcome: outcome({
        kind: 'retreat',
        reward: reward(0, 15),
        pendingReward: reward(0, 15),
        wrongWordIds: [wordA.id, wordB.id],
      }),
      locale: 'zh',
    });
    assert.equal(settled.pendingReward?.gold, 15);
    assert.equal(settled.goldEarned, 15);
    assert.equal(settled.save.clearedStages[STAGE.id], undefined);
    assert.deepEqual(wrongWordIdsOf(settled.save, STAGE.chapterId).sort(), [wordA.id, wordB.id].sort());
    assert.ok(settled.drillQuestions.length > 0);
    assert.deepEqual(
      [...new Set(settled.drillQuestions.map((question) => question.wordId))].sort(),
      [wordA.id, wordB.id].sort(),
    );
    // 同一組輸入必須產生完全相同的特訓題（純函式）。
    const again = settleBattle({
      save,
      stage: STAGE,
      questions: [questionFor(wordA.id)],
      outcome: outcome({
        kind: 'retreat',
        reward: reward(0, 15),
        pendingReward: reward(0, 15),
        wrongWordIds: [wordA.id, wordB.id],
      }),
      locale: 'zh',
    });
    assert.deepEqual(again.drillQuestions, settled.drillQuestions);
  });

  it('撤退但沒有錯題時不產生特訓題', () => {
    const settled = settleBattle({
      save: createDefaultSave(),
      stage: STAGE,
      questions: [],
      outcome: outcome({ kind: 'retreat', reward: reward(0, 0), wrongWordIds: [] }),
      locale: 'zh',
    });
    assert.deepEqual(settled.drillQuestions, []);
    assert.equal(settled.pendingReward, null);
  });

  it('錯題淨化戰只移除這次答對的單字，答錯的仍留在錯題清單', () => {
    const save = {
      ...createDefaultSave(),
      chapterWrongWordIds: { [STAGE.chapterId]: [wordA.id, wordB.id, wordC.id] },
    };
    const settled = settleBattle({
      save,
      stage: CHAPTER_1_REVIEW,
      questions: [questionFor(wordA.id), questionFor(wordB.id), questionFor(wordC.id)],
      outcome: outcome({ wrongWordIds: [wordB.id] }),
      locale: 'zh',
    });
    assert.deepEqual([...settled.purifiedWordIds].sort(), [wordA.id, wordC.id].sort());
    assert.deepEqual(wrongWordIdsOf(settled.save, STAGE.chapterId), [wordB.id]);
  });

  it('一般關卡答對的題目不會淨化既有錯題', () => {
    const save = {
      ...createDefaultSave(),
      chapterWrongWordIds: { [STAGE.chapterId]: [wordA.id] },
    };
    const settled = settleBattle({
      save,
      stage: STAGE,
      questions: [questionFor(wordA.id)],
      outcome: outcome({ wrongWordIds: [] }),
      locale: 'zh',
    });
    assert.deepEqual(settled.purifiedWordIds, []);
    assert.deepEqual(wrongWordIdsOf(settled.save, STAGE.chapterId), [wordA.id]);
  });

  it('錯題淨化戰答錯的單字會補回錯題清單', () => {
    const save = {
      ...createDefaultSave(),
      chapterWrongWordIds: { [STAGE.chapterId]: [wordA.id] },
    };
    const settled = settleBattle({
      save,
      stage: CHAPTER_1_REVIEW,
      questions: [questionFor(wordA.id), questionFor(wordB.id)],
      outcome: outcome({ wrongWordIds: [wordB.id] }),
      locale: 'zh',
    });
    assert.deepEqual(settled.purifiedWordIds, [wordA.id]);
    assert.deepEqual(wrongWordIdsOf(settled.save, STAGE.chapterId), [wordB.id]);
  });

  it('奧義同步且本場有錯題時，才回傳要寫進錯題本的單字', () => {
    const withSync = settleBattle({
      save: createDefaultSave(),
      stage: STAGE,
      questions: [],
      outcome: outcome({ wrongWordIds: [wordA.id], lanternSync: true }),
      locale: 'zh',
    });
    assert.deepEqual(withSync.notebookWrongWordIds, [wordA.id]);

    const withoutSync = settleBattle({
      save: createDefaultSave(),
      stage: STAGE,
      questions: [],
      outcome: outcome({ wrongWordIds: [wordA.id], lanternSync: false }),
      locale: 'zh',
    });
    assert.deepEqual(withoutSync.notebookWrongWordIds, []);
  });

  it('結算不修改傳入的存檔物件', () => {
    const save = createDefaultSave();
    const snapshot = JSON.stringify(save);
    settleBattle({
      save,
      stage: CHAPTER_1_REVIEW,
      questions: [questionFor(wordA.id)],
      outcome: outcome({ wrongWordIds: [wordB.id], reward: reward(3) }),
      locale: 'en',
    });
    assert.equal(JSON.stringify(save), snapshot);
  });
});
