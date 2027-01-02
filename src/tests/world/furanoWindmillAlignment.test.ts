import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { FURANO_WINDMILL } from '@/features/world/engine/furanoClusters';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import {
  furanoWindmillBladeParts,
  furanoWindmillBodyParts,
  furanoWindmillFrame,
  furanoWindmillHubPosition,
} from '@/features/world/engine/furanoWindmill';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const OFFSET = 0.15;
/** 八角塔身正面（內切圓）與外接圓的比例。 */
const FRONT_FACE_RATIO = Math.cos(Math.PI / 8);
const EPS = 1e-9;

const positions = (groups: readonly PartGroup[]) => groups.flatMap((group) => group.poses.map((pose) => {
  const matrix = pose.matrix ?? poseMatrix(pose);
  return { x: matrix[12], y: matrix[13], z: matrix[14] };
}));

describe('富良野島・荷蘭風車「同一組塔身中心座標」零分離', () => {
  it('塔身所有量體都以 FURANO_WINDMILL 的塔身中心為基準（不再畫在島心原點）', () => {
    const body = furanoWindmillBodyParts();
    assert.ok(body.length >= 5, '塔身片段不足');
    const limit = FURANO_WINDMILL.baseRadius + 0.3;
    for (const point of positions(body)) {
      assert.ok(Math.abs(point.x - FURANO_WINDMILL.x) <= limit, `塔身部件偏離塔身中心 x=${point.x.toFixed(2)}`);
      assert.ok(Math.abs(point.z - FURANO_WINDMILL.z) <= limit, `塔身部件偏離塔身中心 z=${point.z.toFixed(2)}`);
    }
  });

  it('風車軸心由同一組塔身中心推導：軸心與塔身距離 ≤ 塔身半徑 + 0.15（零分離）', () => {
    const frame = furanoWindmillFrame();
    // 塔身中心軸 → 輪轂中心的水平距離。
    assert.ok(
      frame.axisDistance <= frame.hubRadius + OFFSET + EPS,
      `輪轂離塔身 ${frame.axisDistance.toFixed(3)}，超過該高度塔身半徑 ${frame.hubRadius.toFixed(3)} + 0.15`,
    );
    assert.ok(
      frame.axisDistance <= FURANO_WINDMILL.topRadius + OFFSET + EPS,
      `輪轂離塔頂半徑超過容許值（${frame.axisDistance.toFixed(3)}）`,
    );
    // 輪轂至少要比正面牆面更外側，扇葉才不會插進牆體。
    assert.ok(frame.hubZ > frame.frontFaceZ, '輪轂沒有突出塔身正面牆面');
    // 軸心座標＝塔身中心 ＋ 輪轂偏移，X 完全不偏移（正對塔身）。
    const hub = furanoWindmillHubPosition();
    assert.ok(Math.abs(hub[0] - FURANO_WINDMILL.x) < EPS, '輪轂 X 沒有對齊塔身中心');
    assert.ok(Math.abs(hub[1] - frame.hubY) < EPS);
    assert.ok(Math.abs(hub[2] - (FURANO_WINDMILL.z + frame.hubZ)) < EPS, '輪轂 Z 沒有由塔身中心推導');
  });

  it('短木軸筒一端埋進塔身牆體、一端接到輪轂（實體連接，不留縫隙）', () => {
    const frame = furanoWindmillFrame();
    const innerZ = frame.axleCenterZ - frame.axleLength / 2;
    const outerZ = frame.axleCenterZ + frame.axleLength / 2;
    assert.ok(innerZ < frame.frontFaceZ - 0.05, `木軸筒沒有埋進牆體（內端 ${innerZ.toFixed(3)}）`);
    assert.ok(Math.abs(outerZ - frame.hubZ) < 1e-6, '木軸筒外端沒有接到輪轂');
    // 牆體正面必須落在塔身半徑之內，軸筒才咬得住塔身。
    assert.ok(frame.frontFaceZ < frame.hubRadius, '正面牆面位置超過塔身半徑');
    assert.ok(Math.abs(frame.frontFaceZ - frame.hubRadius * FRONT_FACE_RATIO) < EPS);
  });

  it('四片扇葉旋轉時不撞屋簷、不插進地面', () => {
    const frame = furanoWindmillFrame();
    // 扇葉最低點高於草地。
    assert.ok(frame.bladeLowestY > 0.8, `扇葉會掃到地面（最低 ${frame.bladeLowestY.toFixed(2)}）`);
    // 屋簷正面最外緣（八角內切圓）必須完全落在扇葉平面之後。
    const eaveFrontZ = frame.roofEaveRadius * FRONT_FACE_RATIO;
    const bladeBackZ = frame.hubZ - FURANO_WINDMILL.bladeThickness * 0.62;
    assert.ok(bladeBackZ > eaveFrontZ + 0.02, `扇葉與屋簷重疊（扇葉 ${bladeBackZ.toFixed(3)} / 屋簷 ${eaveFrontZ.toFixed(3)}）`);
    // 扇葉外緣半徑＋帆面寬度也不會繞回塔身。
    const bladeReach = FURANO_WINDMILL.bladeRadius + FURANO_WINDMILL.bladeWidth;
    assert.ok(bladeReach > frame.hubRadius, '扇葉長度不足');
    const blades = furanoWindmillBladeParts();
    const sails = blades.find((group) => group.material.color === FURANO_WINDMILL.bladeColor);
    assert.ok(sails && sails.poses.length === 4, '扇葉不是四葉');
    // 扇葉全部落在輪轂前方（＋Z），旋轉時不會掃回塔身。
    for (const point of positions(blades)) {
      assert.ok(point.z >= -FURANO_WINDMILL.bladeThickness, '扇葉有量體退到輪轂後方');
    }
  });

  it('地標元件把旋轉群組掛在同一個輪轂座標，且仍以 spinSpeed 緩慢旋轉', () => {
    const source = read('src/components/world/scenes/landmarks/furano.tsx');
    assert.match(source, /furanoWindmillHubPosition/, '旋轉群組沒有讀塔身框架的輪轂座標');
    assert.doesNotMatch(source, /hubZ/, '元件又自行寫死輪轂偏移');
    assert.match(source, /rotation\.z = clock\.elapsedTime \* FURANO_WINDMILL\.spinSpeed/);
  });

  it('所有幾何矩陣都是有限數值，且新增／修改檔案 ≤ 400 行、engine 維持純 TS', () => {
    for (const group of [...furanoWindmillBodyParts(), ...furanoWindmillBladeParts()]) {
      for (const pose of group.poses) {
        const matrix = pose.matrix ?? poseMatrix(pose);
        assert.equal(matrix.length, 16);
        for (const value of matrix) assert.ok(Number.isFinite(value), '風車矩陣出現 NaN／Infinity');
      }
    }
    for (const path of [
      'src/features/world/engine/furanoWindmill.ts',
      'src/features/world/engine/furanoClusters.ts',
      'src/components/world/scenes/landmarks/furano.tsx',
      'src/tests/world/furanoWindmillAlignment.test.ts',
    ]) {
      assert.ok(read(path).replace(/\n$/, '').split('\n').length <= 400, `${path} 超過 400 行`);
    }
    const engine = read('src/features/world/engine/furanoWindmill.ts');
    assert.doesNotMatch(engine, /from 'three'|from 'react'|useFrame|onClick/, 'engine 必須是純 TS');
  });
});
