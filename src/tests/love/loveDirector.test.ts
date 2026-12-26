import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_NPCS } from '@/data/love/npcs';
import {
  LOVE_DIRECTOR_LEVELS,
  isLoveDirectorPick,
  loveDirectorCatalog,
  loveDirectorEvent,
} from '@/features/love/selectors/loveDirector';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const PANEL = read('src/components/world/love/LoveDirectorPanel.tsx');
const SANDBOX = read('src/components/world/love/LoveIslandSandbox.tsx');
const HOOK = read('src/features/love/hooks/useLoveDirectorReplay.ts');
const HUD = read('src/components/world/love/LoveHud.tsx');

describe('QA 導演模式：角色 × 階段劇本目錄', () => {
  it('六位角色 × Lv.1～Lv.5 共 30 場，角色與階段組合不重複', () => {
    const catalog = loveDirectorCatalog();
    assert.equal(catalog.length, 30);
    assert.equal(new Set(catalog.map((pick) => `${pick.npcId}-${pick.level}`)).size, 30);
    for (const npc of LOVE_NPCS) {
      for (const level of LOVE_DIRECTOR_LEVELS) {
        assert.ok(loveDirectorEvent(npc.id, level), `${npc.id} Lv.${level} 缺少劇場`);
        assert.equal(isLoveDirectorPick(npc.id, level), true);
      }
    }
    assert.equal(isLoveDirectorPick('haru', 0), false);
    assert.equal(isLoveDirectorPick('haru', 6), false);
  });

  it('Reina Lv.5 星光舞台告白可直接取得，不受好感度或已觀看紀錄影響', () => {
    const event = loveDirectorEvent('reina', 5);
    assert.ok(event);
    assert.equal(event.level, 5);
    assert.equal(event.npcId, 'reina');
    assert.match(event.id, /reina-heart-lv5/);
  });
});

describe('劇本重播器 UI 與沙盒接線', () => {
  it('面板提供六位角色、五個心動階段與播放按鈕', () => {
    assert.match(PANEL, /LOVE_NPCS\.map\(\(npc\) => <button/);
    assert.match(PANEL, /LOVE_DIRECTOR_LEVELS\.map\(\(value\) => <button/);
    assert.match(PANEL, /播放劇場/);
    assert.match(PANEL, /onPlay\(npcId, level\)/);
    assert.match(PANEL, /QA DIRECTOR MODE/);
  });

  it('左上角 HUD 不再有 🎬 劇本重播器，重播只從心動相簿卡片進入', () => {
    assert.equal(/🎬 劇本重播器/.test(HUD), false);
    assert.equal(/LoveDirectorPanel|setDirectorOpen/.test(HUD), false);
    assert.match(HUD, /<LoveCgGalleryModal/);
    assert.match(HUD, /onReplay=\{\(npcId, level\) => \{ setGalleryOpen\(false\); onPlayHeartEvent\(npcId, level, 'replay'\); \}\}/);
    assert.match(HUD, /onRechallenge=\{\(npcId, level\) => \{ setGalleryOpen\(false\); onPlayHeartEvent\(npcId, level, 'challenge'\); \}\}/);
    assert.match(SANDBOX, /const director = useLoveDirectorReplay\(\);/);
    assert.match(SANDBOX, /director\.play\(npcId, level, mode === 'replay'\)/);
    assert.match(SANDBOX, /director\.challenge\(npcId, level\)/);
    assert.match(SANDBOX, /loveCutscenePlacement\(npcId\)/);
    assert.match(HOOK, /activeRef\.current = true/);
    assert.match(HOOK, /setActive\(true\)/);
    assert.match(HOOK, /activeRef\.current = false/);
  });

  it('測試重播不寫入好感度、錯題與已觀看紀錄，結束後只恢復探索位置', () => {
    assert.match(SANDBOX, /if \(director\.activeRef\.current\) return;\s*if \(activeHeartEvent\) love\.applyAffection/);
    assert.match(SANDBOX, /if \(director\.activeRef\.current\) return;\s*if \(activeHeartEvent\) onRecordMistake/);
    assert.match(SANDBOX, /if \(!director\.activeRef\.current\) \{\s*love\.markHeartEventViewed/);
    assert.match(SANDBOX, /director\.finish\(\);/);
  });

  it('重播前先收掉星光 Live，避免劇場 BGM、卡拉 OK 歌詞條與歌姬同時演出', () => {
    assert.match(
      SANDBOX,
      /const event = mode === 'challenge'\s*\? director\.challenge\(npcId, level\)\s*: director\.play\(npcId, level, mode === 'replay'\);\s*if \(!event\) return;\s*\/\/[^\n]*\n\s*live\.stop\(\);/,
    );
  });

  it('劇場 HUD 在導演模式顯示重播的階段，正式遊玩仍顯示實際好感度', () => {
    assert.match(
      SANDBOX,
      /affectionLevel=\{activeHeartEvent\s*\?\s*\(director\.active \? activeHeartEvent\.level : love\.npcState\(activeHeartEvent\.npcId\)\.level\)/,
    );
  });
});
