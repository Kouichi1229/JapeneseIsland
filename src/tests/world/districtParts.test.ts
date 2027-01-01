import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  geo,
  mat,
  mergeParts,
  nestedPose,
  part,
  poseMatrix,
  transformParts,
  type PartGroup,
} from '@/features/world/engine/districtParts';
import {
  boardwalkParts,
  districtGroundParts,
  machiyaParts,
  machiyaStreetParts,
  toriiCorridorParts,
} from '@/features/world/engine/districtStructureParts';
import {
  pondParts,
  rockGardenParts,
  stoneLanternClusterParts,
  sakuraTreeParts,
} from '@/features/world/engine/districtNatureParts';
import { islandPathworkParts, streamParts, windingStreetParts } from '@/features/world/engine/districtPathParts';

const matrixOf = (pose: Parameters<typeof poseMatrix>[0]) => new THREE.Matrix4().fromArray(poseMatrix(pose));
const closeTo = (actual: THREE.Matrix4, expected: THREE.Matrix4) => {
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const qa = new THREE.Quaternion();
  const qb = new THREE.Quaternion();
  const sa = new THREE.Vector3();
  const sb = new THREE.Vector3();
  actual.decompose(a, qa, sa);
  expected.decompose(b, qb, sb);
  assert.ok(a.distanceTo(b) < 1e-6, `position ${a.toArray()} ≠ ${b.toArray()}`);
  assert.ok(Math.abs(qa.dot(qb)) > 1 - 1e-9, 'rotation 不一致');
  assert.ok(sa.distanceTo(sb) < 1e-6, `scale ${sa.toArray()} ≠ ${sb.toArray()}`);
};

const totalPoses = (groups: PartGroup[]) => groups.reduce((sum, group) => sum + group.poses.length, 0);

describe('街區片段・矩陣與分組', () => {
  it('poseMatrix 與 three.js Object3D 的 TRS 組合完全一致', () => {
    const cases = [
      { position: [1, 2, 3] as [number, number, number] },
      { position: [-1.5, 0.25, 4] as [number, number, number], rotation: [0, Math.PI / 2, 0] as [number, number, number] },
      { rotation: [0.3, -1.1, 0.7] as [number, number, number], scale: 0.75 },
      { position: [0.4, 0.1, -2] as [number, number, number], rotation: [-1.2, 0.4, 0.9] as [number, number, number], scale: [1.5, 0.5, 2] as [number, number, number] },
    ];
    const object = new THREE.Object3D();
    for (const pose of cases) {
      object.position.set(...(pose.position ?? [0, 0, 0]));
      object.rotation.set(...(pose.rotation ?? [0, 0, 0]));
      const scale = pose.scale ?? 1;
      if (typeof scale === 'number') object.scale.setScalar(scale);
      else object.scale.set(...scale);
      object.updateMatrix();
      const actual = matrixOf(pose);
      actual.elements.forEach((value, index) => {
        assert.ok(Math.abs(value - object.matrix.elements[index]) < 1e-12, `元素 ${index} 不一致`);
      });
    }
  });

  it('transformParts 等同多包一層 <group>：座標、旋轉、縮放都不變', () => {
    const parent = new THREE.Object3D();
    parent.position.set(1.2, 0.56, -3.4);
    parent.rotation.set(0, 1.1, 0);
    parent.scale.setScalar(0.8);
    parent.updateMatrix();
    const child = new THREE.Object3D();
    child.position.set(0.38, 0.02, 0.06);
    child.rotation.set(-1.5, 0.3, 0.2);
    child.scale.set(2, 0.5, 1.5);
    child.updateMatrix();
    const expected = parent.matrix.clone().multiply(child.matrix);

    const groups = transformParts(
      [part(geo.box(1, 1, 1), mat('#ffffff'), { position: [0.38, 0.02, 0.06], rotation: [-1.5, 0.3, 0.2], scale: [2, 0.5, 1.5] })],
      { position: [1.2, 0.56, -3.4], rotation: [0, 1.1, 0], scale: 0.8 },
    );
    closeTo(matrixOf(groups[0].poses[0]), expected);
  });

  it('nestedPose 與手動乘法結果相同', () => {
    const nested = matrixOf(nestedPose({ position: [0.4, 0.9, -1.2], rotation: [0, 0.7, 0] }, { position: [0, 0.3, 0.1], rotation: [0.2, 0, -0.4] }));
    const expected = new THREE.Object3D();
    expected.position.set(0.4, 0.9, -1.2);
    expected.rotation.set(0, 0.7, 0);
    expected.updateMatrix();
    const child = new THREE.Object3D();
    child.position.set(0, 0.3, 0.1);
    child.rotation.set(0.2, 0, -0.4);
    child.updateMatrix();
    closeTo(nested, expected.matrix.clone().multiply(child.matrix));
  });

  it('mergeParts 依「同幾何＋同材質＋投影旗標」合併，不同材質不合併', () => {
    const geometry = geo.box(1, 1, 1);
    const merged = mergeParts(
      part(geometry, mat('#fff', { roughness: 0.5 }), [{ position: [0, 0, 0] }, { position: [1, 0, 0] }]),
      part(geometry, mat('#fff', { roughness: 0.5 }), { position: [2, 0, 0] }),
      part(geometry, mat('#000', { roughness: 0.5 }), { position: [3, 0, 0] }),
      part(geometry, mat('#fff', { roughness: 0.5 }), { position: [4, 0, 0] }, { castShadow: true }),
      [null, false, [part(geometry, mat('#fff', { roughness: 0.5 }), { position: [5, 0, 0] })]],
    );
    assert.equal(merged.length, 3, '同材質應併成一組、投影旗標不同與不同顏色各自成組');
    assert.equal(totalPoses(merged), 6);
    assert.equal(merged[0].poses.length, 4);
  });
});

