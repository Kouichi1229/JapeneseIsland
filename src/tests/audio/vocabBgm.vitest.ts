import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  playShopEquip,
  playVocabCast,
  playVocabHit,
  playVocabMiss,
  playVocabUltimate,
} from '../../utils/soundEffects';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const BGM_MANAGER = read('src/components/audio/BgmManager.tsx');
const ISLAND_PAGE = read('src/components/vocabRpg/VocabRpgIslandPage.tsx');
const BATTLE_VIEW = read('src/components/vocabRpg/BattleView.tsx');

describe('單字冒險島：Suno BGM 分區播放', () => {
  it('三首專屬音檔都存在於 public/audio/vocab-rpg/', () => {
    for (const file of ['island_shop.mp3', 'battle_normal.mp3', 'battle_boss.mp3']) {
      expect(existsSync(join(ROOT, 'public/audio/vocab-rpg', file)), file).toBe(true);
    }
  });

  it('BgmManager 以單一 audio 實例按需切換三首曲目', () => {
    expect(BGM_MANAGER).toContain("vocabIsland: '/audio/vocab-rpg/island_shop.mp3'");
    expect(BGM_MANAGER).toContain("vocabBattle: '/audio/vocab-rpg/battle_normal.mp3'");
    expect(BGM_MANAGER).toContain("vocabBoss: '/audio/vocab-rpg/battle_boss.mp3'");
    expect(BGM_MANAGER.match(/^\s*<audio/gm)).toHaveLength(2); // BGM 本體＋iOS keep-alive
    expect(BGM_MANAGER).toMatch(/const FADE_IN = 800;/);
    expect(BGM_MANAGER).toMatch(/const FADE_OUT = 800;/);
    expect(BGM_MANAGER).toContain("document.addEventListener('visibilitychange', onVisibility)");
  });

  it('浮空島地圖／整備／茶屋播 island_shop，離開即恢復群島 BGM', () => {
    expect(ISLAND_PAGE).toContain("setScene('vocabIsland')");
    expect(ISLAND_PAGE).toContain("return () => setScene('islands')");
  });

  it('一般妖怪戰與 Boss 決戰各自切換專屬 BGM', () => {
    expect(BATTLE_VIEW).toContain("setScene(stage.kind === 'boss' ? 'vocabBoss' : 'vocabBattle')");
    expect(BATTLE_VIEW).toContain("return () => setScene('vocabIsland')");
  });
});

describe('單字冒險島：程式化戰鬥音效', () => {
  it('五個戰鬥音效都由 soundEffects 匯出且可在無 AudioContext 環境安全呼叫', () => {
    for (const play of [playVocabCast, playVocabHit, playVocabMiss, playVocabUltimate, playShopEquip]) {
      expect(typeof play).toBe('function');
      expect(() => play()).not.toThrow();
    }
    expect(() => playVocabHit(true)).not.toThrow();
  });
});
