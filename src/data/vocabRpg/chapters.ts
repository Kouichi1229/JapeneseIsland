import {
  BOSS_ENEMY_HP,
  BOSS_QUESTION_COUNT,
  BOSS_TIME_LIMIT_MS,
  CHAPTER_1_ID,
  NORMAL_ENEMY_HP,
  REVIEW_QUESTION_COUNT,
  STAGE_COUNT_PER_CHAPTER,
  STAGE_QUESTION_COUNT,
} from '../../utils/vocabRpg/constants';
import type { VocabRpgStageDef } from '../../utils/vocabRpg/types';
import { VOCAB_LOW_CH1 } from './vocabLow';

const WORDS_PER_STAGE = VOCAB_LOW_CH1.length / STAGE_COUNT_PER_CHAPTER;
const ENEMY_ROTATION: VocabRpgStageDef['enemyId'][] = ['daruma', 'tanuki', 'chochin'];

/** 第一章 10 個一般小關：每關 10 詞、三種基礎題型輪換。 */
export const CHAPTER_1_STAGES: VocabRpgStageDef[] = Array.from({ length: STAGE_COUNT_PER_CHAPTER }, (_, i) => ({
  id: `${CHAPTER_1_ID}-stage-${i + 1}`,
  chapterId: CHAPTER_1_ID,
  index: i + 1,
  kind: 'stage' as const,
  titleKey: 'vrpg.map.stage',
  enemyId: ENEMY_ROTATION[i % ENEMY_ROTATION.length],
  enemyHp: NORMAL_ENEMY_HP,
  wordRange: [i * WORDS_PER_STAGE, (i + 1) * WORDS_PER_STAGE] as [number, number],
  questionCount: STAGE_QUESTION_COUNT,
}));

/** 第 11 關：純單字 Boss 戰（逆向選字＋同音漢字辨析＋8 秒限時）。 */
export const CHAPTER_1_BOSS: VocabRpgStageDef = {
  id: `${CHAPTER_1_ID}-boss`,
  chapterId: CHAPTER_1_ID,
  index: 11,
  kind: 'boss',
  titleKey: 'vrpg.map.bossStage',
  enemyId: 'scroll_boss',
  enemyHp: BOSS_ENEMY_HP,
  wordRange: [0, VOCAB_LOW_CH1.length],
  questionCount: BOSS_QUESTION_COUNT,
  timeLimitMs: BOSS_TIME_LIMIT_MS,
};

/** 章節錯題復習戰：題目由本章錯題陣列即時抽取。 */
export const CHAPTER_1_REVIEW: VocabRpgStageDef = {
  id: `${CHAPTER_1_ID}-review`,
  chapterId: CHAPTER_1_ID,
  index: 12,
  kind: 'review',
  titleKey: 'vrpg.map.reviewStage',
  enemyId: 'tanuki',
  enemyHp: NORMAL_ENEMY_HP,
  wordRange: [0, VOCAB_LOW_CH1.length],
  questionCount: REVIEW_QUESTION_COUNT,
};

export const CHAPTER_1_DEFS: VocabRpgStageDef[] = [...CHAPTER_1_STAGES, CHAPTER_1_BOSS, CHAPTER_1_REVIEW];

export function findStageDef(stageId: string): VocabRpgStageDef | null {
  return CHAPTER_1_DEFS.find((stage) => stage.id === stageId) ?? null;
}

export function stageWords(stage: VocabRpgStageDef) {
  const [start, end] = stage.wordRange;
  return VOCAB_LOW_CH1.slice(start, end);
}