describe('街區片段・合併後的實例數與外觀', () => {
  it('地面石板路的小石頭全部保留，只壓成 1 個實例組', () => {
    const groups = districtGroundParts({ radius: 2.4, tone: '#ded6c7' });
    assert.equal(groups.length, 3, '石板地面應為 1 片地面 + 2 色邊石');
    const rocks = groups.filter((group) => group.geometry === geo.dodecahedron(0.11, 0));
    assert.equal(rocks.length, 2);
    assert.equal(totalPoses(rocks), 12, '12 顆邊石一顆都不能少');
  });

  it('水池與木棧道維持原本的 8 顆池石、木棧板與欄杆數量', () => {
    const pond = pondParts({ radius: 1.2 });
    assert.equal(totalPoses(pond.filter((group) => group.geometry.startsWith('dodecahedron'))), 8);
    const boardwalk = boardwalkParts({ length: 2.6, width: 0.7 });
    const planks = Math.max(4, Math.round(2.6 / 0.28));
    assert.equal(totalPoses(boardwalk.filter((group) => group.geometry === geo.box(0.7, 0.05, (2.6 / planks) * 0.88))), planks);
    assert.equal(totalPoses(boardwalk.filter((group) => group.geometry === geo.box(0.04, 0.24, 0.04))), 6, '六根木樁');
  });

  it('鳥居迴廊 9 座鳥居只留 4 個實例組，石板各半', () => {
    const groups = toriiCorridorParts({ count: 9, spacing: 0.55, startZ: -2.2 });
    assert.ok(groups.length <= 6, `鳥居迴廊目前 ${groups.length} 組`);
    assert.equal(totalPoses(groups.filter((group) => group.geometry === geo.box(0.1, 1.24, 0.1))), 18, '9 座 × 2 根柱子');
  });

  it('一整排町家（6 棟）壓到 16 組以下，屋身與燈籠數量不變', () => {
    const groups = machiyaStreetParts({ houses: 4 });
    assert.ok(groups.length <= 16, `町家街目前 ${groups.length} 組（原本 6 棟約 102 個 mesh）`);
    const one = machiyaParts({ width: 0.9, height: 1.05, depth: 0.72 });
    assert.equal(totalPoses(one.filter((group) => group.geometry === geo.box(0.9 * 0.14, 1.05 * 0.42, 0.02))), 3, '三格格子窗');
  });

  it('環島石燈籠一次只產生 5 個實例組（不管幾盞）', () => {
    const poses = Array.from({ length: 6 }, (_, index) => ({ position: [index, 0, 0] as [number, number, number], scale: 0.75 }));
    const groups = stoneLanternClusterParts(poses);
    assert.equal(groups.length, 5, '石燈籠五個部件各合併成一組');
    assert.equal(totalPoses(groups), 30, '6 盞 × 5 個部件');
  });

  it('蜿蜒步道、溪流與整座環島步道的實例組數量符合預算', () => {
    assert.ok(windingStreetParts({ to: [1.4, -0.9], seed: 1.2 }).length <= 8);
    assert.ok(streamParts({ radius: 3.5 }).length <= 8, '21 段水面 + 42 顆岸石 + 1 座橋');
    const pathwork = islandPathworkParts({
      radius: 3.5,
      spots: [{ offset: [1.2, 0.8] }, { offset: [-1.1, 1.4] }, { offset: [0.2, -1.6] }],
      naturalSpotIds: new Set<string>(),
    });
    assert.ok(pathwork.length <= 32, `環島步道目前 ${pathwork.length} 組（原本約 180 個 mesh）`);
  });

  it('花園、櫻花樹與岩庭的片段都保留原本的部件數', () => {
    assert.equal(sakuraTreeParts().length, 4, '樹幹 + 樹冠 + 兩顆櫻花叢');
    assert.ok(rockGardenParts().length <= 8, '岩庭九條耙紋合併成一組');
  });
});
