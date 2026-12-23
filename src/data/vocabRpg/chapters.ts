import {
  BOSS_ENEMY_HP,
  BOSS_QUESTION_COUNT,
  BOSS_TIME_LIMIT_MS,
  CHAPTER_1_ID,
  CHAPTER_2_ID,
  CHAPTER_3_ID,
  HIGH_BOSS_ENEMY_HP,
  HIGH_BOSS_TIME_LIMIT_MS,
  MID_BOSS_ENEMY_HP,
  NORMAL_ENEMY_HP,
  REVIEW_QUESTION_COUNT,
  STAGE_COUNT_PER_CHAPTER,
  STAGE_QUESTION_COUNT,
} from '../../utils/vocabRpg/constants';
import type { VocabRpgStageDef } from '../../utils/vocabRpg/types';
import type { VocabRpgWord } from './types';
import { VOCAB_LOW_CH1 } from './vocabLow';
import { VOCAB_MID_N3 } from './vocab-mid-n3';
import { VOCAB_HIGH_N1 } from './vocab-high-n1';

export interface VocabRpgChapterDef {
  id: string;
  stages: VocabRpgStageDef[];
  boss: VocabRpgStageDef;
  review: VocabRpgStageDef;
  /** 章節完整題庫（誘答池與單字範圍來源）。 */
  words: VocabRpgWord[];
}

const LOW_WORDS_PER_STAGE = VOCAB_LOW_CH1.length / STAGE_COUNT_PER_CHAPTER;
const MID_WORDS_PER_STAGE = VOCAB_MID_N3.length / STAGE_COUNT_PER_CHAPTER;
const HIGH_WORDS_PER_STAGE = VOCAB_HIGH_N1.length / STAGE_COUNT_PER_CHAPTER;
const ENEMY_ROTATION: VocabRpgStageDef['enemyId'][] = ['daruma', 'tanuki', 'chochin'];
const MID_ENEMY_ROTATION: VocabRpgStageDef['enemyId'][] = ['kappa', 'tengu'];
const HIGH_ENEMY_ROTATION: VocabRpgStageDef['enemyId'][] = ['kitsune'];

