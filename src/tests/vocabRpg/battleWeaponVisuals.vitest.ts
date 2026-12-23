import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createBattleWeapon, type BattleWeaponId } from '../../components/vocabRpg/art/battle/WeaponProps3D';
import { createSweatEmote, createYokaiEmote } from '../../components/vocabRpg/art/battle/CombatEmotes3D';
import { createYokai3D, type YokaiId } from '../../components/vocabRpg/art/Yokai3D';
import type { VocabRpgTheme } from '../../utils/vocabRpg/types';

const WEAPONS: BattleWeaponId[] = ['wooden_ema', 'fox_mask', 'gold_fan', 'festival_lanterns'];
const THEMES: VocabRpgTheme[] = ['milk-tea', 'night-sea'];
const YOKAI: YokaiId[] = ['daruma', 'tanuki', 'chochin', 'scroll_boss'];

function meshesOf(root: THREE.Object3D): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  root.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh);
  });
  return meshes;
}

describe('主手奧義法器 3D 模型', () => {
  it.each(WEAPONS)('%s 由多個立體零件組成、全部投射陰影並回報法器尖端', (id) => {
    for (const theme of THEMES) {
      const weapon = createBattleWeapon(id, theme);
      const meshes = meshesOf(weapon.group);
      expect(meshes.length).toBeGreaterThanOrEqual(8);
      expect(meshes.every((mesh) => mesh.castShadow)).toBe(true);
      expect(Math.abs(weapon.muzzle.y)).toBeGreaterThan(0.1);
      weapon.update(1.2, 0.9);
      expect(Number.isFinite(weapon.muzzle.x)).toBe(true);
    }
  });

  it('祭典千燈籠在夜海模式提供更亮的暖橘點光源', () => {
    const lightOf = (theme: VocabRpgTheme) => {
      const weapon = createBattleWeapon('festival_lanterns', theme);
      const light = weapon.group.children.find((child) => (child as THREE.PointLight).isPointLight) as THREE.PointLight;
      expect(light).toBeDefined();
      return light.intensity;
    };
    expect(lightOf('night-sea')).toBeGreaterThan(lightOf('milk-tea'));
  });

  it('未知的法器 ID 會回退到預設木製祈願牌', () => {
    const weapon = createBattleWeapon('unknown_relic', 'milk-tea');
    expect(weapon.group.name).toBe('battleWeapon_unknown_relic');
    expect(meshesOf(weapon.group).length).toBeGreaterThan(0);
  });
});

describe('3D 受擊表情 CombatEmotes3D', () => {
  it.each(YOKAI)('%s 受擊時臉上出現 × × 並在頭頂環繞三顆金星', (enemyId) => {
    const model = createYokai3D(enemyId);
    const emote = createYokaiEmote(enemyId);
    expect(emote.group.visible).toBe(false);

    emote.update(2, true);
    expect(emote.group.visible).toBe(true);
    const meshes = meshesOf(emote.group);
    expect(meshes.length).toBeGreaterThanOrEqual(5);
    expect(meshes.every((mesh) => mesh.castShadow)).toBe(true);

    const box = new THREE.Box3().setFromObject(emote.group);
    expect(box.max.y).toBeGreaterThan(model.focusHeight);

    emote.update(2.1, false);
    expect(emote.group.visible).toBe(false);
  });

  it('玩家答錯時汗水滴彈出並在 0.95 秒內淡出', () => {
    const sweat = createSweatEmote();
    expect(sweat.group.visible).toBe(false);

    sweat.trigger(5);
    sweat.update(5.12);
    expect(sweat.group.visible).toBe(true);
    expect(sweat.group.scale.x).toBeGreaterThan(0);

    sweat.update(6);
    expect(sweat.group.visible).toBe(false);
  });
});
