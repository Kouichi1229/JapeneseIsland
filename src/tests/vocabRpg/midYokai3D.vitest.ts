import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const KAPPA = 'src/components/vocabRpg/art/yokai3d/Kappa3D.ts';
const TENGU = 'src/components/vocabRpg/art/yokai3d/Tengu3D.ts';
const TENGU_BOSS = 'src/components/vocabRpg/art/yokai3d/TenguBoss3D.ts';
const TOWN = 'src/components/vocabRpg/art/battle/battleTownBackdrop3D.ts';

describe('中階 3D 妖怪：河童書生與天狗面具客', () => {
  it('河童書生具備水盤、鳥喙、龜殼與和風書卷，全部使用立體幾何', () => {
    const kappa = read(KAPPA);
    expect(kappa).toContain('createWaterDish');
    expect(kappa).toContain('createShell');
    expect(kappa).toContain('createScroll');
    expect(kappa).toContain('ConeGeometry');
    expect(kappa).toContain('latheMesh');
    expect(kappa).toContain('extrudeMesh');
    expect(kappa).toContain('markShadows');
    expect(kappa).toContain('update');
  });

  it('天狗面具客具備朱紅臉譜、立體長鼻、山伏小帽、金羽團扇與黑羽翼', () => {
    const tengu = read(TENGU);
    expect(tengu).toContain('createMask');
    expect(tengu).toContain('createCap');
    expect(tengu).toContain('createFeatherFan');
    expect(tengu).toContain('createWings');
    expect(tengu).toContain('CylinderGeometry');
    expect(tengu).toContain('latheMesh');
    expect(tengu).toContain('markShadows');
  });

  it('大天狗首領額外具備三層環繞護盾', () => {
    const tengu = read(TENGU);
    expect(tengu).toContain('createShieldLayers');
    expect(tengu).toMatch(/for \(let i = 0; i < 3;/);
    expect(tengu).toContain('shields.rotation.y');
    expect(read(TENGU_BOSS)).toContain('createTengu3D(true)');
  });

  it('新增 3D 美術皆未使用 PlaneGeometry 貼紙', () => {
    for (const path of [KAPPA, TENGU, TENGU_BOSS, TOWN]) {
      expect(read(path), path).not.toContain('PlaneGeometry');
    }
  });
});

describe('中階 3D 古都舞台', () => {
  it('木造町家、圍籬、楓紅樹叢與暖光石燈籠齊備，並支援日夜雙主題', () => {
    const town = read(TOWN);
    expect(town).toContain('machiya');
    expect(town).toContain('woodenFence');
    expect(town).toContain('mapleShrub');
    expect(town).toContain('warmLantern');
    expect(town).toContain("theme === 'night-sea'");
    expect(town).toContain('createBattleTownBackdrop');
    expect(town).toContain('update');
  });
});
