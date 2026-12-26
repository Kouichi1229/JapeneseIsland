import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { applyLoveInstances, type LoveInstance } from '@/components/world/love/loveInstancing';
import { LOVE_SAKURA_CROWN } from '@/features/love/constants';
import { LOVE_SAKURA_SEASON, loveSakuraCrown } from '@/features/love/selectors/loveSakuraSeason';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const INSTANCING = read('src/components/world/love/loveInstancing.tsx');
const GARDEN = read('src/components/world/love/lovePropsGarden.tsx');
const TERRAIN = read('src/components/world/love/LoveTerrain.tsx');
const SHRINE = read('src/components/world/love/LoveZoneShrine.tsx');

const sakuraTreeSource = GARDEN.slice(
  GARDEN.indexOf('export function SakuraTree'),
  GARDEN.indexOf('export function ShrubCluster'),
);

describe('戀愛心動島永久春季：白天晴空粉櫻、夜晚星光夜櫻', () => {
  it('島嶼季節固定為 spring，且白天與夜晚都回傳完整花冠色票', () => {
    assert.equal(LOVE_SAKURA_SEASON, 'spring');
    for (const night of [false, true]) {
      const crown = loveSakuraCrown(night);
      assert.ok(crown.colors.length >= 2, '花冠至少要兩種粉色');
      for (const color of crown.colors) {
        assert.match(color, /^#[0-9a-f]{6}$/i);
        assert.notEqual(color.toLowerCase(), '#ffffff', '花冠不得退成白色球');
      }
    }
  });

  it('夜晚只把花色調成夜櫻並補上自發光，不關閉花朵', () => {
    const day = loveSakuraCrown(false);
    const night = loveSakuraCrown(true);
    assert.equal(day.emissive, '#000000');
    assert.equal(day.emissiveIntensity, 0);
    assert.notEqual(night.emissive, '#000000');
    assert.ok(night.emissiveIntensity > 0 && night.emissiveIntensity < 0.5);
    assert.equal(LOVE_SAKURA_CROWN.season, 'spring');
  });

  it('SakuraTree 無條件掛載花冠，樹幹不會變成無花枯樹', () => {
    assert.match(sakuraTreeSource, /const crown = loveSakuraCrown\(night\);/);
    assert.match(sakuraTreeSource, /instances=\{blossoms\}/);
    assert.match(sakuraTreeSource, /crown\.colors\[index % crown\.colors\.length\]/);
    assert.doesNotMatch(sakuraTreeSource, /\{!night &&/, '不得在白天隱藏花冠');
    assert.doesNotMatch(sakuraTreeSource, /\{night &&/, '不得只在夜晚顯示花冠');
    assert.doesNotMatch(sakuraTreeSource, /sphereGeometry/, '樹根不得出現任何球體積雪');
  });
});

describe('晝夜換材質時 InstancedMesh 不得遺失 instanceMatrix', () => {
  it('建構 args 只帶數量：材質與幾何走 props 就地更新，避免 R3F 重建網格', () => {
    assert.match(INSTANCING, /args=\{\[undefined, undefined, Math\.max\(count, 1\)\]\}/);
    assert.match(INSTANCING, /geometry=\{geometry\}/);
    assert.match(INSTANCING, /material=\{material\}/);
    assert.doesNotMatch(INSTANCING, /args=\{\[geometry, material/, '材質不得放進 args，否則換材質會重建並清空矩陣');
    assert.match(INSTANCING, /if \(ref\.current\) applyLoveInstances\(ref\.current, instances\);/);
    assert.match(INSTANCING, /\}, \[instances, count\]\);/);
  });

  it('applyLoveInstances 寫入位置、縮放、顏色與實際數量', () => {
    const mesh = new THREE.InstancedMesh(undefined, undefined, 3);
    const instances: LoveInstance[] = [
      { position: [1, 2, 3], rotation: [0, 0.5, 0], scale: 2, color: '#f7c6d6' },
      { position: [-4, 0, 1], scale: [1, 2, 3], color: '#fbe0e8' },
    ];
    applyLoveInstances(mesh, instances);
    assert.equal(mesh.count, 2);

    const matrix = new THREE.Matrix4();
    mesh.getMatrixAt(0, matrix);
    assert.deepEqual(new THREE.Vector3().setFromMatrixPosition(matrix).toArray(), [1, 2, 3]);
    assert.ok(Math.abs(new THREE.Vector3().setFromMatrixScale(matrix).x - 2) < 1e-6);

    mesh.getMatrixAt(1, matrix);
    const secondScale = new THREE.Vector3().setFromMatrixScale(matrix);
    assert.ok(Math.abs(secondScale.y - 2) < 1e-6 && Math.abs(secondScale.z - 3) < 1e-6);

    const color = new THREE.Color();
    mesh.getColorAt(0, color);
    assert.equal(color.getHexString(), 'f7c6d6');
  });

  it('就地換材質與幾何（晝夜切換）後花冠矩陣完好，不會塌成樹根白球', () => {
    const crown = loveSakuraCrown(false);
    const blossomSpots: Array<[number, number, number]> = [
      [0, 3.1, 0], [-0.9, 2.6, 0.3], [0.85, 2.7, -0.2], [0.2, 3.5, 0.7],
      [-0.4, 3.3, -0.75], [1.3, 2.2, 0.5], [-1.25, 2.3, -0.4],
    ];
    const mesh = new THREE.InstancedMesh(undefined, undefined, blossomSpots.length);
    applyLoveInstances(mesh, blossomSpots.map((position, index) => ({
      position,
      scale: 1.1,
      color: crown.colors[index % crown.colors.length],
    })));
    const before = new THREE.Matrix4();
    mesh.getMatrixAt(0, before);

    mesh.material = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#8f5b78' });
    mesh.geometry = new THREE.IcosahedronGeometry(1, 1);

    const after = new THREE.Matrix4();
    mesh.getMatrixAt(0, after);
    assert.ok(after.equals(before), '換材質後矩陣必須保持原位');
    assert.equal(mesh.count, blossomSpots.length);
  });
});

describe('樹根與神社石階前不再有白色積雪球／半圓異物', () => {
  const LOVE_PROP_FILES = [
    'lovePropsGarden.tsx', 'LoveTerrain.tsx', 'LoveZoneShrine.tsx',
    'lovePropsCore.tsx', 'LoveZoneDockCoast.tsx', 'lovePropsCoast.tsx',
  ];

  it('戀愛島所有 3D 裝飾都沒有雪球或半球體幾何', () => {
    for (const file of LOVE_PROP_FILES) {
      const source = read(`src/components/world/love/${file}`);
      assert.doesNotMatch(source, /hemisphereGeometry|snowMound|snowball|snowBall/i, `${file} 仍有積雪球`);
      assert.doesNotMatch(source, /thetaLength|phiLength/, `${file} 仍有半球體裝飾`);
    }
  });

  it('石階扶手只在頂端保留一顆銅球，階梯口（index 0）沒有任何球體', () => {
    assert.doesNotMatch(TERRAIN, /index === 0/);
    assert.match(TERRAIN, /\{index === 6 && \(/);
    const railing = TERRAIN.slice(TERRAIN.indexOf('7 根欄杆立柱'), TERRAIN.indexOf('function MarketGround'));
    assert.equal((railing.match(/<sphereGeometry/g) ?? []).length, 1);
    assert.match(railing, /color="#e8c46a"/);
  });

  it('神社境內沒有任何以 night 條件掛載的球體裝飾', () => {
    assert.doesNotMatch(SHRINE, /night &&[\s\S]{0,80}<sphereGeometry/);
  });
});
