/**
 * 御台場沙盒「去 AI 化精修」的純數學守門測試。
 *
 * 對應施工單任務一（6 項缺陷）與任務二（三組建築細節）：
 * ① 跑馬燈方向、② 招牌日英雙語與視野淨空、③ 刪除兩條懸空黑線、
 * ④ 斜坡／階梯護欄隨坡度傾斜、⑤ 海岸路燈去重、⑥ Sky Walk 去生硬感，
 * 以及碼頭白弧棚／龍門架、商場二樓木甲板露台、砲台遺跡與沙灘西延。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_LAND,
  ODAIBA_PARK_LIBERTY,
  ODAIBA_PARK_MALL_TERRACE,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_SKYWALK as SKY,
  ODAIBA_PARK_WEST_GREEN as GREEN,
} from '@/data/world/odaibaParkWestLayout';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import {
  odaibaParkBoardwalkLamps,
  odaibaParkLampAudit,
  odaibaParkPromenadeLamps,
} from '@/features/world/engine/odaibaParkLamps';
import {
  odaibaParkRailingAudit,
  railBarPose,
  railDirection,
  railPitch,
  railPostPositions,
  railRotation,
} from '@/features/world/engine/odaibaParkRailing';
import {
  odaibaParkSignFacingAudit,
  odaibaParkSignSpecs,
  odaibaParkSignViewBlockers,
  signFacing,
} from '@/features/world/engine/odaibaParkSignView';
import {
  ODAIBA_GANTRY_CLEARANCE_Y,
  odaibaParkCanopyArc,
  odaibaParkPierStructures,
} from '@/features/world/engine/odaibaParkPierStructures';
import { odaibaParkMallTerraceParts, odaibaParkMallTerraceRuns } from '@/features/world/engine/odaibaParkMallTerraceParts';
import { odaibaParkFortDetailParts } from '@/features/world/engine/odaibaParkFortDetailParts';
import { odaibaParkWestGreenParts } from '@/features/world/engine/odaibaParkWestGreenParts';
import { odaibaParkSkywalkDetailParts, ODAIBA_SKYWALK_CURB_TOP_Y } from '@/features/world/engine/odaibaParkSkywalkDetailParts';
import { odaibaParkSkywalkParts } from '@/features/world/engine/odaibaParkSkywalkParts';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import {
  SKYWALK_DECK_Y,
  skywalkAccessRamp,
  skywalkAccessStairs,
  skywalkMallTerrace,
  skywalkRailingRuns,
  skywalkTerrace,
} from '@/features/world/engine/odaibaParkSkywalkPlan';
import { odaibaParkFortStairAxis } from '@/features/world/engine/odaibaParkTerrain';
import {
  getOdaibaParkTerrainHeight,
  odaibaParkBeachHeight,
  odaibaParkHexRadius,
  odaibaParkShoreZ,
} from '@/features/world/engine/odaibaParkTerrain';
import { resolveOdaibaParkPosition } from '@/features/world/engine/odaibaParkCollision';

/** 親水木棧道的復古黑金屬欄杆色（與 `odaibaParkWestGreenParts` 同一個色値）。 */
const RAIL_METAL = '#4A3B2A';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lines = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

const geometries = new Map<string, THREE.BufferGeometry>();

