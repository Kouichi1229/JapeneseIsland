import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BattleZoneTabs } from '../../components/vocabRpg/BattleZoneTabs';
import { StageGrid } from '../../components/vocabRpg/StageGrid';
import { VOCAB_RPG_ZONES, zoneDefOf } from '../../components/vocabRpg/zones';
import { vocabRpgEn, vocabRpgT } from '../../i18n/vocabRpg';
import {
  chapterBoss,
  chapterPool,
  chapterReview,
  chapterStages,
  findStageDef,
  stageWords,
  VOCAB_RPG_CHAPTERS,
} from '../../data/vocabRpg/chapters';
import { VOCAB_HIGH_N1 } from '../../data/vocabRpg/vocab-high-n1';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';
import { applyStageClear, chapterProgressPercent, isChapterUnlocked, isStageUnlocked, nextStageId } from '../../utils/vocabRpg/stageFlow';
import {
  CHAPTER_3_ID,
  HIGH_BOSS_ENEMY_HP,
  HIGH_BOSS_TIME_LIMIT_MS,
} from '../../utils/vocabRpg/constants';
import type { VocabRpgSaveData } from '../../utils/vocabRpg/types';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HAN = /[\u3400-\u9fff]/;
const CJK_PUNCT = /[、。「」『』（）：；！？]/;
const tEn = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);
const tZh = (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars);

const STAGES = chapterStages(CHAPTER_3_ID);
const BOSS = chapterBoss(CHAPTER_3_ID);
const REVIEW = chapterReview(CHAPTER_3_ID);

function assertNoChinese(html: string, label: string) {
  const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
  expect(HAN.test(text), `${label} 仍殘留漢字：${text.slice(0, 240)}`).toBe(false);
  expect(CJK_PUNCT.test(text), `${label} 仍殘留中文標點：${text.slice(0, 240)}`).toBe(false);
}

function clearHighStages(save: VocabRpgSaveData): VocabRpgSaveData {
  return STAGES.reduce((acc, stage) => applyStageClear(acc, stage.id, 3), save);
}

