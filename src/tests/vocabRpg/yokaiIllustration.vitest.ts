import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const YOKAI_FILES = {
  daruma: 'src/components/vocabRpg/art/yokai/Daruma.tsx',
  tanuki: 'src/components/vocabRpg/art/yokai/Tanuki.tsx',
  chochin: 'src/components/vocabRpg/art/yokai/Chochin.tsx',
  scroll_boss: 'src/components/vocabRpg/art/yokai/ScrollBoss.tsx',
} as const;

describe('SVG 妖怪立繪統一繪畫標準', () => {
  it('共用畫布使用 240×240 viewBox、地面投影與暈眩星星', () => {
    const shared = read('src/components/vocabRpg/art/yokai/shared.tsx');
    expect(shared).toContain('viewBox="0 0 240 240"');
    expect(shared).toContain('<ellipse');
    expect(shared).toContain('DizzyStars');
    expect(shared).toContain("'hit' | 'stunned'");
    expect(shared).toContain('stroke="#2B1B17"');
    expect(shared).toContain('strokeWidth="4"');
    expect(shared).toContain('fill="#FB7185"');
    expect(shared).toContain('opacity="0.45"');
  });

  it.each(Object.entries(YOKAI_FILES))('%s 具備漸層、粗描邊、腮紅與白眼高光', (_id, path) => {
    const source = read(path);
    expect(source).toContain('<defs>');
    expect(source).toMatch(/Gradient id=/);
    expect(source).toContain('YokaiFrame');
    expect(source).toContain('stroke="#2B1B17"');
    expect(source).toContain('strokeWidth="3.5"');
    expect(source).toContain('<Blush');
    expect(source).toContain('fill="#FFFFFF"');
    expect(source).toContain("state === 'idle'");
    expect(source).toContain('DizzyEyes');
    expect(source).toContain('WavyMouth');
  });

  it('四隻妖怪都由 YokaiIllustration 依 enemyId 分派', () => {
    const dispatcher = read('src/components/vocabRpg/art/YokaiIllustration.tsx');
    for (const id of Object.keys(YOKAI_FILES)) {
      expect(dispatcher).toContain(`'${id}'`);
    }
    expect(dispatcher).toContain('DarumaIllustration');
    expect(dispatcher).toContain('TanukiIllustration');
    expect(dispatcher).toContain('ChochinIllustration');
    expect(dispatcher).toContain('ScrollBossIllustration');
  });

  it('首領護盾會依剩餘數量逐一消失', () => {
    const boss = read(YOKAI_FILES.scroll_boss);
    expect(boss).toContain('shieldsLeft');
    expect(boss).toContain('vrpg-shield-broken');
    expect(boss).toContain('[0, 1, 2]');
  });

  it('3D 積木妖怪與其特效工廠已完全移除', () => {
    expect(existsSync(join(ROOT, 'src/components/vocabRpg/art/Yokai3DFactory.ts'))).toBe(false);
    expect(existsSync(join(ROOT, 'src/components/vocabRpg/art/CombatVfx3D.ts'))).toBe(false);
    for (const path of [
      'src/components/vocabRpg/BattleActors.tsx',
      'src/components/vocabRpg/BattleStageCanvas.tsx',
      'src/components/vocabRpg/BattleStage.tsx',
      'src/components/vocabRpg/BattleView.tsx',
    ]) {
      expect(read(path)).not.toMatch(/createYokaiMesh|Yokai3DFactory|CombatVfx3D/);
    }
  });

  it('戰場由 BattleStage 統籌 3D 玩家與右側 SVG 妖怪', () => {
    const stage = read('src/components/vocabRpg/BattleStage.tsx');
    expect(stage).toContain('BattleStageCanvas');
    expect(stage).toContain('YokaiIllustration');
    expect(stage).toContain('BattleFx');
    expect(stage).toContain('shieldsLeft');
  });
});
