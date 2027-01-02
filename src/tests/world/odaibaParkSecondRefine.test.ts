/**
 * 御台場第二輪精修單（1/2）的幾何守門測試。
 *
 * ① 沙灘與石磚大道／親水木棧道的接縫：三階平直沙台壓進鋪面底下 ≥1.0m、
 *    層差 ≥0.015 不閃爍，外海浪花沿水際線切線連續鋪開，出口前的黃傘藍椅已移除；
 * ② Sky Walk：全線護欄都有連續碰撞、橋墩柱頭不凸出橋面、東段新增可上下的下橋石階、
 *    緩坡底端與草地拉開 ≥0.02；
 * ③ 船著場：東側登船口缺口＋登船跳板＋白色雨棚長廊，HOTALUNA 100% 浮在深水區；
 * ④ 砲台半島：解說牌正反雙面、離牆 ≥0.8m，胸牆與陸橋護欄改成平順低矮的連續石砌。
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_SEAM,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_EXIT,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_LOUNGER,
  ODAIBA_PARK_MARINE_HOUSE,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_CANOPY,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_BRIDGE_PARAPET, ODAIBA_PARK_FORT_PARAPET, ODAIBA_PARK_TRUNK } from '@/data/world/odaibaParkRoads';
import { ODAIBA_PARK_FORT_BOARD } from '@/data/world/odaibaParkFortLayout';
import { ODAIBA_PARK_SKYWALK as SKY } from '@/data/world/odaibaParkWestLayout';
import {
  ODAIBA_PARK_PAVING_TOP_Y,
  ODAIBA_PARK_TRUNK_SEA_EDGE_Z,
  odaibaParkBeachSeamAudit,
  odaibaParkBeachSkirt,
  odaibaParkBeachSkirtTop,
  odaibaParkFoamRibbon,
} from '@/features/world/engine/odaibaParkBeachSeam';
import { odaibaParkBeachFurnitureAudit, odaibaParkLoungers } from '@/features/world/engine/odaibaParkBeachFurniture';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import {
  SKYWALK_DECK_Y,
  skywalkAccessRamp,
  skywalkPiers,
  skywalkRailingRuns,
  skywalkTerracePiers,
} from '@/features/world/engine/odaibaParkSkywalkPlan';
import {
  odaibaParkSkywalkEastStair,
  odaibaParkSkywalkEastStairHeightAt,
  odaibaParkSkywalkEastStairRailRuns,
} from '@/features/world/engine/odaibaParkSkywalkEastStair';
import {
  ODAIBA_SKYWALK_DECK_BOTTOM_Y,
  odaibaParkSkywalkPierCaps,
} from '@/features/world/engine/odaibaParkSkywalkDetailParts';
import { odaibaParkSkywalkParts } from '@/features/world/engine/odaibaParkSkywalkParts';
import {
  odaibaParkBoardingAudit,
  odaibaParkBoardingGate,
  odaibaParkGangway,
  odaibaParkGangwayHeightAt,
  odaibaParkPierRailRuns,
} from '@/features/world/engine/odaibaParkGangway';
import { odaibaParkPierCanopyArc, odaibaParkPierCanopyParts, odaibaParkPierCanopyPosts } from '@/features/world/engine/odaibaParkPierCanopyParts';
import { odaibaParkHarbourParts } from '@/features/world/engine/odaibaParkHarbourParts';
import {
  ODAIBA_HOTALUNA_HEIGHT,
  ODAIBA_HOTALUNA_SCALE,
  odaibaParkWaterBusAudit,
  odaibaParkWaterBusFootprint,
  odaibaParkWaterBusParts,
} from '@/features/world/engine/odaibaParkWaterBusParts';
import { odaibaParkFortShellParts } from '@/features/world/engine/odaibaParkFortShellParts';
import { odaibaParkRoadParts } from '@/features/world/engine/odaibaParkRoadParts';
import { odaibaParkParapetAudit } from '@/features/world/engine/odaibaParkRoads';
import { odaibaParkRelicBoardPose, odaibaParkFortRelicParts } from '@/features/world/engine/odaibaParkFortRelicParts';
import { odaibaParkRelicSignAudit, odaibaParkRelicSignSpecs } from '@/features/world/engine/odaibaParkFortSigns';
import { getOdaibaParkTerrainHeight, isOdaibaParkWater, odaibaParkShoreZ } from '@/features/world/engine/odaibaParkTerrain';
import { odaibaParkObstacles, resolveOdaibaParkPosition } from '@/features/world/engine/odaibaParkCollision';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lines = (path: string) => read(path).split('\n').length;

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
    case 'cone': geometry = new THREE.ConeGeometry(args[0], args[1], args[2]); break;
    case 'sphere': geometry = new THREE.SphereGeometry(args[0], args[1], args[2]); break;
    case 'dodecahedron': geometry = new THREE.DodecahedronGeometry(args[0], args[1] ?? 0); break;
    case 'circle': geometry = new THREE.CircleGeometry(args[0], args[1]); break;
    case 'torus': geometry = new THREE.TorusGeometry(args[0], args[1], args[2], args[3]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

type Entry = { geometry: string; color: string; box: THREE.Box3 };

function worldBoxes(parts: readonly PartGroup[]): Entry[] {
  const entries: Entry[] = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (box) entries.push({ geometry: group.geometry, color: group.material.color, box });
    }
  }
  return entries;
}

/** 從 `from` 朝 `to` 一步一步走（套用真實碰撞與走面高度）。 */
function walk(from: readonly [number, number], to: readonly [number, number], steps = 40) {
  let previous: readonly [number, number] = from;
  let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
  for (let index = 1; index <= steps; index += 1) {
    const t = index / steps;
    const target: readonly [number, number] = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    previous = resolveOdaibaParkPosition(target[0], target[1], previous, y);
    y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
  }
  return { end: previous, y };
}