function geometryFor(key: string): THREE.BufferGeometry | null {
  const cached = geometries.get(key);
  if (cached) return cached;
  const [type, ...raw] = key.split('|');
  const args = raw.map(Number);
  let geometry: THREE.BufferGeometry;
  switch (type) {
    case 'box': geometry = new THREE.BoxGeometry(args[0], args[1], args[2]); break;
    case 'cylinder': geometry = new THREE.CylinderGeometry(args[0], args[1], args[2], args[3]); break;
    case 'sphere': geometry = new THREE.SphereGeometry(args[0], args[1], args[2]); break;
    case 'cone': geometry = new THREE.ConeGeometry(args[0], args[1], args[2]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

type Box = { color: string; geometry: string; box: THREE.Box3 };

function worldBoxes(parts: readonly PartGroup[]): Box[] {
  const boxes: Box[] = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (box) boxes.push({ color: group.material.color, geometry: group.geometry, box });
    }
  }
  return boxes;
}

describe('御台場沙盒：斜坡護欄、招牌淨空、路燈去重與黑線清除', () => {
  it('斜坡與階梯的護欄完全平行於坡面（pitch = atan2(Δy, 水平長度)），立柱等距落地', () => {
    assert.deepEqual(odaibaParkRailingAudit(), []);
    const ramp = skywalkAccessRamp();
    const stairs = skywalkAccessStairs();
    const sloped = skywalkRailingRuns().filter((run) => Math.abs(run.toY - run.fromY) > 1e-6);
    assert.ok(sloped.length >= 4, '斜坡與階梯的護欄線段太少');
    for (const run of sloped) {
      const horizontal = Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]);
      assert.ok(Math.abs(railPitch(run) - Math.atan2(run.toY - run.fromY, horizontal)) < 1e-12, '俯仰角不是 atan2(Δy, 水平長度)');
      assert.ok(Math.abs(railPitch(run)) > 0.05, '斜坡護欄的俯仰角接近 0（變成水平硬插）');
      const rotation = railRotation(run);
      const direction = railDirection(rotation);
      assert.ok(direction[1] > 0.05 || direction[1] < -0.05, '扶手長軸沒有跟著坡度抬升');
      // 立柱：等距、柱底落在坡面上（不得懸空或埋進坡裡）。
      const posts = railPostPositions(run, 1.6, 0.045);
      assert.ok(posts.length >= 2, '斜坡護欄沒有立柱');
      const gaps = posts.slice(1).map((post, index) => {
        const previous = posts[index].position as readonly [number, number, number];
        const current = post.position as readonly [number, number, number];
        return Math.hypot(current[0] - previous[0], current[2] - previous[2]);
      });
      const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
      assert.ok(gaps.every((gap) => Math.abs(gap - mean) < 0.02), '立柱間距不均');
    }
    // 緩坡與木階梯的「兩側」都必須各有一道扶手（坡底不懸空、坡頂不缺口）。
    const hasRailAt = (z: number) => sloped.some((run) => Math.abs(run.from[1] - z) < 0.06 && Math.abs(run.to[1] - z) < 0.06);
    for (const edge of [ramp.minZ + 0.08, ramp.maxZ - 0.08]) {
      assert.ok(hasRailAt(edge), `無障礙緩坡在 z=${edge.toFixed(2)} 少了扶手`);
    }
    for (const edge of [stairs.minZ + 0.08, stairs.maxZ - 0.08]) {
      assert.ok(hasRailAt(edge), `木階梯在 z=${edge.toFixed(2)} 少了扶手`);
    }
  });

  it('平台邊緣護欄閉合：只有 AQUA CITY 二樓露台留一個出入口', () => {
    const runs = skywalkRailingRuns();
    const corridor = runs.filter((run) => Math.abs(run.toY - run.fromY) < 1e-6
      && run.from[0] <= skywalkTerrace().maxX && run.to[0] >= skywalkTerrace().minX);
    assert.ok(corridor.length >= 2, 'Sky Walk 上層平台只有一側有護欄（另一側會掉下去）');
    const mall = odaibaParkMallTerraceRuns();
    assert.equal(mall.length, 3, '二樓木甲板露台不是三面護欄閉合');
    const terraceRect = skywalkMallTerrace();
    for (const run of mall) {
      assert.equal(run.fromY, run.toY, '木甲板露台的護欄不該有坡度');
      assert.equal(run.fromY, SKYWALK_DECK_Y, '木甲板露台護欄高度與橋面不一致');
      for (const point of [run.from, run.to]) {
        const onEdge = Math.abs(point[0] - terraceRect.minX) < 1e-9 || Math.abs(point[0] - terraceRect.maxX) < 1e-9
          || Math.abs(point[1] - terraceRect.maxZ) < 1e-9;
        assert.ok(onEdge, `露台護欄端點（${point[0]}, ${point[1]}）沒有落在露台外緣`);
      }
    }
    // 露台北端（接橋面那側）必須留空當出入口。
    assert.equal(mall.some((run) => Math.abs(run.from[1] - terraceRect.minZ) < 1e-9 && Math.abs(run.to[1] - terraceRect.minZ) < 1e-9), false,
      '露台北端被封住，玩家走不上二樓');
    for (const run of mall) assert.ok(run.height >= 0.9, '扶手高度太低');
    const bar = railBarPose({ from: [0, 0], to: [4, 0], fromY: 0, toY: 2, height: 1 }, 1, 0.05, 0.05);
    assert.ok(Math.abs((bar.scale as readonly number[])[0] - Math.hypot(4, 2)) < 1e-9, '扶手長度沒有依坡度伸長');
  });

  it('全場 3D 招牌都是日文＋英文、正對步道，正前方 2.5m 扇形內沒有樹木路燈', () => {
    assert.deepEqual(odaibaParkSignFacingAudit(), []);
    assert.deepEqual(odaibaParkSignViewBlockers(), []);
    const specs = odaibaParkSignSpecs();
    assert.ok(specs.length >= 5, '3D 導覽牌數量不足');
    for (const spec of specs) {
      const facing = signFacing(spec.yaw);
      assert.ok(Math.abs(Math.hypot(facing[0], facing[1]) - 1) < 1e-9, '牌面法線不是單位向量');
    }
    // 西側入口木牌原本背對步道（朝向斜坡綠地），現在必須轉正 180° 面對海濱大道。
    const park = specs.find((spec) => spec.id === 'park');
    assert.ok(park, '缺少公園主入口導覽牌');
    assert.ok(signFacing(park.yaw)[1] < -0.9, '公園主入口導覽牌沒有轉正朝向步道');
  });

  it('海岸木棧道只剩一款復古黑路燈，沿棧道 ≥6.0m 等距、不與木柱路燈重疊', () => {
    assert.deepEqual(odaibaParkLampAudit(), []);
    const boardwalk = odaibaParkBoardwalkLamps();
    assert.ok(boardwalk.length >= 3, '棧道路燈太少');
    const xs = boardwalk.map((lamp) => lamp.x).sort((a, b) => a - b);
    for (let index = 1; index < xs.length; index += 1) {
      assert.ok(xs[index] - xs[index - 1] >= 6, `棧道路燈間距只有 ${(xs[index] - xs[index - 1]).toFixed(2)}m`);
      assert.ok(Math.abs(xs[index] - xs[index - 1] - GREEN.waterfrontLampSpacing) < 1e-9, '棧道路燈沒有等距');
    }
    // 兩款路燈不得有任何一對距離 < 1.5m（舊版咖啡木柱與黑鐵柱疊在一起）。
    for (const a of odaibaParkPromenadeLamps()) {
      for (const b of boardwalk) {
        assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 1.5, `路燈（${a.x}, ${a.z}）與棧道燈重疊`);
      }
    }
  });

  it('懸空穿過海面與步道的兩條黑色細長條已徹底刪除', () => {
    const boxes = worldBoxes(odaibaParkWestGreenParts());
    // 西側海濱的所有構件都必須留在木棧道範圍內：舊版有兩根 21.6m 的深色細長桿
    // 沿 Z 軸橫躺，穿過木棧道、越過路燈一路懸空伸進海面中央。
    for (const entry of boxes) {
      const size = entry.box.getSize(new THREE.Vector3());
      assert.ok(size.z < 3, `有構件沿 Z 軸拉出 ${size.z.toFixed(1)}m，會穿過步道伸進海面`);
      // 只有下沙灘的踏板可以伸出木棧道 0.6m，其餘一律留在棧道上。
      assert.ok(entry.box.min.z >= ODAIBA_PARK_DECK.minZ - 0.9,
        `有構件伸到木棧道的海側（z ${entry.box.min.z.toFixed(2)}）`);
    }
    // 親水欄杆只出現在木棧道外緣（z = waterfrontRail.z），不得出現在海面中央。
    const railBars = boxes.filter((entry) => entry.color === RAIL_METAL);
    for (const entry of railBars) {
      assert.ok(entry.box.max.z < GREEN.waterfrontRail.z + 0.6, '欄杆跑到木棧道外側的海面上');
      assert.ok(entry.box.min.z > GREEN.waterfrontRail.z - 0.6, '欄杆偏離木棧道外緣');
    }
    assert.ok(railBars.length > 0, '親水欄杆整組不見了');
  });

  it('Sky Walk 橋面補上石磚接縫、深灰緣石與橋墩柱頭基座，全部貼合不浮空', () => {
    const details = worldBoxes(odaibaParkSkywalkDetailParts());
    const joints = details.filter((entry) => entry.color === SKY.colors.tileJoint);
    const curbs = details.filter((entry) => entry.color === SKY.colors.curb);
    const capitals = details.filter((entry) => entry.color === SKY.colors.capital);
    const bases = details.filter((entry) => entry.color === SKY.colors.base);
    assert.ok(joints.length >= 40, '橋面石磚接縫太少');
    const longCurbs = curbs.filter((entry) => entry.box.getSize(new THREE.Vector3()).x > 10);
    assert.equal(longCurbs.length, 2, '橋側緣石不是兩側各一道');
    assert.ok(capitals.length >= 4, '橋墩沒有柱頭');
    assert.ok(bases.length >= 2, '橋墩沒有基座');
    for (const entry of joints) {
      assert.ok(entry.box.max.y >= SKYWALK_DECK_Y + 0.014, '石磚接縫埋在橋面下（看不到接縫）');
      assert.ok(entry.box.min.y <= SKYWALK_DECK_Y + 0.002, '石磚接縫浮在橋面上方');
    }
    for (const entry of longCurbs) {
      assert.ok(Math.abs(entry.box.max.y - ODAIBA_SKYWALK_CURB_TOP_Y) < 1e-6, '緣石頂端高度錯誤');
      assert.ok(entry.box.min.y <= SKYWALK_DECK_Y + 1e-6, '緣石浮在橋面上');
    }
    for (const entry of bases) {
      assert.ok(entry.box.min.y <= ODAIBA_PARK_SURFACE.ground + 1e-6, '橋墩基座浮空');
    }
    // 整座 Sky Walk 都不得有懸空的量體（坡腳與橋墩基座允許微嵌進地面 0.2m）。
    for (const entry of worldBoxes(odaibaParkSkywalkParts())) {
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 0.2, `Sky Walk 有量體沉進地面（${entry.geometry}）`);
    }
  });
});

