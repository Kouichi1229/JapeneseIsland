import { describe, expect, it } from 'vitest';
import {
  chapterBoss,
  chapterPool,
  chapterReview,
  chapterStages,
  findStageDef,
  stageWords,
} from '../../data/vocabRpg/chapters';
import { VOCAB_MID_N3 } from '../../data/vocabRpg/vocab-mid-n3';
import { semanticCategoryOf } from '../../data/vocabRpg/semanticCategories';
import { blankSentence, generateQuestions } from '../../utils/vocabRpg/questionGenerator';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';
import {
  applyStageClear,
  bossUnlocked,
  chapterProgressPercent,
  clearedStageCount,
  isChapterUnlocked,
  isStageUnlocked,
  nextStageId,
  wrongWordIdsOf,
} from '../../utils/vocabRpg/stageFlow';
import { BOSS_TIME_LIMIT_MS, CHAPTER_2_ID, MID_BOSS_ENEMY_HP } from '../../utils/vocabRpg/constants';
import type { VocabRpgSaveData } from '../../utils/vocabRpg/types';

const STAGES = chapterStages(CHAPTER_2_ID);
const BOSS = chapterBoss(CHAPTER_2_ID);
const REVIEW = chapterReview(CHAPTER_2_ID);

function clearMidStages(save: VocabRpgSaveData): VocabRpgSaveData {
  return STAGES.reduce((acc, stage) => applyStageClear(acc, stage.id, 3), save);
}