describe('精修單 1/2：沙灘與鋪面接縫、浪花與沙灘家具', () => {
  it('三階平直沙台壓進石磚大道 ≥1.0m，層差 ≥0.015，接縫稽核零問題', () => {
    assert.deepEqual(odaibaParkBeachSeamAudit(), [], '沙灘接縫稽核未通過');
    const skirt = odaibaParkBeachSkirt();
    const top = odaibaParkBeachSkirtTop();
    assert.equal(skirt.length, ODAIBA_PARK_BEACH_SEAM.steps, '沙台不是三階');
    assert.ok(top.maxZ - ODAIBA_PARK_TRUNK_SEA_EDGE_Z >= 1, '沙台沒有壓進石磚大道 ≥1.0m');
    assert.ok(top.maxZ <= ODAIBA_PARK_TRUNK.z, '沙台沒有真的伸進主幹道底下');
    for (const step of skirt) {
      assert.ok(ODAIBA_PARK_PAVING_TOP_Y.brick - step.topY >= 0.015, `${step.id} 與石磚共面`);
      assert.ok(ODAIBA_PARK_PAVING_TOP_Y.deck - step.topY >= 0.015, `${step.id} 與木棧道共面`);
      assert.equal(step.minX, ODAIBA_PARK_BEACH.minX, `${step.id} 沒有蓋滿沙灘西緣`);
      assert.equal(step.maxX, ODAIBA_PARK_BEACH.maxX, `${step.id} 沒有蓋滿沙灘東緣`);
    }
    const ordered = [...skirt].sort((a, b) => a.topY - b.topY);
    for (let index = 1; index < ordered.length; index += 1) {
      assert.ok(ordered[index].topY - ordered[index - 1].topY >= 0.015, '沙台層差不足 0.015');
    }
    assert.ok(top.topY > ODAIBA_PARK_SURFACE.water + 0.04, '沙台太低，接縫還是會透出海水');
  });

  it('沙台幾何真的掛在沙灘片段裡，而且全部收在鋪面底下', () => {
    const parts = odaibaParkBeachParts();
    const shelf = worldBoxes(parts).filter((entry) => entry.color === C.sandShelf);
    assert.equal(shelf.length, ODAIBA_PARK_BEACH_SEAM.steps, '沙台量體沒有進到幾何層');
    for (const entry of shelf) {
      assert.ok(entry.box.max.y < ODAIBA_PARK_PAVING_TOP_Y.deck - 0.014, '沙台凸出木棧道');
      assert.ok(entry.box.max.y < ODAIBA_PARK_PAVING_TOP_Y.brick - 0.014, '沙台凸出石磚路面');
      assert.ok(entry.box.max.x >= ODAIBA_PARK_BEACH.maxX && entry.box.min.x <= ODAIBA_PARK_BEACH.minX, '沙台沒有蓋滿沙灘');
    }
    // 沙台必須與木棧道／主幹道在水平方向上重疊（不是只接到邊緣）。
    const widest = shelf.reduce((wide, entry) => (entry.box.min.z < wide.box.min.z ? entry : wide), shelf[0]);
    assert.ok(widest.box.min.z <= ODAIBA_PARK_DECK.minZ + 0.4, '沙台沒有伸進親水木棧道下方');
    assert.ok(shelf.some((entry) => entry.box.max.z >= ODAIBA_PARK_TRUNK_SEA_EDGE_Z + 1), '沙台沒有伸進主幹道下方');
  });

  it('外海浪花是沿著水際線切線鋪開的連續弧線，不是鋸齒方塊', () => {
    const foam = odaibaParkFoamRibbon();
    assert.ok(foam.length >= ODAIBA_PARK_BEACH.segments, '浪花段數不足');
    let rotated = 0;
    for (const segment of foam) {
      const expected = Math.atan2(-(segment.chord.z1 - segment.chord.z0), segment.chord.x1 - segment.chord.x0);
      assert.ok(Math.abs(segment.yaw - expected) < 1e-9, '浪花段沒有沿著水際線切線旋轉');
      if (Math.abs(segment.yaw) > 0.02) rotated += 1;
      assert.ok(segment.length > Math.hypot(segment.chord.x1 - segment.chord.x0, segment.chord.z1 - segment.chord.z0), '浪花段沒有交疊');
      assert.ok(segment.y > ODAIBA_PARK_SURFACE.water && segment.y < ODAIBA_PARK_SURFACE.beach + 0.02, '浪花高度不在水面與沙面之間');
      assert.ok(segment.z < odaibaParkShoreZ(segment.x) + 0.05, '浪花跑到沙面上');
    }
    assert.ok(rotated > foam.length * 0.6, '大部分浪花段都沒有旋轉（會變成鋸齒方塊）');
    // 幾何層真的吃到旋轉角。
    const groups = odaibaParkBeachParts().filter((group) => group.material.color === '#F2FBFF');
    assert.ok(groups.length >= 2, '浪花帶不足');
    for (const group of groups) {
      assert.ok(group.poses.some((pose) => Math.abs((pose.rotation ?? [0, 0, 0])[1]) > 0.02), '浪花幾何沒有套用切線旋轉');
    }
  });

  it('出口光圈附近的黃傘藍椅已移除，躺椅只擺在空曠沙灘上', () => {
    assert.deepEqual(odaibaParkBeachFurnitureAudit(), [], '沙灘家具稽核未通過');
    const loungers = odaibaParkLoungers();
    assert.ok(loungers.length >= 4, '沙灘躺椅太少');
    for (const lounger of loungers) {
      const toExit = Math.hypot(lounger.x - ODAIBA_PARK_EXIT.x, lounger.z - ODAIBA_PARK_EXIT.z);
      assert.ok(toExit > 8, `躺椅（${lounger.x}, ${lounger.z}）還擺在出口光圈旁`);
      assert.ok(lounger.z < ODAIBA_PARK_TRUNK.z - ODAIBA_PARK_TRUNK.width / 2 - ODAIBA_PARK_LOUNGER.parasolRadius, '海灘傘壓到海濱主幹道');
      assert.ok(lounger.x > ODAIBA_PARK_PIER.maxX, '躺椅擋住船著場');
    }
  });
});