describe('御台場沙盒：碼頭龍門架、商場露台、砲台遺跡與沙灘西延', () => {
  it('白色弧形頂棚的兩端簷口剛好落在立柱頂端，弧頂不高於 4m', () => {
    const arc = odaibaParkCanopyArc();
    assert.ok(Math.abs(arc.eaveY - (ODAIBA_PARK_SURFACE.ground + ODAIBA_PARK_CANOPY.postHeight)) < 1e-9, '簷口沒有接在立柱頂端');
    assert.ok(Math.abs(arc.crownY - (arc.eaveY + ODAIBA_PARK_CANOPY.arcRise)) < 1e-9, '弧頂高度不等於簷口 + 起拱高度');
    assert.ok(arc.crownY < 4, `弧頂 ${arc.crownY.toFixed(2)}m 太高`);
    assert.ok(Math.abs(arc.radius * Math.sin(arc.halfAngle) - ODAIBA_PARK_CANOPY.width / 2) < 1e-9, '弧頂沒有蓋滿走道寬度');
    const boxes = worldBoxes(odaibaParkPierStructures());
    assert.ok(boxes.some((entry) => entry.color === C.canopy), '缺少白色弧形頂棚');
    assert.ok(boxes.some((entry) => entry.color === C.skyBlue), '缺少水藍色龍門架');
    for (const entry of boxes) {
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 1e-6, '碼頭結構有量體浮空或埋地');
      assert.ok(entry.box.max.y <= 5.2, `碼頭結構高度異常（${entry.box.max.y.toFixed(2)}m）`);
    }
    // 龍門架的橫樑淨空要讓玩家走過去。
    assert.ok(ODAIBA_GANTRY_CLEARANCE_Y >= 3.6, `龍門架淨空只有 ${ODAIBA_GANTRY_CLEARANCE_Y.toFixed(2)}m`);
    // 兩根立柱必須站在船著場斜坡兩側（不擋住上船動線）。
    for (const side of [-1, 1]) {
      const legX = ODAIBA_PARK_GANTRY.x + side * (ODAIBA_PARK_GANTRY.span / 2);
      assert.ok(legX <= ODAIBA_PARK_PIER.ramp.minX + 0.01 || legX >= ODAIBA_PARK_PIER.ramp.maxX - 0.01,
        '龍門架立柱擋住船著場斜坡');
    }
  });

  it('AQUA CITY 二樓木甲板露台與 Sky Walk 同高、直接接壤，橋墩撐到地面', () => {
    const terrace = skywalkMallTerrace();
    const corridorSouth = skywalkTerrace().maxZ;
    assert.ok(Math.abs(terrace.minZ - corridorSouth) < 1e-9, '二樓露台沒有接上 Sky Walk 平台');
    assert.ok(terrace.maxZ > terrace.minZ && terrace.maxX > terrace.minX, '二樓露台尺寸異常');
    assert.equal(ODAIBA_PARK_MALL_TERRACE.deckY, SKYWALK_DECK_Y, '二樓露台與橋面不同高');
    const boxes = worldBoxes(odaibaParkMallTerraceParts());
    assert.ok(boxes.length > 30, '二樓露台的量體太少');
    const piers = boxes.filter((entry) => entry.geometry.startsWith('cylinder') && entry.color === C.concrete);
    assert.ok(piers.length >= 4, '露台沒有橋墩');
    for (const entry of piers) {
      assert.ok(entry.box.min.y <= ODAIBA_PARK_SURFACE.ground + 1e-6, '露台橋墩浮空');
      assert.ok(entry.box.max.y >= SKYWALK_DECK_Y - 0.12, '露台橋墩沒有頂到甲板');
    }
    // 遮陽傘與咖啡桌都在甲板上（不得穿出甲板邊緣）。
    for (const entry of boxes) {
      if (entry.box.max.y < SKYWALK_DECK_Y + 0.1) continue;
      assert.ok(entry.box.min.x >= terrace.minX - 0.6 && entry.box.max.x <= terrace.maxX + 0.6, '露台家具超出甲板');
      assert.ok(entry.box.min.z >= terrace.minZ - 0.6 && entry.box.max.z <= terrace.maxZ + 0.6, '露台家具超出甲板');
    }
    // 露台走面已註冊進地形：從 Sky Walk 走上二樓不會掉下去。
    assert.equal(getOdaibaParkTerrainHeight((terrace.minX + terrace.maxX) / 2, (terrace.minZ + terrace.maxZ) / 2, SKYWALK_DECK_Y), SKYWALK_DECK_Y);
  });

  it('台場公園砲台遺跡的碰撞邊界完整擋住玩家，只有石階軸線可以走上高台', () => {
    const center = [52, -30] as const;
    const [gateX, gateZ] = odaibaParkFortStairAxis();
    const gateAngle = Math.atan2(gateZ, gateX);
    for (let index = 0; index < 24; index += 1) {
      const angle = (index / 24) * Math.PI * 2;
      // 石階軸線是唯一允許走出去的豁口（通往陸橋），其餘方向一律被胸牆擋住。
      if (Math.abs(Math.atan2(Math.sin(angle - gateAngle), Math.cos(angle - gateAngle))) < 0.32) continue;
      let previous: readonly [number, number] = center;
      let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
      for (let step = 0; step < 40; step += 1) {
        previous = resolveOdaibaParkPosition(
          previous[0] + Math.cos(angle) * 0.45,
          previous[1] + Math.sin(angle) * 0.45,
          previous,
          y,
        );
        y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
      }
      const radius = odaibaParkHexRadius(previous[0], previous[1]);
      assert.ok(radius < 12, `往 ${(angle * 180 / Math.PI).toFixed(0)}° 走會掉出砲台半島（半徑 ${radius.toFixed(1)}m）`);
      assert.ok(y > -0.5, '玩家掉進海裡');
    }
    const details = worldBoxes(odaibaParkFortDetailParts());
    assert.ok(details.some((entry) => entry.color === C.stoneDark), '砲眼胸牆沒有建置');
    for (const entry of details) {
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 0.5, '砲台細節沉到地面以下');
    }
  });

  it('金色沙灘從自由女神像正前方一路鋪到東北側防波堤，可直接踩沙', () => {
    assert.ok(ODAIBA_PARK_BEACH.minX <= ODAIBA_PARK_LIBERTY.x - 1, '沙灘沒有覆蓋自由女神像正前方');
    assert.ok(ODAIBA_PARK_BEACH.maxX >= 44, '沙灘沒有連到東北側防波堤');
    const front = odaibaParkShoreZ(ODAIBA_PARK_LIBERTY.x) + 0.6;
    assert.ok(front < ODAIBA_PARK_BEACH.inlandZ, '女神像正前方沒有沙面');
    const height = odaibaParkBeachHeight(ODAIBA_PARK_LIBERTY.x, front);
    assert.ok(height !== null && height >= ODAIBA_PARK_SURFACE.beach - 1e-9 && height <= ODAIBA_PARK_SURFACE.ground, '女神像正前方的沙面高度沒有註冊');
    // 一路走下去不會被擋住，只有水際線的隱形邊界擋住落水。
    const x = GREEN.beachAccess.x;
    const shore = odaibaParkShoreZ(x);
    let previous: readonly [number, number] = [x, ODAIBA_PARK_BEACH.inlandZ - 0.4];
    let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
    for (let step = 0; step < 40; step += 1) {
      previous = resolveOdaibaParkPosition(x, previous[1] - 0.1, previous, y);
      y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
    }
    assert.ok(previous[1] <= shore + 0.4, `玩家在女神像前被擋住（z=${previous[1].toFixed(2)}，水際線 ${shore.toFixed(2)}）`);
    assert.equal(ODAIBA_PARK_DECK.minX <= GREEN.beachAccess.x && GREEN.beachAccess.x <= ODAIBA_PARK_DECK.maxX, true, '下沙灘缺口不在木棧道上');
    assert.ok(y <= ODAIBA_PARK_SURFACE.ground && y >= ODAIBA_PARK_SURFACE.beach - 1e-9, '沙面高度沒有從步道平緩下降');
    const sand = worldBoxes(odaibaParkBeachParts()).filter((entry) => entry.color === C.sand);
    assert.ok(sand.length >= ODAIBA_PARK_BEACH.segments, '沙灘幾何段數不足');
    for (const entry of sand) {
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.beach - 0.12, '沙面沉到海面以下');
      assert.ok(entry.box.max.y <= ODAIBA_PARK_SURFACE.ground + 0.05, '沙面高過海濱大道');
    }
    // 沙灘整片落在陸地鋪面之外。
    for (const [minX, maxX] of ODAIBA_PARK_LAND) {
      assert.equal(minX < ODAIBA_PARK_BEACH.maxX && maxX > ODAIBA_PARK_BEACH.minX, false, '陸地鋪面壓在沙灘上');
    }
  });

  it('新增／修改的檔案都在 400 行以內，engine／data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaParkLayout.ts',
      'src/data/world/odaibaParkStructures.ts',
      'src/features/world/engine/odaibaParkRailing.ts',
      'src/features/world/engine/odaibaParkSignView.ts',
      'src/features/world/engine/odaibaParkLamps.ts',
      'src/features/world/engine/odaibaParkPierStructures.ts',
      'src/features/world/engine/odaibaParkMallTerraceParts.ts',
      'src/features/world/engine/odaibaParkFortDetailParts.ts',
      'src/features/world/engine/odaibaParkSkywalkDetailParts.ts',
      'src/features/world/engine/odaibaParkBeachParts.ts',
      'src/features/world/engine/odaibaParkWestGreenParts.ts',
      'src/tests/world/odaibaParkRefine.test.ts',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of [
      'src/features/world/engine/odaibaParkRailing.ts',
      'src/features/world/engine/odaibaParkSignView.ts',
      'src/features/world/engine/odaibaParkLamps.ts',
      'src/features/world/engine/odaibaParkPierStructures.ts',
      'src/features/world/engine/odaibaParkMallTerraceParts.ts',
      'src/features/world/engine/odaibaParkFortDetailParts.ts',
      'src/features/world/engine/odaibaParkSkywalkDetailParts.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame/, `${path} 必須是純 TS`);
    }
  });
});
