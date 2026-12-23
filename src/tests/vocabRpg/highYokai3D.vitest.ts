import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lineCount = (path: string) => read(path).split('\n').length;

const KITSUNE = 'src/components/vocabRpg/art/yokai3d/Kitsune3D.ts';
const ONI_BOSS = 'src/components/vocabRpg/art/yokai3d/OniBoss3D.ts';
const SHRINE = 'src/components/vocabRpg/art/battle/battleShrineBackdrop3D.ts';
const N1_VOCAB = 'src/data/vocabRpg/vocab-high-n1.ts';

describe('高階 3D 妖怪：九尾靈狐與雷鳴大鬼神', () => {
  it('九尾靈狐具備雪白身軀、朱紅耳尖與額紋、扇形九尾與藍色狐火', () => {
    const kitsune = read(KITSUNE);
    expect(kitsune).toContain('createEars');
    expect(kitsune).toContain('createForeheadMark');
    expect(kitsune).toContain('createTails');
    expect(kitsune).toContain('createFoxFire');
    expect(kitsune).toMatch(/for \(let i = 0; i < TAIL_COUNT;/);
    expect(kitsune).toContain('TAIL_COUNT = 9');
    expect(kitsune).toContain('FOX_FIRE');
    expect(kitsune).toContain('latheMesh');
    expect(kitsune).toContain('extrudeMesh');
    expect(kitsune).toContain('markShadows');
    expect(kitsune).toContain('update');
  });

  it('雷鳴大鬼神具備雙角鬼面、金色雷鼓圓環與三層環繞護盾', () => {
    const oni = read(ONI_BOSS);
    expect(oni).toContain('createHorns');
    expect(oni).toContain('createOniFace');
    expect(oni).toContain('createThunderRing');
    expect(oni).toMatch(/for \(let i = 0; i < 6;/);
    expect(oni).toContain('createShieldLayers');
    expect(oni).toMatch(/for \(let i = 0; i < 3;/);
    expect(oni).toContain('thunder.group.rotation.z');
    expect(oni).toContain('shields.rotation.y');
    expect(oni).toContain('markShadows');
  });

  it('兩隻新妖怪都由 Yokai3D 依 enemyId 分派，並登錄尺寸補償', () => {
    const factory = read('src/components/vocabRpg/art/Yokai3D.ts');
    expect(factory).toContain("'kitsune'");
    expect(factory).toContain("'oni_boss'");
    expect(factory).toContain('createKitsune3D');
    expect(factory).toContain('createOniBoss3D');
    expect(factory).toMatch(/kitsune: 1\.14/);
    expect(factory).toMatch(/oni_boss: 1\.02/);
  });

  it('新增的 3D 美術全部禁止 PlaneGeometry 平面貼紙與黑描邊貼片', () => {
    for (const path of [KITSUNE, ONI_BOSS, SHRINE]) {
      expect(read(path), path).not.toContain('PlaneGeometry');
      expect(read(path), path).not.toContain('LineBasicMaterial');
    }
  });

  it('單檔紅線：N1 題庫與三支新美術檔皆不超過 400 行', () => {
    for (const path of [N1_VOCAB, KITSUNE, ONI_BOSS, SHRINE]) {
      expect(lineCount(path), `${path} 超過 400 行紅線`).toBeLessThanOrEqual(400);
    }
    expect(lineCount(N1_VOCAB), 'N1 題庫需 ≤ 350 行').toBeLessThanOrEqual(350);
  });
});

describe('高階 3D 神域結界舞台', () => {
  it('注連繩石柱陣、漂浮紙垂與紫金神域光塵齊備，支援日夜雙主題', () => {
    const shrine = read(SHRINE);
    expect(shrine).toContain('createShrinePillar');
    expect(shrine).toContain('createShimenawaSpan');
    expect(shrine).toContain('shideShape');
    expect(shrine).toContain('createDivineDust');
    expect(shrine).toContain('createSacredRings');
    expect(shrine).toContain("theme === 'night-sea'");
    expect(shrine).toContain('VIOLET');
    expect(shrine).toContain('GOLD');
    expect(shrine).toContain('createBattleShrineBackdrop');
    expect(shrine).toContain('update');
  });

  it('BattleStage3D 依 shrine 環境切換神域結界，town 與低階舞台不受影響', () => {
    const stage = read('src/components/vocabRpg/art/BattleStage3D.ts');
    expect(stage).toContain('createBattleShrineBackdrop');
    expect(stage).toContain("env === 'shrine'");
    expect(stage).toContain("env === 'town'");
    expect(stage).toContain('createBattleBackdrop');
    expect(stage).toContain("env: BattleEnvironment = 'village'");
  });

  it('新妖怪也登錄了暈眩表情的眼睛座標與頭頂高度', () => {
    const emotes = read('src/components/vocabRpg/art/battle/CombatEmotes3D.ts');
    expect(emotes).toContain('kitsune: {');
    expect(emotes).toContain('oni_boss: {');
  });
});
