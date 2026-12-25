import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const YOKAI_FILES = {
  daruma: 'src/components/vocabRpg/art/yokai3d/Daruma3D.ts',
  tanuki: 'src/components/vocabRpg/art/yokai3d/Tanuki3D.ts',
  chochin: 'src/components/vocabRpg/art/yokai3d/Chochin3D.ts',
  scroll_boss: 'src/components/vocabRpg/art/yokai3d/ScrollBoss3D.ts',
} as const;

describe('精緻多部件 3D 立體雕塑妖怪', () => {
  it.each(Object.entries(YOKAI_FILES))('%s 以車削曲面與立體擠出組裝，全部開啟陰影', (_id, path) => {
    const source = read(path);
    expect(source.includes('LatheGeometry') || source.includes('latheMesh')).toBe(true);
    expect(source.includes('ExtrudeGeometry') || source.includes('extrudeMesh') || source.includes('curvedStroke')).toBe(true);
    expect(source.includes('castShadow') || source.includes('markShadows')).toBe(true);
    expect(source).toContain('markShadows');
    expect(source).toContain('update');
  });

  it('共用雕塑工具實際使用 LatheGeometry 與 ExtrudeGeometry', () => {
    const shared = read('src/components/vocabRpg/art/yokai3d/shared.ts');
    expect(shared).toContain('new THREE.LatheGeometry');
    expect(shared).toContain('new THREE.ExtrudeGeometry');
  });

  it('全部 3D 妖怪美術禁止使用 PlaneGeometry 貼紙', () => {
    for (const path of [
      ...Object.values(YOKAI_FILES),
      'src/components/vocabRpg/art/yokai3d/shared.ts',
      'src/components/vocabRpg/art/battle/BattleProjectile3D.ts',
      'src/components/vocabRpg/art/battle/battleArena3D.ts',
      'src/components/vocabRpg/art/battle/battleBackdrop3D.ts',
    ]) {
      expect(read(path), path).not.toContain('PlaneGeometry');
    }
  });

  it('首領具備追蹤巨眼、鬼角皇冠與繞軸公轉的三面護盾', () => {
    const boss = read(YOKAI_FILES.scroll_boss);
    expect(boss).toContain('eyeGroup.rotation.y');
    expect(boss).toContain('shields.rotation.y');
    expect(boss).toContain('createEye');
    expect(boss).toContain('roundedRect(2.0, 1.42');
  });

  it('四隻妖怪都由 Yokai3D 依 enemyId 分派', () => {
    const dispatcher = read('src/components/vocabRpg/art/Yokai3D.ts');
    for (const id of Object.keys(YOKAI_FILES)) {
      expect(dispatcher).toContain(`'${id}'`);
    }
    expect(dispatcher).toContain('createDaruma3D');
    expect(dispatcher).toContain('createTanuki3D');
    expect(dispatcher).toContain('createChochin3D');
    expect(dispatcher).toContain('createScrollBoss3D');
  });

  it('扁平 SVG 立牌與舊 2D 妖怪已完全移除', () => {
    expect(existsSync(join(ROOT, 'src/components/vocabRpg/art/yokai'))).toBe(false);
    expect(existsSync(join(ROOT, 'src/components/vocabRpg/art/YokaiIllustration.tsx'))).toBe(false);
    for (const path of [
      'src/components/vocabRpg/BattleActors.tsx',
      'src/components/vocabRpg/BattleStageCanvas.tsx',
      'src/components/vocabRpg/BattleStage.tsx',
      'src/components/vocabRpg/BattleView.tsx',
    ]) {
      expect(read(path)).not.toMatch(/YokaiIllustration|createYokaiMesh|Yokai3DFactory|CombatVfx3D/);
    }
  });

  it('3D 彈道拖著光尾並在命中後炸出立體粒子', () => {
    const projectile = read('src/components/vocabRpg/art/battle/BattleProjectile3D.ts');
    expect(projectile).toContain('TRAIL_COUNT');
    expect(projectile).toContain('PARTICLE_COUNT');
    expect(projectile).toContain('burst');
    expect(projectile).toContain('quadratic');
  });

  it('戰場由 BattleStage 統籌 3D 玩家、3D 妖怪與 3D 彈道', () => {
    const stage = read('src/components/vocabRpg/BattleStage.tsx');
    expect(stage).toContain('BattleStageCanvas');
    expect(stage).toContain('BattleFx');
    expect(stage).toContain('damagePopups');
    const actors = read('src/components/vocabRpg/BattleActors.tsx');
    expect(actors).toContain('createYokai3D');
    expect(actors).toContain('createBattleProjectile');
  });
});

describe('3/4 過肩透視 3D 戰鬥鏡頭與真實光影', () => {
  it('鏡頭位於玩家左後方偏高處並看向妖怪方向', () => {
    const stage = read('src/components/vocabRpg/art/BattleStage3D.ts');
    expect(stage).toMatch(/home: new THREE\.Vector3\(-2\.6, 2\.5, 4\.8\)/);
    expect(stage).toMatch(/look: new THREE\.Vector3\(0\.6, 1\.0, -0\.8\)/);
    expect(stage).toContain('player: new THREE.Vector3(-1.3, 0, 1.4)');
    expect(stage).toContain('enemy: new THREE.Vector3(1.7, 0, -1.6)');
  });

  it('開啟 PCFSoftShadowMap 並由平行光投射陰影', () => {
    const canvas = read('src/components/vocabRpg/BattleStageCanvas.tsx');
    // 柔和陰影（PCFSoftShadowMap）由共用 IslandCanvas 的 standard profile 統一開啟。
    expect(canvas).toContain('<IslandCanvas');
    const settings = read('src/components/world/shared/islandCanvasSettings.ts');
    expect(settings).toContain("shadowMapType: mobile ? 'pcf' : 'pcf-soft'");
    expect(read('src/components/world/shared/IslandCanvas.tsx')).toContain('THREE.PCFSoftShadowMap');
    expect(canvas).toContain('shadow-mapSize');
    expect(canvas).toContain('castShadow');
  });

  it('動態運鏡：待機呼吸、攻擊推進與奧義特寫震動', () => {
    const rig = read('src/components/vocabRpg/BattleCameraRig.tsx');
    expect(rig).toContain('Math.sin(elapsed * 0.42)');
    expect(rig).toContain('BATTLE_CAMERA.attack');
    expect(rig).toContain('BATTLE_CAMERA.ultimate');
    expect(rig).toContain('Math.sin(elapsed * 71)');
  });

  it('遠景 z=-5 到 -10 佈滿多層次山巒、櫻花林與石燈籠', () => {
    const backdrop = read('src/components/vocabRpg/art/battle/battleBackdrop3D.ts');
    expect(backdrop).toMatch(/-10\.5/);
    expect(backdrop).toContain('cherryTree');
    expect(backdrop).toContain('stoneLantern');
    expect(backdrop).toContain('torii');
  });
});