/** 第一章 10 個一般小關：每關 10 詞、三種基礎題型輪換。 */
export const CHAPTER_1_STAGES: VocabRpgStageDef[] = Array.from({ length: STAGE_COUNT_PER_CHAPTER }, (_, i) => ({
  id: `${CHAPTER_1_ID}-stage-${i + 1}`,
  chapterId: CHAPTER_1_ID,
  index: i + 1,
  kind: 'stage' as const,
  titleKey: 'vrpg.map.stage',
  enemyId: ENEMY_ROTATION[i % ENEMY_ROTATION.length],
  enemyHp: NORMAL_ENEMY_HP,
  wordRange: [i * LOW_WORDS_PER_STAGE, (i + 1) * LOW_WORDS_PER_STAGE] as [number, number],
  questionCount: STAGE_QUESTION_COUNT,
  env: 'village',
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
  env: 'village',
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
  env: 'village',
};

export const CHAPTER_1_DEFS: VocabRpgStageDef[] = [...CHAPTER_1_STAGES, CHAPTER_1_BOSS, CHAPTER_1_REVIEW];

/** 第二章「古都風華」10 個一般小關：河童書生與天狗面具客輪番鎮守。 */
export const CHAPTER_2_STAGES: VocabRpgStageDef[] = Array.from({ length: STAGE_COUNT_PER_CHAPTER }, (_, i) => ({
  id: `${CHAPTER_2_ID}-stage-${i + 1}`,
  chapterId: CHAPTER_2_ID,
  index: i + 1,
  kind: 'stage' as const,
  titleKey: 'vrpg.map.stage',
  enemyId: MID_ENEMY_ROTATION[i % MID_ENEMY_ROTATION.length],
  enemyHp: NORMAL_ENEMY_HP,
  wordRange: [i * MID_WORDS_PER_STAGE, (i + 1) * MID_WORDS_PER_STAGE] as [number, number],
  questionCount: STAGE_QUESTION_COUNT,
  env: 'town',
}));

/** 第 11 關：大天狗首領（三層環繞護盾＋N3 同音異義逆向辨析＋8 秒限時）。 */
export const CHAPTER_2_BOSS: VocabRpgStageDef = {
  id: `${CHAPTER_2_ID}-boss`,
  chapterId: CHAPTER_2_ID,
  index: 11,
  kind: 'boss',
  titleKey: 'vrpg.map.bossStage',
  enemyId: 'tengu_boss',
  enemyHp: MID_BOSS_ENEMY_HP,
  wordRange: [0, VOCAB_MID_N3.length],
  questionCount: BOSS_QUESTION_COUNT,
  timeLimitMs: BOSS_TIME_LIMIT_MS,
  env: 'town',
};

/** 第 12 關：古都錯題淨化戰。 */
export const CHAPTER_2_REVIEW: VocabRpgStageDef = {
  id: `${CHAPTER_2_ID}-review`,
  chapterId: CHAPTER_2_ID,
  index: 12,
  kind: 'review',
  titleKey: 'vrpg.map.reviewStage',
  enemyId: 'kappa',
  enemyHp: NORMAL_ENEMY_HP,
  wordRange: [0, VOCAB_MID_N3.length],
  questionCount: REVIEW_QUESTION_COUNT,
  env: 'town',
};

export const CHAPTER_2_DEFS: VocabRpgStageDef[] = [...CHAPTER_2_STAGES, CHAPTER_2_BOSS, CHAPTER_2_REVIEW];

/** 第三章「神域試煉」10 個一般小關：九尾靈狐鎮守神域結界。 */
export const CHAPTER_3_STAGES: VocabRpgStageDef[] = Array.from({ length: STAGE_COUNT_PER_CHAPTER }, (_, i) => ({
  id: `${CHAPTER_3_ID}-stage-${i + 1}`,
  chapterId: CHAPTER_3_ID,
  index: i + 1,
  kind: 'stage' as const,
  titleKey: 'vrpg.map.stage',
  enemyId: HIGH_ENEMY_ROTATION[i % HIGH_ENEMY_ROTATION.length],
  enemyHp: NORMAL_ENEMY_HP,
  wordRange: [i * HIGH_WORDS_PER_STAGE, (i + 1) * HIGH_WORDS_PER_STAGE] as [number, number],
  questionCount: STAGE_QUESTION_COUNT,
  env: 'shrine',
}));

/** 第 11 關：雷鳴大鬼神（400 HP＋三層護盾＋神域盲測＋7 秒極限作答）。 */
export const CHAPTER_3_BOSS: VocabRpgStageDef = {
  id: `${CHAPTER_3_ID}-boss`,
  chapterId: CHAPTER_3_ID,
  index: 11,
  kind: 'boss',
  titleKey: 'vrpg.map.bossStage',
  enemyId: 'oni_boss',
  enemyHp: HIGH_BOSS_ENEMY_HP,
  wordRange: [0, VOCAB_HIGH_N1.length],
  questionCount: BOSS_QUESTION_COUNT,
  timeLimitMs: HIGH_BOSS_TIME_LIMIT_MS,
  env: 'shrine',
  blindTest: true,
};

/** 第 12 關：神域錯題淨化戰。 */
export const CHAPTER_3_REVIEW: VocabRpgStageDef = {
  id: `${CHAPTER_3_ID}-review`,
  chapterId: CHAPTER_3_ID,
  index: 12,
  kind: 'review',
  titleKey: 'vrpg.map.reviewStage',
  enemyId: 'kitsune',
  enemyHp: NORMAL_ENEMY_HP,
  wordRange: [0, VOCAB_HIGH_N1.length],
  questionCount: REVIEW_QUESTION_COUNT,
  env: 'shrine',
};

export const CHAPTER_3_DEFS: VocabRpgStageDef[] = [...CHAPTER_3_STAGES, CHAPTER_3_BOSS, CHAPTER_3_REVIEW];

/** 所有章節（戰區分頁與解鎖規則的唯一來源）。 */
export const VOCAB_RPG_CHAPTERS: VocabRpgChapterDef[] = [
  { id: CHAPTER_1_ID, stages: CHAPTER_1_STAGES, boss: CHAPTER_1_BOSS, review: CHAPTER_1_REVIEW, words: VOCAB_LOW_CH1 },
  { id: CHAPTER_2_ID, stages: CHAPTER_2_STAGES, boss: CHAPTER_2_BOSS, review: CHAPTER_2_REVIEW, words: VOCAB_MID_N3 },
  { id: CHAPTER_3_ID, stages: CHAPTER_3_STAGES, boss: CHAPTER_3_BOSS, review: CHAPTER_3_REVIEW, words: VOCAB_HIGH_N1 },
];

export const ALL_STAGE_DEFS: VocabRpgStageDef[] = VOCAB_RPG_CHAPTERS.flatMap((chapter) => [
  ...chapter.stages,
  chapter.boss,
  chapter.review,
]);

export function chapterOf(chapterId: string): VocabRpgChapterDef | null {
  return VOCAB_RPG_CHAPTERS.find((chapter) => chapter.id === chapterId) ?? null;
}

export function findStageDef(stageId: string): VocabRpgStageDef | null {
  return ALL_STAGE_DEFS.find((stage) => stage.id === stageId) ?? null;
}

/** 章節完整題庫；未知章節回退第一章，維持舊呼叫端行為。 */
export function chapterPool(chapterId: string = CHAPTER_1_ID): VocabRpgWord[] {
  return chapterOf(chapterId)?.words ?? VOCAB_LOW_CH1;
}

export function chapterStages(chapterId: string = CHAPTER_1_ID): VocabRpgStageDef[] {
  return chapterOf(chapterId)?.stages ?? CHAPTER_1_STAGES;
}

export function chapterBoss(chapterId: string = CHAPTER_1_ID): VocabRpgStageDef {
  return chapterOf(chapterId)?.boss ?? CHAPTER_1_BOSS;
}

export function chapterReview(chapterId: string = CHAPTER_1_ID): VocabRpgStageDef {
  return chapterOf(chapterId)?.review ?? CHAPTER_1_REVIEW;
}

export function stageWords(stage: VocabRpgStageDef): VocabRpgWord[] {
  const [start, end] = stage.wordRange;
  return chapterPool(stage.chapterId).slice(start, end);
}
