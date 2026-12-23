/**
 * 章節推進與解鎖規則。純函式。
 */
import { CHAPTER_1_BOSS, CHAPTER_1_REVIEW, CHAPTER_1_STAGES } from '../../data/vocabRpg/chapters';
import { CHAPTER_1_ID, STAGE_COUNT_PER_CHAPTER } from './constants';
import type { VocabRpgSaveData } from './types';

export function isStageCleared(save: VocabRpgSaveData, stageId: string): boolean {
  return (save.clearedStages[stageId] ?? 0) > 0;
}

/** 一般關卡依序解鎖：第 1 關永遠可玩，之後需要前一關已通關。 */
export function isStageUnlocked(save: VocabRpgSaveData, stageId: string): boolean {
  if (stageId === CHAPTER_1_BOSS.id) return CHAPTER_1_STAGES.every((stage) => isStageCleared(save, stage.id));
  if (stageId === CHAPTER_1_REVIEW.id) return wrongWordIdsOf(save).length > 0;
  const stage = CHAPTER_1_STAGES.find((entry) => entry.id === stageId);
  if (!stage) return false;
  if (stage.index === 1) return true;
  const previous = CHAPTER_1_STAGES[stage.index - 2];
  return previous ? isStageCleared(save, previous.id) : false;
}

export function wrongWordIdsOf(save: VocabRpgSaveData, chapterId = CHAPTER_1_ID): string[] {
  return save.chapterWrongWordIds[chapterId] ?? [];
}

export function clearedStageCount(save: VocabRpgSaveData): number {
  return CHAPTER_1_STAGES.filter((stage) => isStageCleared(save, stage.id)).length;
}

export function chapterProgressPercent(save: VocabRpgSaveData): number {
  const bossCleared = isStageCleared(save, CHAPTER_1_BOSS.id) ? 1 : 0;
  return Math.round(((clearedStageCount(save) + bossCleared) / (STAGE_COUNT_PER_CHAPTER + 1)) * 100);
}

/** 通關後記錄星數（保留最佳成績）。 */
export function applyStageClear(
  save: VocabRpgSaveData,
  stageId: string,
  stars: number,
): VocabRpgSaveData {
  const previous = save.clearedStages[stageId] ?? 0;
  if (stars <= previous) return save;
  return { ...save, clearedStages: { ...save.clearedStages, [stageId]: Math.min(3, Math.max(1, stars)) } };
}

/** 下一個建議關卡：第一個尚未通關的一般關卡，全清後指向 Boss。 */
export function nextStageId(save: VocabRpgSaveData): string {
  return CHAPTER_1_STAGES.find((stage) => !isStageCleared(save, stage.id))?.id ?? CHAPTER_1_BOSS.id;
}

export function bossUnlocked(save: VocabRpgSaveData): boolean {
  return isStageUnlocked(save, CHAPTER_1_BOSS.id);
}