describe('精修單 1/2：Sky Walk 護欄碰撞、橋墩柱頭與東段下橋石階', () => {
  it('全線護欄（露台、長廊、石階、緩坡、東段下橋）沿線都有連續實體碰撞', () => {
    const circles = odaibaParkObstacles().filter((obstacle) => obstacle.kind === 'circle');
    const runs = [...skywalkRailingRuns(), ...odaibaParkSkywalkEastStairRailRuns()];
    assert.ok(runs.length >= 14, `護欄線段太少（${runs.length}）`);
    for (const run of runs) {
      const length = Math.hypot(run.to[0] - run.from[0], run.to[1] - run.from[1]);
      const steps = Math.max(2, Math.ceil(length / 0.25));
      for (let index = 0; index <= steps; index += 1) {
        const t = index / steps;
        const x = run.from[0] + (run.to[0] - run.from[0]) * t;
        const z = run.from[1] + (run.to[1] - run.from[1]) * t;
        assert.ok(
          circles.some((circle) => Math.hypot(circle.x - x, circle.z - z) < 0.3),
          `護欄（${x.toFixed(2)}, ${z.toFixed(2)}）沒有碰撞`,
        );
      }
    }
  });

  it('玩家走不進主橋段的任何一段護欄（東西向與南北向都被擋住）', () => {
    const north = SKY.centerZ - SKY.width / 2;
    const south = SKY.centerZ + SKY.width / 2;
    const cross = walk([0, SKY.centerZ], [0, north - 1.6], 60);
    assert.ok(cross.end[1] > north, '玩家穿過北側護欄');
    const back = walk([0, SKY.centerZ], [0, south + 1.6], 60);
    assert.ok(back.end[1] < south, '玩家穿過南側護欄');
    assert.ok(Math.abs(back.y - SKYWALK_DECK_Y) < 1e-9, '撞欄杆時掉出橋面');
  });

  it('橋墩柱頭全部鎖在橋面底板下緣以下，橋面零凸起', () => {
    assert.ok(ODAIBA_SKYWALK_DECK_BOTTOM_Y < SKYWALK_DECK_Y, '橋面底板下緣必須低於走面');
    const caps = odaibaParkSkywalkPierCaps();
    assert.ok(caps.length >= 16, '橋墩柱頭數量不足');
    for (const cap of caps) {
      assert.ok(cap.topY <= ODAIBA_SKYWALK_DECK_BOTTOM_Y + 1e-9, `柱頭頂面 ${cap.topY.toFixed(3)} 凸出橋面底板`);
      assert.ok(cap.width > 0.2 && cap.width < 1, '柱頭寬度異常');
    }
    // 幾何層：沒有任何方塊凸到橋面之上。
    // 幾何層：每一根橋墩正上方（含柱頭範圍）都不得有量體凸出橋面。
    const boxes = worldBoxes(odaibaParkSkywalkParts()).filter((entry) => entry.geometry.startsWith('box'));
    const piers = [...skywalkPiers(), ...skywalkTerracePiers()];
    for (const pier of piers) {
      const overPier = boxes.filter((entry) => {
        const center = entry.box.getCenter(new THREE.Vector3());
        return Math.hypot(center.x - pier.x, center.z - pier.z) < 0.6;
      });
      // 橋面之上只允許扶手、緣石與石磚接縫（走面必須 100% 平整）。
      const aboveDeckColors: string[] = [SKY.colors.rail, SKY.colors.curb, SKY.colors.tileJoint, SKY.colors.steel];
      for (const entry of overPier) {
        if (entry.box.max.y <= SKYWALK_DECK_Y + 0.02) continue;
        assert.ok(aboveDeckColors.includes(entry.color),
          `橋墩（${pier.x.toFixed(1)}, ${pier.z.toFixed(1)}）正上方的柱頭凸出橋面（${entry.color} / ${entry.box.max.y.toFixed(3)}）`);
      }
    }
  });

  it('東段（Marine House 旁）新增可上下行走的連續石階，並註冊進 getTerrainHeight', () => {
    const stair = odaibaParkSkywalkEastStair();
    assert.ok(stair.rise <= 0.22, `下橋石階單階 ${stair.rise.toFixed(3)}m 超過 0.22m`);
    assert.ok(Math.abs(stair.maxZ - (SKY.centerZ - SKY.width / 2)) < 1e-9, '下橋石階沒有接在橋面北緣');
    assert.ok(Math.abs((stair.minX + stair.maxX) / 2 - ODAIBA_PARK_MARINE_HOUSE.x) <= 8, '下橋石階不在 Marine House 附近');
    for (let index = 0; index < stair.steps; index += 1) {
      const z = stair.maxZ - (index + 0.5) * stair.tread;
      const height = getOdaibaParkTerrainHeight((stair.minX + stair.maxX) / 2, z, stair.fromY);
      assert.ok(Math.abs(height - odaibaParkSkywalkEastStairHeightAt((stair.minX + stair.maxX) / 2, z)!) < 1e-9, `第 ${index} 階沒有註冊走面`);
    }
    const down = walk([(stair.minX + stair.maxX) / 2, stair.maxZ + 0.6], [(stair.minX + stair.maxX) / 2, stair.minZ - 0.5], 80);
    assert.ok(down.y <= ODAIBA_PARK_SURFACE.ground + 0.04, `走不下下橋石階（y=${down.y.toFixed(2)}）`);
    const up = walk([(stair.minX + stair.maxX) / 2, stair.minZ - 0.6], [(stair.minX + stair.maxX) / 2, stair.maxZ + 0.5], 80);
    assert.ok(up.y >= SKYWALK_DECK_Y - 1e-6, `走不上下橋石階（y=${up.y.toFixed(2)}）`);
    // 兩側護欄是隨坡度傾斜的（不是水平硬插）。
    for (const rail of odaibaParkSkywalkEastStairRailRuns()) {
      assert.ok(Math.abs(rail.fromY - rail.toY) > 1, '下橋石階護欄沒有跟著坡度傾斜');
    }
  });

  it('上橋緩坡底端與草地拉開 ≥0.02m，綠色條紋閃爍消失', () => {
    const ramp = skywalkAccessRamp();
    assert.ok(ramp.toY - ODAIBA_PARK_SURFACE.ground >= 0.02, '緩坡底端與草地共面');
    const rampBoxes = worldBoxes(odaibaParkSkywalkParts()).filter((entry) => entry.geometry.startsWith('box'));
    const rampLow = rampBoxes.filter((entry) => entry.box.max.x > ramp.maxX - 0.6 && entry.box.min.x < ramp.minX + 0.6);
    assert.ok(rampLow.some((entry) => entry.box.min.y > ODAIBA_PARK_SURFACE.ground - 0.01), '緩坡底端的橋板還是貼在草地上');
  });
});

