import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createTeaShop3D } from '../../components/vocabRpg/art/TeaShop3D';

function findGroup(root: THREE.Object3D, name: string): THREE.Object3D | undefined {
  return root.children.find((child) => child.name === name);
}

describe('日式道具屋 3D 攤位結構', () => {
  it('組裝石板地、攤位、商品與可點擊碰撞箱', () => {
    const rig = createTeaShop3D('milk-tea');
    expect(rig.root.children.length).toBeGreaterThanOrEqual(4);
    expect(findGroup(rig.root, 'teashop_environment')).toBeTruthy();
    expect(findGroup(rig.root, 'teashop_booth')).toBeTruthy();
    expect(findGroup(rig.root, 'teashop_goods')).toBeTruthy();
    expect(rig.interactiveHitbox.name).toBe('vocab_rpg_tea_shop');
    expect(rig.interactiveHitbox.visible).toBe(true);
  });

  it('老闆站位高於櫃檯踏台，上半身可露出櫃面', () => {
    const rig = createTeaShop3D('milk-tea');
    expect(rig.npcAnchor.x).toBe(0);
    expect(rig.npcAnchor.y).toBeGreaterThan(0.15);
    expect(rig.npcAnchor.z).toBeLessThan(0);
  });

  it('商品全部落在櫃檯與階梯展示架的高度範圍內', () => {
    const rig = createTeaShop3D('milk-tea');
    const goods = findGroup(rig.root, 'teashop_goods');
    expect(goods).toBeTruthy();
    const bounds = new THREE.Box3().setFromObject(goods as THREE.Object3D);
    expect(bounds.min.y).toBeGreaterThan(0.55);
    expect(bounds.max.y).toBeLessThan(1.6);
    expect(bounds.max.x - bounds.min.x).toBeGreaterThan(1.5);
  });

  it('購買慶祝後商品材質閃爍金光，結束後回到原本亮度', () => {
    const rig = createTeaShop3D('milk-tea');
    const goods = findGroup(rig.root, 'teashop_goods') as THREE.Group;
    const materials: THREE.MeshStandardMaterial[] = [];
    goods.traverse((object) => {
      const material = (object as THREE.Mesh).material;
      const list = Array.isArray(material) ? material : material ? [material] : [];
      list.forEach((entry) => {
        if ((entry as THREE.MeshStandardMaterial).emissive) materials.push(entry as THREE.MeshStandardMaterial);
      });
    });
    expect(materials.length).toBeGreaterThan(5);
    const baseline = new Map(materials.map((material) => [material, material.emissiveIntensity]));

    rig.update(1);
    expect(materials.every((material) => material.emissiveIntensity === baseline.get(material))).toBe(true);

    rig.celebrate(1);
    rig.update(1.4);
    expect(materials.some((material) => material.emissiveIntensity > 0.5)).toBe(true);

    rig.update(3);
    expect(materials.every((material) => material.emissiveIntensity === baseline.get(material))).toBe(true);
  });

  it('櫃檯後方老闆為獨立的和風掌櫃 NPC，不沿用玩家外觀', () => {
    const rig = createTeaShop3D('milk-tea');
    expect(rig.shopkeeper.name).toBe('teashop_shopkeeper');
    expect(rig.shopkeeper.parent).toBe(rig.root);
    expect(rig.shopkeeper.position.x).toBe(rig.npcAnchor.x);
    expect(rig.shopkeeper.position.y).toBe(rig.npcAnchor.y);
    const meshes: THREE.Mesh[] = [];
    rig.shopkeeper.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh);
    });
    // 作務衣、頭巾、圍裙與臉部零件構成完整掌櫃造型
    expect(meshes.length).toBeGreaterThanOrEqual(18);
    expect(meshes.every((mesh) => mesh.castShadow)).toBe(true);
    const bounds = new THREE.Box3().setFromObject(rig.shopkeeper);
    expect(bounds.max.y).toBeGreaterThan(0.85);
  });

  it('購買成功時掌櫃欠身答謝並回到站姿', () => {
    const rig = createTeaShop3D('milk-tea');
    const head = rig.shopkeeper.children[0];
    rig.update(1);
    const restPitch = head.rotation.x;
    rig.celebrate(1);
    rig.update(1.7);
    expect(Math.abs(head.rotation.x)).toBeGreaterThan(Math.abs(restPitch));
    for (let frame = 0; frame < 60; frame += 1) rig.update(6 + frame * 0.016);
    expect(Math.abs(head.rotation.x)).toBeLessThan(0.02);
  });

  it('夜海主題仍會建立同一組展示商品', () => {
    const night = createTeaShop3D('night-sea');
    expect(findGroup(night.root, 'teashop_goods')).toBeTruthy();
  });
});
