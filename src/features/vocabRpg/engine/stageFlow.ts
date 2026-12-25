/**
 * 章節推進與解鎖規則。純函式，依章節註冊表運作（ch1 新手村、ch2 古都、ch3 神域）。
 */
import { ALL_STAGE_DEFS, chapterOf } from '../../../data/vocabRpg/chapters';
import { CHAPTER_1_ID, STAGE_COUNT_PER_CHAPTER } from '../../../data/vocabRpg/constants';
import type { VocabRpgSaveData, VocabRpgStageDef } from '../types';

export function isStageCleared(save: VocabRpgSaveData, stageId: string): boolean {
  return (save.clearedStages[stageId] ?? 0) > 0;
}

/** 一般關卡依序解鎖：第 1 關永遠可玩，之後需要前一關已通關。 */
export function isStageUnlocked(save: VocabRpgSaveData, stageId: string): boolean {
  const stage = ALL_STAGE_DEFS.find((entry) => entry.id === stageId);
  if (!stage) return false;
  const chapter = chapterOf(stage.chapterId);
  if (!chapter) return false;
  if (stage.kind === 'boss') return chapter.stages.every((entry) => isStageCleared(save, entry.id));
  if (stage.kind === 'review') return wrongWordIdsOf(save, stage.chapterId).length > 0;
  if (stage.index === 1) return true;
  const previous = chapter.stages[stage.index - 2];
  return previous ? isStageCleared(save, previous.id) : false;
}

/**
 * 戰區（章節）是否開放：中階古都與高階神域篇章皆可獨立進入，
 * 第 1 章通關後同樣保有完整進度，不影響既有解鎖節奏。
 */
export function isChapterUnlocked(_save: VocabRpgSaveData, chapterId: string): boolean {
  return chapterOf(chapterId) !== null;
}

export function wrongWordIdsOf(save: VocabRpgSaveData, chapterId = CHAPTER_1_ID): string[] {
  return save.chapterWrongWordIds[chapterId] ?? [];
}

export function clearedStageCount(save: VocabRpgSaveData, chapterId = CHAPTER_1_ID): number {
  const chapter = chapterOf(chapterId);
  const stages = chapter?.stages ?? [];
  return stages.filter((stage) => isStageCleared(save, stage.id)).length;
}

export function chapterProgressPercent(save: VocabRpgSaveData, chapterId = CHAPTER_1_ID): number {
  const chapter = chapterOf(chapterId);
  if (!chapter) return 0;
  const bossCleared = isStageCleared(save, chapter.boss.id) ? 1 : 0;
  const total = (chapter.stages.length || STAGE_COUNT_PER_CHAPTER) + 1;
  return Math.round(((clearedStageCount(save, chapterId) + bossCleared) / total) * 100);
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

/** 下一個建議關卡：該章第一個尚未通關的一般關卡，全清後指向首領。 */
export function nextStageId(save: VocabRpgSaveData, chapterId = CHAPTER_1_ID): string {
  const chapter = chapterOf(chapterId);
  if (!chapter) return '';
  return chapter.stages.find((stage) => !isStageCleared(save, stage.id))?.id ?? chapter.boss.id;
}

export function bossUnlocked(save: VocabRpgSaveData, chapterId = CHAPTER_1_ID): boolean {
  const chapter = chapterOf(chapterId);
  return chapter ? isStageUnlocked(save, chapter.boss.id) : false;
}

export function isBossStage(stage: VocabRpgStageDef): boolean {
  return stage.kind === 'boss';
}

export function isReviewStage(stage: VocabRpgStageDef): boolean {
  return stage.kind === 'review';
}