describe('精修單 1/2：碼頭登船口、雨棚長廊與 HOTALUNA', () => {
  it('東側登船口缺口＋登船跳板，缺口以外護欄仍然連續', () => {
    assert.deepEqual(odaibaParkBoardingAudit(), [], '登船動線稽核未通過');
    const gate = odaibaParkBoardingGate();
    assert.ok(gate.width >= 1.8, '登船口缺口太窄');
    assert.ok(Math.abs(gate.x - ODAIBA_PARK_PIER.maxX) < 1e-9, '登船口不在碼頭東側');
    const gangway = odaibaParkGangway();
    assert.ok(gangway.slope > 0.05 && gangway.slope <= 0.3, '登船跳板坡度異常');
    const mid = (gangway.minX + gangway.maxX) / 2;
    const height = getOdaibaParkTerrainHeight(mid, gangway.z, gangway.fromY);
    assert.ok(Math.abs(height - odaibaParkGangwayHeightAt(mid, gangway.z)!) < 1e-9, '登船跳板沒有註冊走面');
    assert.equal(isOdaibaParkWater(mid, gangway.z), false, '登船跳板被判定成海面');
    // 護欄碰撞在缺口處確實讓開，缺口以外連續。
    const circles = odaibaParkObstacles().filter((obstacle) => obstacle.kind === 'circle');
    const gateMid = (gate.minZ + gate.maxZ) / 2;
    for (const z of [gate.minZ + 0.35, gateMid, gate.maxZ - 0.35]) {
      assert.equal(circles.some((circle) => Math.hypot(circle.x - ODAIBA_PARK_PIER.maxX, circle.z - z) < 0.2), false, '登船口被護欄擋住');
    }
    for (const rail of odaibaParkPierRailRuns()) {
      assert.ok(Math.abs(rail.from[1] - gate.minZ) > 1e-9 || Math.abs(rail.to[1] - gate.maxZ) > 1e-9, '護欄段與缺口重疊');
    }
  });

  it('白色雨棚長廊：立柱全在碼頭走道兩側、弧頂簷口緊貼柱頂、不擋登船口', () => {
    const arc = odaibaParkPierCanopyArc();
    const posts = odaibaParkPierCanopyPosts();
    assert.ok(posts.length >= 8, '雨棚立柱太少');
    for (const post of posts) {
      assert.ok(post.x > ODAIBA_PARK_PIER.minX && post.x < ODAIBA_PARK_PIER.maxX, '雨棚立柱跑到碼頭外');
      assert.ok(post.z >= ODAIBA_PARK_PIER_CANOPY.minZ && post.z <= ODAIBA_PARK_PIER_CANOPY.maxZ, '雨棚立柱超出長廊');
      assert.ok(post.x < ODAIBA_PARK_PIER.maxX - 1.5, '雨棚立柱擋住登船口');
    }
    const eaveY = arc.centerY + arc.radius * Math.cos(arc.halfAngle);
    assert.ok(Math.abs(eaveY - arc.postTopY) < 1e-9, '弧頂簷口沒有落在立柱頂端');
    assert.ok(arc.crownY - arc.postTopY > 0.3, '雨棚弧頂太扁');
    const parts = odaibaParkPierCanopyParts();
    const posts3d = worldBoxes(parts).filter((entry) => entry.color === C.stoneLight && entry.geometry.startsWith('cylinder'));
    assert.ok(posts3d.length >= 8, '雨棚立柱沒有進到幾何層');
    for (const post of posts3d) assert.ok(post.box.min.y >= ODAIBA_PARK_SURFACE.pier - 1e-9, '雨棚立柱浮空或穿進碼頭');
  });

  it('HOTALUNA 100% 浮在深水區、造型流線一體成型、沒有船尾外掛平台', () => {
    assert.deepEqual(odaibaParkWaterBusAudit(), [], 'HOTALUNA 泊位稽核未通過');
    const footprint = odaibaParkWaterBusFootprint();
    for (const x of [footprint.minX, ODAIBA_PARK_SEA_BUS.x, footprint.maxX]) {
      assert.ok(footprint.maxZ < odaibaParkShoreZ(x) - 2.5, `船體在 x=${x.toFixed(1)} 壓到沙灘`);
    }
    // 放大 1.4 倍之後船首自然伸得比較遠，只要還靠在碼頭旁即可。
    assert.ok(footprint.minZ > ODAIBA_PARK_PIER.minZ - 4, '船首超出碼頭太多');
    const height = ODAIBA_HOTALUNA_HEIGHT;
    assert.ok(height.domeCenter < height.deckY, '玻璃穹頂天窗沒有嵌進甲板');
    assert.ok(ODAIBA_HOTALUNA_SCALE >= 1.38 && ODAIBA_HOTALUNA_SCALE <= 1.42, 'HOTALUNA 沒有等比例放大 1.4 倍');
    const parts = odaibaParkWaterBusParts();
    // 船尾白色大露台與兩張長椅已整組拆除：船頂上不得再有實心大平台。
    const sternPlate = worldBoxes(parts).filter((entry) => entry.color === C.hotaluna.hull
      && entry.geometry.startsWith('box')
      && entry.box.max.x - entry.box.min.x > 2
      && entry.box.max.z - entry.box.min.z > 1.5);
    assert.equal(sternPlate.length, 0, '船尾還有懸空的大型平台');
    // 沒有外露懸浮的魚骨肋骨與前後灰長方板。
    const source = read('src/features/world/engine/odaibaParkWaterBusParts.ts');
    assert.doesNotMatch(source, /ribs|防浪唇|hullShadow, \{[\s\S]{0,10}position: \[BUS\.x, height\.deckTrim/, '舊版魚骨肋骨／灰長方板沒有刪除');
    const floatingRibs = worldBoxes(parts).filter((entry) => entry.geometry.startsWith('box')
      && entry.box.min.y > height.deckY + 0.1
      && (entry.box.max.x - entry.box.min.x) > 1.2
      && (entry.box.max.y - entry.box.min.y) < 0.12
      && entry.box.min.z > ODAIBA_PARK_SEA_BUS.z - 3
      && entry.box.max.z < ODAIBA_PARK_SEA_BUS.z + 3.2);
    assert.equal(floatingRibs.length, 0, '船頂還有懸浮的細長板條');
    // 船有沒有壓到沙灘：船體與沙面水平範圍不得相交。
    assert.ok(ODAIBA_PARK_SEA_BUS.z < ODAIBA_PARK_BEACH.inlandZ - ODAIBA_PARK_SEA_BUS.length / 2, '泊位太靠岸');
  });

  it('碼頭片段同時包含雨棚長廊與登船跳板', () => {
    const harbour = odaibaParkHarbourParts();
    const boxes = worldBoxes(harbour);
    assert.ok(boxes.some((entry) => entry.color === C.canopy), '碼頭沒有白色雨棚');
    const gangway = odaibaParkGangway();
    assert.ok(boxes.some((entry) => entry.color === C.plankA
      && entry.box.min.x > gangway.minX - 0.2
      && entry.box.max.x < gangway.maxX + 0.2), '碼頭沒有登船跳板');
  });
});

describe('精修單 1/2：砲台半島雙面解說牌與連續石砌護欄', () => {
  it('解說牌離史跡牆體 ≥0.8m，正反兩面都有文字且各外推 ≥0.015', () => {
    assert.deepEqual(odaibaParkRelicSignAudit(), [], '解說牌淨距稽核未通過');
    const specs = odaibaParkRelicSignSpecs();
    assert.equal(specs.length, 4, '四處史跡沒有各配一面解說牌');
    for (const spec of specs) {
      assert.ok(spec.clearance >= ODAIBA_PARK_FORT_BOARD.clearance, `${spec.id} 離牆太近`);
      const radius = Math.hypot(spec.x - ODAIBA_PARK_FORT.center[0], spec.z - ODAIBA_PARK_FORT.center[1]);
      const radial = [(spec.x - ODAIBA_PARK_FORT.center[0]) / radius, (spec.z - ODAIBA_PARK_FORT.center[1]) / radius];
      // 法線垂直於環形步道切線（＝徑向），正反兩面才讀得到。
      assert.ok(Math.abs(spec.facing[0] * radial[0] + spec.facing[1] * radial[1] - 1) < 1e-9, `${spec.id} 沒有垂直對準步道`);
      const pose = odaibaParkRelicBoardPose(spec.id);
      assert.ok(pose.faceGap >= 0.015, `${spec.id} 文字面外推不足 0.015`);
      // 正反兩面在牌框的兩側、朝向相反。
      const front = new THREE.Vector3(...pose.front.position);
      const back = new THREE.Vector3(...pose.back.position);
      const normal = new THREE.Vector3(Math.sin(spec.yaw), 0, Math.cos(spec.yaw));
      assert.ok(front.clone().sub(back).dot(normal) > 0.03, `${spec.id} 正反面沒有分開`);
      assert.ok(Math.abs(Math.cos(pose.back.rotation[1] - pose.front.rotation[1]) + 1) < 1e-9, `${spec.id} 背面沒有轉 180°`);
    }
    // 牌框正反兩面各有一片和紙牌面（四面解說牌 → 8 片）。
    const papers = worldBoxes(odaibaParkFortRelicParts()).filter((entry) => entry.color === C.paper);
    assert.equal(papers.length, 8, `解說牌正反面和紙牌面不是 8 片（${papers.length}）`);
  });

  it('砲台胸牆與陸橋護欄改成平順低矮的連續石砌（沒有兩排灰方塊與細木棍）', () => {
    assert.deepEqual(odaibaParkParapetAudit(), [], '胸牆稽核未通過');
    assert.ok(ODAIBA_PARK_FORT_PARAPET.height <= 0.5, '砲台胸牆太高（不像連續矮護欄）');
    // 胸牆環帶內不得再有第二排深灰基座（半徑 8.9～10.2 的環形區域）。
    const darkBlocks = worldBoxes(odaibaParkRoadParts()).filter((entry) => {
      if (entry.color !== ODAIBA_PARK_FORT_PARAPET.colors.stoneDark) return false;
      const center = entry.box.getCenter(new THREE.Vector3());
      const radius = Math.hypot(center.x - ODAIBA_PARK_FORT.center[0], center.z - ODAIBA_PARK_FORT.center[1]);
      return radius > 8.9 && radius < 10.3 && center.y > ODAIBA_PARK_SURFACE.terrace - 0.4;
    });
    assert.equal(darkBlocks.length, 0, '胸牆還留著第二排深灰基座');
    // 陸橋護欄：連續石砌＋順坡傾斜。
    const bridgeRuns = odaibaParkFortShellParts()
      .filter((group) => group.material.color === ODAIBA_PARK_BRIDGE_PARAPET.colors.stone)[0];
    assert.ok(bridgeRuns, '陸橋沒有石砌護欄');
    assert.ok(bridgeRuns.poses.length >= 24, '陸橋護欄不是連續鋪滿（段數不足）');
    for (const pose of bridgeRuns.poses) {
      assert.ok(Math.abs((pose.rotation ?? [0, 0, 0])[2]) > 0.01, '陸橋護欄沒有跟著坡度傾斜');
      const scale = (typeof pose.scale === 'number' ? [pose.scale, pose.scale, pose.scale] : pose.scale ?? [1, 1, 1]);
      assert.ok(scale[1] <= 0.5, '陸橋護欄太高');
    }
    // 陸橋區域不得再有細木棍（舊版的 0.07×0.52×0.07 立柱與細橫桿）。
    const sticks = worldBoxes(odaibaParkFortShellParts()).filter((entry) => {
      if (!entry.geometry.startsWith('box')) return false;
      const size = entry.box.getSize(new THREE.Vector3());
      const inBridge = entry.box.max.z > -22 && entry.box.min.z < -8 && entry.box.min.x > 49 && entry.box.max.x < 55;
      return inBridge && size.x <= 0.1 && size.z <= 0.1 && size.y < 0.6;
    });
    assert.equal(sticks.length, 0, '陸橋頭還有生硬的細木棍');
  });
});

describe('精修單 1/2：檔案規模與分層', () => {
  it('所有新增與修改的檔案都 ≤400 行，engine／data 維持純 TS', () => {
    const files = [
      'src/data/world/odaibaParkLayout.ts',
      'src/data/world/odaibaParkCoastLayout.ts',
      'src/data/world/odaibaParkStructures.ts',
      'src/data/world/odaibaParkFortLayout.ts',
      'src/data/world/odaibaParkRoads.ts',
      'src/data/world/odaibaParkWestLayout.ts',
      'src/features/world/engine/odaibaParkBeachSeam.ts',
      'src/features/world/engine/odaibaParkBeachParts.ts',
      'src/features/world/engine/odaibaParkBeachFurniture.ts',
      'src/features/world/engine/odaibaParkSkywalkPlan.ts',
      'src/features/world/engine/odaibaParkSkywalkParts.ts',
      'src/features/world/engine/odaibaParkSkywalkDetailParts.ts',
      'src/features/world/engine/odaibaParkSkywalkEastStair.ts',
      'src/features/world/engine/odaibaParkGangway.ts',
      'src/features/world/engine/odaibaParkPierCanopyParts.ts',
      'src/features/world/engine/odaibaParkWaterBusParts.ts',
      'src/features/world/engine/odaibaParkHarbourParts.ts',
      'src/features/world/engine/odaibaParkFortSigns.ts',
      'src/features/world/engine/odaibaParkFortRelicParts.ts',
      'src/features/world/engine/odaibaParkFortShellParts.ts',
      'src/features/world/engine/odaibaParkRoads.ts',
      'src/features/world/engine/odaibaParkRoadParts.ts',
      'src/features/world/engine/odaibaParkKit.ts',
      'src/features/world/engine/odaibaParkCollision.ts',
      'src/features/world/engine/odaibaParkTerrain.ts',
      'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
    ];
    for (const file of files) assert.ok(lines(file) <= 400, `${file} 超過 400 行（${lines(file)}）`);
    for (const file of files.filter((path) => path.includes('/engine/'))) {
      assert.doesNotMatch(read(file), /from 'three'|from 'react'|@react-three/, `${file} 引入了 three／react`);
    }
    for (const file of files.filter((path) => path.includes('/data/'))) {
      assert.doesNotMatch(read(file), /from 'three'|from 'react'|@react-three/, `${file} 引入了 three／react`);
    }
  });
});
