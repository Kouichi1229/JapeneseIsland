import { describe, expect, it } from 'vitest';
import {
  CHAPTER_1_BOSS,
  CHAPTER_1_REVIEW,
  CHAPTER_1_STAGES,
  chapterPool,
  stageWords,
} from '../../data/vocabRpg/chapters';
import { VOCAB_LOW_CH1 } from '../../data/vocabRpg/vocabLow';
import {
  buildWordSequence,
  generateQuestions,
  generateReviewQuestions,
} from '../../features/vocabRpg/engine/questionGenerator';
import { createRunSeed } from '../../features/vocabRpg/engine/runSeed';

const STAGE = CHAPTER_1_STAGES[2];
const POOL = chapterPool(STAGE.chapterId);
const TARGETS = stageWords(STAGE);

const wordIds = (questions: ReturnType<typeof generateQuestions>) => questions.map((question) => question.wordId);

describe('進關隨機種子', () => {
  it('同一關每次進關都取到不同種子', () => {
    expect(createRunSeed('ch1-stage-3')).not.toBe(createRunSeed('ch1-stage-3'));
    expect(createRunSeed('ch1-stage-3', () => 0.123, 1_700_000_000_000))
      .toBe(createRunSeed('ch1-stage-3', () => 0.123, 1_700_000_000_000));
    expect(createRunSeed('ch1-stage-3', () => 0.1, 1_700_000_000_000))
      .not.toBe(createRunSeed('ch1-stage-3', () => 0.9, 1_700_000_000_000));
  });

  it('種子一定帶關卡 id，方便追查題目來源', () => {
    expect(createRunSeed('ch1-stage-3', () => 0.5, 1_700_000_000_000)).toContain('ch1-stage-3:');
  });
});

describe('出題順序隨機化', () => {
  it('buildWordSequence 會把目標單字洗牌，不同種子得到不同順序', () => {
    const first = buildWordSequence(STAGE, TARGETS, 'run-a');
    const second = buildWordSequence(STAGE, TARGETS, 'run-b');
    expect(first).toHaveLength(STAGE.questionCount);
    expect(first.map((word) => word.id)).not.toEqual(second.map((word) => word.id));
    expect(new Set(first.map((word) => word.id))).toEqual(new Set(TARGETS.map((word) => word.id)));
  });

  it('同一關重打：題目單字順序與選項排列都會不同', () => {
    const args = { stage: STAGE, pool: POOL, targetWords: TARGETS, locale: 'zh' as const };
    const first = generateQuestions({ ...args, seed: createRunSeed(STAGE.id, () => 0.11, 1) });
    const second = generateQuestions({ ...args, seed: createRunSeed(STAGE.id, () => 0.92, 2) });
    expect(wordIds(first)).not.toEqual(wordIds(second));
    expect(first.map((question) => question.options)).not.toEqual(second.map((question) => question.options));
  });

  it('同一種子仍然完全可重現，方便複現問題', () => {
    const args = { stage: STAGE, pool: POOL, targetWords: TARGETS, locale: 'zh' as const, seed: 'replay' };
    const first = generateQuestions(args);
    const second = generateQuestions(args);
    expect(first.map((question) => [question.id, question.wordId, question.prompt, question.options]))
      .toEqual(second.map((question) => [question.id, question.wordId, question.prompt, question.options]));
  });

  it('洗牌不影響每題的題型輪換與正解唯一性', () => {
    const questions = generateQuestions({
      stage: STAGE,
      pool: POOL,
      targetWords: TARGETS,
      locale: 'zh',
      seed: 'rotation-check',
    });
    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(question.options[question.answerIndex]).toBe(question.answer);
      expect(question.options.filter((option) => option === question.answer)).toHaveLength(1);
    }
  });

  it('Boss 戰洗牌後仍把同音單字排在前面', () => {
    const sequence = buildWordSequence(CHAPTER_1_BOSS, VOCAB_LOW_CH1, 'boss-run');
    const homophoneBearing = new Set(
      VOCAB_LOW_CH1
        .filter((word) => VOCAB_LOW_CH1.some((other) => other.id !== word.id && other.reading === word.reading))
        .map((word) => word.id),
    );
    expect(homophoneBearing.size).toBeGreaterThan(0);
    expect(homophoneBearing.has(sequence[0].id)).toBe(true);
  });
});

describe('錯題複習維持錯題優先', () => {
  const wrongWords = VOCAB_LOW_CH1.filter((word) => ['n5-054', 'n5-056', 'n5-058', 'n5-060', 'n5-062'].includes(word.id));
  const wrongIds = new Set(wrongWords.map((word) => word.id));

  it('換種子只會重排錯題，不會混入其他單字', () => {
    for (const seed of ['review-a', 'review-b']) {
      const questions = generateQuestions({
        stage: CHAPTER_1_REVIEW,
        pool: VOCAB_LOW_CH1,
        targetWords: wrongWords,
        locale: 'zh',
        seed,
      });
      expect(questions).toHaveLength(8);
      for (const question of questions) expect(wrongIds.has(question.wordId)).toBe(true);
    }
  });

  it('錯題複習重刷時順序也會不同，但錯題集合不變', () => {
    const first = generateReviewQuestions(CHAPTER_1_REVIEW, VOCAB_LOW_CH1, wrongWords, 'zh', 'review-a');
    const second = generateReviewQuestions(CHAPTER_1_REVIEW, VOCAB_LOW_CH1, wrongWords, 'zh', 'review-b');
    expect(wordIds(first)).not.toEqual(wordIds(second));
    expect(new Set(wordIds(first))).toEqual(wrongIds);
    expect(new Set(wordIds(second))).toEqual(wrongIds);
  });
});