describe('第二章古都風華：章節結構', () => {
  it('10 個一般小關＋第 11 關首領＋第 12 關錯題淨化戰', () => {
    expect(STAGES).toHaveLength(10);
    expect(STAGES.map((stage) => stage.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(BOSS.index).toBe(11);
    expect(REVIEW.index).toBe(12);
    expect(BOSS.kind).toBe('boss');
    expect(REVIEW.kind).toBe('review');
  });

  it('首領是大天狗（tengu_boss）並維持 8 秒限時壓力', () => {
    expect(BOSS.enemyId).toBe('tengu_boss');
    expect(BOSS.enemyHp).toBe(MID_BOSS_ENEMY_HP);
    expect(BOSS.timeLimitMs).toBe(BOSS_TIME_LIMIT_MS);
    expect(BOSS_TIME_LIMIT_MS).toBe(8000);
    expect(REVIEW.enemyId).toBe('kappa');
  });

  it('全部中階關卡切換為 town 古都 3D 舞台，小關由河童與天狗輪守', () => {
    for (const stage of [...STAGES, BOSS, REVIEW]) {
      expect(stage.env, stage.id).toBe('town');
      expect(stage.chapterId).toBe(CHAPTER_2_ID);
    }
    const enemies = new Set(STAGES.map((stage) => stage.enemyId));
    expect(enemies).toEqual(new Set(['kappa', 'tengu']));
  });

  it('10 關單字範圍剛好聯集 100 詞且互不重複', () => {
    const ids = STAGES.flatMap((stage) => stageWords(stage).map((word) => word.id));
    expect(ids).toHaveLength(100);
    expect(new Set(ids).size).toBe(100);
    expect(chapterPool(CHAPTER_2_ID)).toHaveLength(100);
    expect(chapterPool(CHAPTER_2_ID)).toBe(VOCAB_MID_N3);
    expect(findStageDef(BOSS.id)?.id).toBe(BOSS.id);
  });
});

describe('第二章古都風華：解鎖規則', () => {
  it('中階戰區可獨立進入：新存檔即可玩第 2 章第 1 關', () => {
    const save = createDefaultSave();
    expect(isChapterUnlocked(save, CHAPTER_2_ID)).toBe(true);
    expect(isStageUnlocked(save, STAGES[0].id)).toBe(true);
    expect(isStageUnlocked(save, STAGES[1].id)).toBe(false);
  });

  it('第 1 章進度不影響第 2 章的關卡節奏', () => {
    const ch1Cleared = applyStageClear(createDefaultSave(), 'ch1-stage-1', 3);
    expect(isStageUnlocked(ch1Cleared, STAGES[0].id)).toBe(true);
    expect(isStageUnlocked(ch1Cleared, STAGES[1].id)).toBe(false);
  });

  it('首領需要 10 關全清才開啟', () => {
    let save = createDefaultSave();
    expect(bossUnlocked(save, CHAPTER_2_ID)).toBe(false);
    save = applyStageClear(save, STAGES[0].id, 3);
    expect(bossUnlocked(save, CHAPTER_2_ID)).toBe(false);
    save = clearMidStages(save);
    expect(bossUnlocked(save, CHAPTER_2_ID)).toBe(true);
  });

  it('古都錯題淨化戰只吃第 2 章錯題', () => {
    const withCh1Wrong = { ...createDefaultSave(), chapterWrongWordIds: { ch1: ['n5-001'] } };
    expect(isStageUnlocked(withCh1Wrong, REVIEW.id)).toBe(false);
    expect(wrongWordIdsOf(withCh1Wrong, CHAPTER_2_ID)).toEqual([]);
    const withCh2Wrong = { ...createDefaultSave(), chapterWrongWordIds: { ch2: ['n3-004'] } };
    expect(isStageUnlocked(withCh2Wrong, REVIEW.id)).toBe(true);
    expect(wrongWordIdsOf(withCh2Wrong, CHAPTER_2_ID)).toEqual(['n3-004']);
  });

  it('進度百分比與下一個建議關卡以第 2 章為準', () => {
    let save = createDefaultSave();
    expect(clearedStageCount(save, CHAPTER_2_ID)).toBe(0);
    expect(chapterProgressPercent(save, CHAPTER_2_ID)).toBe(0);
    expect(nextStageId(save, CHAPTER_2_ID)).toBe(STAGES[0].id);
    save = clearMidStages(save);
    expect(clearedStageCount(save, CHAPTER_2_ID)).toBe(10);
    expect(chapterProgressPercent(save, CHAPTER_2_ID)).toBe(91);
    expect(nextStageId(save, CHAPTER_2_ID)).toBe(BOSS.id);
    save = applyStageClear(save, BOSS.id, 3);
    expect(chapterProgressPercent(save, CHAPTER_2_ID)).toBe(100);
  });
});

describe('第二章古都風華：出題品質', () => {
  it('N3 例句填空的干擾項全部來自不同語意類別', () => {
    const bySurface = new Map(VOCAB_MID_N3.map((word) => [word.word, word]));
    for (const word of VOCAB_MID_N3) {
      if (!blankSentence(word)) continue;
      const [question] = generateQuestions({
        stage: STAGES[0],
        pool: VOCAB_MID_N3,
        targetWords: [word],
        locale: 'zh',
        seed: 'n3-category',
        kindOverride: ['example'],
      });
      for (const option of question.options) {
        if (option === question.answer) continue;
        const distractor = bySurface.get(option);
        expect(distractor, `${word.word} 的選項 ${option} 不在題庫內`).toBeDefined();
        expect(semanticCategoryOf(distractor!), `${word.word} 混入同類別誘答 ${option}`)
          .not.toBe(semanticCategoryOf(word));
      }
    }
  });

  it('首領戰全部是逆向選字，且每題都含同音漢字陷阱與 8 秒限時', () => {
    const questions = generateQuestions({
      stage: BOSS,
      pool: VOCAB_MID_N3,
      targetWords: VOCAB_MID_N3,
      locale: 'zh',
    });
    expect(questions).toHaveLength(8);
    for (const question of questions) {
      expect(question.kind).toBe('kanji_reverse');
      expect(question.timeLimitMs).toBe(BOSS_TIME_LIMIT_MS);
      expect(question.options).toHaveLength(4);
      expect(question.options[question.answerIndex]).toBe(question.answer);
      const answer = VOCAB_MID_N3.find((word) => word.id === question.wordId)!;
      const homophoneTraps = question.options.filter((option) => option !== question.answer
        && VOCAB_MID_N3.some((word) => word.word === option && word.reading === answer.reading));
      expect(homophoneTraps.length, question.prompt).toBeGreaterThanOrEqual(1);
    }
  });
});
