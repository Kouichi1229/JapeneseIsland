import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createYokai3D, type YokaiId } from '../../components/vocabRpg/art/Yokai3D';

const YOKAI: YokaiId[] = [
  'daruma',
  'tanuki',
  'chochin',
  'scroll_boss',
  'kappa',
  'tengu',
  'tengu_boss',
  'kitsune',
  'oni_boss',
];

function boundsOf(root: THREE.Object3D): THREE.Box3 {
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root);
}

describe('妖怪模型站在石舞台台面上', () => {
  it.each(YOKAI)('%s 的最低點剛好落在 y = 0', (enemyId) => {
    const model = createYokai3D(enemyId);
    const box = boundsOf(model.group);
    expect(box.min.y).toBeGreaterThanOrEqual(-1e-3);
    expect(box.min.y).toBeLessThanOrEqual(1e-3);
  });

  it('狸貓原本半顆身體貼在地板，現在抬到兩條腿上站立', () => {
    const tanuki = createYokai3D('tanuki');
    let torso: THREE.Mesh | null = null;
    let legs = 0;
    tanuki.group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (mesh.geometry.type === 'LatheGeometry') torso = mesh;
      if (mesh.geometry.type === 'CylinderGeometry') {
        const { radiusBottom } = (mesh.geometry as THREE.CylinderGeometry).parameters;
        if (radiusBottom > 0.1) legs += 1;
      }
    });
    expect(torso).not.toBeNull();
    // 車削軀幹是整個模型的「身體」，腳掌才是最低點；軀幹底部必須離地。
    const torsoBox = boundsOf(torso!);
    const wholeBox = boundsOf(tanuki.group);
    expect(torsoBox.min.y).toBeGreaterThan(0.1);
    expect(wholeBox.min.y).toBeLessThan(torsoBox.min.y - 0.1);
    // 兩條腿撐住軀幹，不是整顆球坐在地上。
    expect(legs).toBeGreaterThanOrEqual(2);
  });

  it('狸貓待機動畫上下呼吸時不會再沉進地面', () => {
    const tanuki = createYokai3D('tanuki');
    for (let step = 0; step < 24; step += 1) {
      tanuki.update(step * 0.25, 'idle');
      expect(boundsOf(tanuki.group).min.y).toBeGreaterThanOrEqual(-1e-3);
    }
  });

  it('卷軸首領原本有 1 公尺埋在台面下，對齊後抬回地面上', () => {
    const boss = createYokai3D('scroll_boss');
    expect(boss.groundOffset ?? 0).toBeGreaterThan(0.9);
    expect(boundsOf(boss.group).min.y).toBeGreaterThanOrEqual(-1e-3);
  });

  it('每隻妖怪都回報對齊地面的位移，供暈眩表情同步', () => {
    for (const enemyId of YOKAI) {
      const model = createYokai3D(enemyId);
      expect(Number.isFinite(model.groundOffset)).toBe(true);
    }
  });
});
