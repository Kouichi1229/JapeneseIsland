import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BattleZoneTabs } from '../../components/vocabRpg/BattleZoneTabs';
import { StageGrid } from '../../components/vocabRpg/StageGrid';
import { VOCAB_RPG_ZONES, zoneDefOf } from '../../components/vocabRpg/zones';
import { vocabRpgEn, vocabRpgT } from '../../i18n/vocabRpg';
import { createDefaultSave } from '../../utils/vocabRpg/progressMigration';
import { CHAPTER_2_ID, CHAPTER_3_ID } from '../../utils/vocabRpg/constants';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HAN = /[\u3400-\u9fff]/;
const CJK_PUNCT = /[、。「」『』（）：；！？]/;
const tEn = (key: string, vars?: Record<string, string | number>) => vocabRpgT('en', key, vars);
const tZh = (key: string, vars?: Record<string, string | number>) => vocabRpgT('zh', key, vars);

function assertNoChinese(html: string, label: string) {
  const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
  expect(HAN.test(text), `${label} 仍殘留漢字：${text.slice(0, 240)}`).toBe(false);
  expect(CJK_PUNCT.test(text), `${label} 仍殘留中文標點：${text.slice(0, 240)}`).toBe(false);
}

describe('低階／中階／高階戰區分頁', () => {
  it('三個戰區分頁定義齊全，三大戰區全部開放', () => {
    expect(VOCAB_RPG_ZONES.map((zone) => zone.id)).toEqual(['low', 'mid', 'high', 'mock']);
    expect(zoneDefOf('low').chapterId).toBe('ch1');
    expect(zoneDefOf('mid').chapterId).toBe(CHAPTER_2_ID);
    expect(zoneDefOf('mid').available).toBe(true);
    expect(zoneDefOf('high').available).toBe(true);
    expect(zoneDefOf('high').chapterId).toBe(CHAPTER_3_ID);
  });

  it('中文模式輸出名稱，高階分頁可點擊且不再有敬請期待', () => {
    const html = renderToStaticMarkup(React.createElement(BattleZoneTabs, {
      t: tZh, zone: 'mid', onChange: () => {},
    }));
    expect(html).toContain('低階・新手村（N5–N4）');
    expect(html).toContain('中階・古都試煉（N3–N2）');
    expect(html).toContain('高階・神域挑戰（N1）');
    expect(html).not.toContain('敬請期待');
    expect(html).not.toContain('disabled');
    expect(html).toContain('aria-selected="true"');
  });

  it('英文模式零中文殘留，且高階不再顯示 Coming soon', () => {
    const html = renderToStaticMarkup(React.createElement(BattleZoneTabs, {
      t: tEn, zone: 'low', onChange: () => {},
    }));
    assertNoChinese(html, 'BattleZoneTabs');
    expect(html).toContain('Novice Village (N5-N4)');
    expect(html).toContain('Ancient Capital Trials (N3-N2)');
    expect(html).toContain('Divine Realm (N1)');
    expect(html).not.toContain('Coming soon');
  });

  it('中英字典都涵蓋戰區與第二章文案', () => {
    for (const key of [
      'vrpg.zone.label', 'vrpg.zone.lowTab', 'vrpg.zone.midTab', 'vrpg.zone.highTab',
      'vrpg.zone.comingSoon', 'vrpg.island.chapter2Name', 'vrpg.island.chapter2Level',
      'vrpg.island.chapter2Desc', 'vrpg.result.bossClearedMid',
      'vrpg.yokai.kappa', 'vrpg.yokai.tengu', 'vrpg.yokai.tengu_boss',
    ]) {
      expect(vocabRpgT('zh', key), `zh 缺少 ${key}`).not.toBe(key);
      expect(vocabRpgT('en', key), `en 缺少 ${key}`).not.toBe(key);
      expect(HAN.test(vocabRpgEn[key] ?? ''), `en ${key}`).toBe(false);
      expect(CJK_PUNCT.test(vocabRpgEn[key] ?? ''), `en ${key}`).toBe(false);
    }
    expect(vocabRpgT('en', 'vrpg.zone.midTab')).toBe('Ancient Capital Trials (N3-N2)');
  });

  it('切換到中階後關卡地圖顯示第 2 章的 10 小關、首領與錯題戰（英文零中文）', () => {
    const html = renderToStaticMarkup(React.createElement(StageGrid, {
      t: tEn,
      save: createDefaultSave(),
      chapterId: CHAPTER_2_ID,
      onSelectStage: () => {},
    }));
    assertNoChinese(html, 'StageGrid(ch2)');
    expect(html).toContain('Stage 10');
    expect(html).toContain('Boss Trial');
    expect(html).toContain('Mistake Purification');
    expect(html).toContain('Kappa Scholar');
    expect(html).toContain('Great Tengu Chief');
  });
});

describe('戰區切換接線', () => {
  it('島嶼主頁渲染戰區分頁並依章節切換關卡地圖', () => {
    const map = read('src/components/vocabRpg/ChapterMapView.tsx');
    expect(map).toContain('BattleZoneTabs');
    expect(map).toContain('zone={zone}');
    expect(map).toContain('onChange={onZoneChange}');
    expect(map).toContain('chapterId={chapterId}');
    expect(map).toContain('zoneDefOf');
  });

  it('主頁保存目前戰區狀態，並把中階戰鬥帶入 town 舞台', () => {
    const page = read('src/components/vocabRpg/VocabRpgIslandPage.tsx');
    expect(page).toContain("useState<VocabRpgZoneId>('low')");
    expect(page).toContain('onZoneChange={setZone}');
    expect(page).toContain('settleBattle({');
    // 章節題庫與錯題復習戰的取用随結算邏輯下沉到 features/ 的純 reducer。
    const settlement = read('src/features/vocabRpg/engine/battleSettlement.ts');
    expect(settlement).toContain('chapterPool(chapterId)');
    expect(settlement).toContain('chapterReview(chapterId)');
    const view = read('src/components/vocabRpg/BattleView.tsx');
    expect(view).toContain("env={stage.env ?? 'shrine'}");
  });

  it('中階 3D 古都舞台與新妖怪已接入 3D 戰場', () => {
    const stage = read('src/components/vocabRpg/art/BattleStage3D.ts');
    expect(stage).toContain('createBattleTownBackdrop');
    expect(stage).toContain("env === 'town'");
    const factory = read('src/components/vocabRpg/art/Yokai3D.ts');
    for (const id of ['kappa', 'tengu', 'tengu_boss']) expect(factory).toContain(`'${id}'`);
    expect(factory).toContain('createKappa3D');
    expect(factory).toContain('createTenguMask3D');
    expect(factory).toContain('createTenguBoss3D');
  });

  it('高階神域舞台與 N1 妖怪也已接入 3D 戰場', () => {
    const stage = read('src/components/vocabRpg/art/BattleStage3D.ts');
    expect(stage).toContain('createBattleShrineBackdrop');
    expect(stage).toContain("env === 'shrine'");
    const factory = read('src/components/vocabRpg/art/Yokai3D.ts');
    for (const id of ['kitsune', 'oni_boss']) expect(factory).toContain(`'${id}'`);
    expect(factory).toContain('createKitsune3D');
    expect(factory).toContain('createOniBoss3D');
  });
});