describe('第三章神域試煉：章節結構', () => {
  it('10 個一般小關＋第 11 關首領＋第 12 關錯題淨化戰', () => {
    expect(STAGES).toHaveLength(10);
    expect(STAGES.map((stage) => stage.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(BOSS.index).toBe(11);
    expect(REVIEW.index).toBe(12);
    expect(BOSS.kind).toBe('boss');
    expect(REVIEW.kind).toBe('review');
    expect(VOCAB_RPG_CHAPTERS.map((chapter) => chapter.id)).toEqual(['ch1', 'ch2', CHAPTER_3_ID]);
  });

  it('首領是雷鳴大鬼神：400 HP、7 秒極限作答與神域盲測', () => {
    expect(BOSS.enemyId).toBe('oni_boss');
    expect(BOSS.enemyHp).toBe(HIGH_BOSS_ENEMY_HP);
    expect(HIGH_BOSS_ENEMY_HP).toBe(400);
    expect(BOSS.timeLimitMs).toBe(HIGH_BOSS_TIME_LIMIT_MS);
    expect(HIGH_BOSS_TIME_LIMIT_MS).toBe(7000);
    expect(BOSS.blindTest).toBe(true);
    expect(REVIEW.enemyId).toBe('kitsune');
  });

  it('全部高階關卡使用 shrine 神域結界舞台，小關由九尾靈狐鎮守', () => {
    for (const stage of [...STAGES, BOSS, REVIEW]) {
      expect(stage.env, stage.id).toBe('shrine');
      expect(stage.chapterId).toBe(CHAPTER_3_ID);
    }
    expect(new Set(STAGES.map((stage) => stage.enemyId))).toEqual(new Set(['kitsune']));
  });

  it('10 關單字範圍剛好聯集 100 詞且互不重複', () => {
    const ids = STAGES.flatMap((stage) => stageWords(stage).map((word) => word.id));
    expect(ids).toHaveLength(100);
    expect(new Set(ids).size).toBe(100);
    expect(chapterPool(CHAPTER_3_ID)).toHaveLength(100);
    expect(chapterPool(CHAPTER_3_ID)).toBe(VOCAB_HIGH_N1);
    expect(findStageDef(BOSS.id)?.id).toBe(BOSS.id);
  });
});

describe('第三章神域試煉：獨立解鎖節奏', () => {
  it('新存檔即可獨立進入高階戰區第 1 關', () => {
    const save = createDefaultSave();
    expect(isChapterUnlocked(save, CHAPTER_3_ID)).toBe(true);
    expect(isStageUnlocked(save, STAGES[0].id)).toBe(true);
    expect(isStageUnlocked(save, STAGES[1].id)).toBe(false);
    expect(nextStageId(save, CHAPTER_3_ID)).toBe(STAGES[0].id);
  });

  it('低中階進度不影響高階關卡節奏；首領需 10 關全清', () => {
    const otherProgress = applyStageClear(applyStageClear(createDefaultSave(), 'ch1-stage-1', 3), 'ch2-stage-1', 3);
    expect(isStageUnlocked(otherProgress, STAGES[0].id)).toBe(true);
    expect(isStageUnlocked(otherProgress, STAGES[1].id)).toBe(false);
    let save = createDefaultSave();
    expect(isStageUnlocked(save, BOSS.id)).toBe(false);
    save = clearHighStages(save);
    expect(isStageUnlocked(save, BOSS.id)).toBe(true);
    expect(chapterProgressPercent(save, CHAPTER_3_ID)).toBe(91);
    save = applyStageClear(save, BOSS.id, 3);
    expect(chapterProgressPercent(save, CHAPTER_3_ID)).toBe(100);
  });

  it('神域錯題淨化戰只吃第 3 章錯題', () => {
    const withOther = { ...createDefaultSave(), chapterWrongWordIds: { ch2: ['n3-004'] } };
    expect(isStageUnlocked(withOther, REVIEW.id)).toBe(false);
    const withHigh = { ...createDefaultSave(), chapterWrongWordIds: { ch3: ['n1-001'] } };
    expect(isStageUnlocked(withHigh, REVIEW.id)).toBe(true);
  });
});

describe('高階戰區分頁正式開放', () => {
  it('三個戰區皆開放，高階指向第三章', () => {
    expect(VOCAB_RPG_ZONES.map((zone) => zone.id)).toEqual(['low', 'mid', 'high', 'mock']);
    expect(zoneDefOf('high').available).toBe(true);
    expect(zoneDefOf('high').chapterId).toBe(CHAPTER_3_ID);
  });

  it('中文模式不再有 disabled 與敬請期待，高階分頁可點擊', () => {
    const html = renderToStaticMarkup(React.createElement(BattleZoneTabs, {
      t: tZh, zone: 'high', onChange: () => {},
    }));
    expect(html).toContain('高階・神域挑戰（N1）');
    expect(html).not.toContain('敬請期待');
    expect(html).not.toContain('disabled');
    expect(html.match(/aria-selected="true"/g)?.length).toBe(1);
  });

  it('英文模式零中文殘留，且高階不再顯示 Coming soon', () => {
    const html = renderToStaticMarkup(React.createElement(BattleZoneTabs, {
      t: tEn, zone: 'high', onChange: () => {},
    }));
    assertNoChinese(html, 'BattleZoneTabs(high)');
    expect(html).toContain('Divine Realm (N1)');
    expect(html).not.toContain('Coming soon');
  });

  it('切到高階顯示第 3 章的 10 小關、首領與錯題戰（英文零中文）', () => {
    const html = renderToStaticMarkup(React.createElement(StageGrid, {
      t: tEn,
      save: createDefaultSave(),
      chapterId: CHAPTER_3_ID,
      onSelectStage: () => {},
    }));
    assertNoChinese(html, 'StageGrid(ch3)');
    expect(html).toContain('Stage 10');
    expect(html).toContain('Boss Trial');
    expect(html).toContain('Mistake Purification');
    expect(html).toContain('Nine-Tailed Fox');
    expect(html).toContain('Thunderous Great Oni');
  });
});

describe('第三章雙語字典與接線', () => {
  it('中英字典涵蓋第三章、新妖怪與盲測文案', () => {
    for (const key of [
      'vrpg.zone.highTab', 'vrpg.island.chapter3Name', 'vrpg.island.chapter3Level',
      'vrpg.island.chapter3Desc', 'vrpg.result.bossClearedHigh',
      'vrpg.yokai.kitsune', 'vrpg.yokai.oni_boss', 'vrpg.battle.blindTest',
    ]) {
      expect(vocabRpgT('zh', key), `zh 缺少 ${key}`).not.toBe(key);
      expect(vocabRpgT('en', key), `en 缺少 ${key}`).not.toBe(key);
      expect(HAN.test(vocabRpgEn[key] ?? ''), `en ${key}`).toBe(false);
      expect(CJK_PUNCT.test(vocabRpgEn[key] ?? ''), `en ${key}`).toBe(false);
    }
    expect(vocabRpgT('en', 'vrpg.island.chapter3Name')).toBe('Chapter 3 · Divine Trials');
  });

  it('島嶼主頁把 N1 題庫、盲測規則與高階首領文案全部接上', () => {
    const page = read('src/components/vocabRpg/VocabRpgIslandPage.tsx');
    expect(page).toContain('VOCAB_HIGH_N1');
    expect(page).toContain('showsFuriganaForStage');
    expect(page).toContain("'vrpg.result.bossClearedHigh'");
    const map = read('src/components/vocabRpg/ChapterMapView.tsx');
    expect(map).toContain('zoneDefOf');
    expect(read('src/components/vocabRpg/zones.ts')).toContain('CHAPTER_3_ID');
  });
});
