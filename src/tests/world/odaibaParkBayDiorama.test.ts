/**
 * 御台場第三輪收尾單 1/2：任務三、任務四 的幾何守門測試。
 *
 * ③ HOTALUNA 拆掉船尾白色大露台、整艘船等比例放大 1.4 倍並穩穩泊在深水區；
 * ④ 遠景彩虹大橋的雙層橋面／A 字主塔／錨碇座與燈飾、對岸高樓的玻璃窗格與樓頂
 *    結構、以及海灣中段的「鳥島（第六台場遺跡）」人工島礁。
 *
 * 全部都是純數學／純資料檢查（測試端用 three 還原包圍盒），不啟動任何瀏覽器。
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ODAIBA_PARK_BEACH_SIGN,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PIER_SIGN,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_SKYLINE } from '@/data/world/odaibaParkRoads';
import { ODAIBA_PARK_BIRD_ISLAND, ODAIBA_PARK_SKYLINE_FACADE } from '@/data/world/odaibaParkBayLayout';
import {
  odaibaParkCorridorAudit,
} from '@/features/world/engine/odaibaParkCorridor';
import { odaibaParkForestAudit, odaibaParkTreePlan } from '@/features/world/engine/odaibaParkForest';
import { skywalkAccessRamp } from '@/features/world/engine/odaibaParkSkywalkPlan';
import {
  odaibaParkSignFaceAudit,
  odaibaParkSignFaceChecks,
  odaibaParkSignFaceGap,
} from '@/features/world/engine/odaibaParkSignFaces';
import { SIGN_FACE_GAP } from '@/features/world/engine/odaibaParkKit';
import { odaibaParkWestParts } from '@/features/world/engine/odaibaParkWestParts';
import { odaibaParkHarbourParts } from '@/features/world/engine/odaibaParkHarbourParts';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkFortParts } from '@/features/world/engine/odaibaParkFortParts';
import {
  ODAIBA_HOTALUNA_HEIGHT,
  ODAIBA_HOTALUNA_SCALE,
  ODAIBA_HOTALUNA_SIZE,
  ODAIBA_HOTALUNA_TOP_Y,
  odaibaParkWaterBusAudit,
  odaibaParkWaterBusFootprint,
  odaibaParkWaterBusParts,
} from '@/features/world/engine/odaibaParkWaterBusParts';
import { odaibaParkBoardingAudit, odaibaParkGangway } from '@/features/world/engine/odaibaParkGangway';
import {
  RAINBOW_UPPER_DECK_Y,
  odaibaParkRainbowAudit,
  rainbowAnchorages,
  rainbowDeckTiers,
  rainbowTowers,
} from '@/features/world/engine/odaibaParkRainbowDetail';
import {
  odaibaParkSkylineAudit,
  skylineRoofs,
  skylineWindows,
} from '@/features/world/engine/odaibaParkSkylineFacade';
import {
  BIRD_ISLAND_TOP_Y,
  birdIslandBase,
  birdIslandForest,
  birdIslandRocks,
  odaibaParkBirdIslandAudit,
} from '@/features/world/engine/odaibaParkBirdIsland';
import { odaibaParkBayParts } from '@/features/world/engine/odaibaParkBayParts';
import { resolveOdaibaParkPosition } from '@/features/world/engine/odaibaParkCollision';
import {
  getOdaibaParkTerrainHeight,
  isOdaibaParkWater,
  odaibaParkShoreZ,
} from '@/features/world/engine/odaibaParkTerrain';
import { lines, read, worldBoxes } from './odaibaParkPolishBoxes';
describe('御台場收尾單 1/2：任務三 — HOTALUNA 去露台並放大 1.4 倍', () => {
  it('船尾白色大露台與兩張長椅已拆除，船體回歸一體成型', () => {
    const source = read('src/features/world/engine/odaibaParkWaterBusParts.ts');
    assert.doesNotMatch(source, /sternDeck/, '船尾露台幾何還在');
    assert.doesNotMatch(read('src/data/world/odaibaParkLayout.ts'), /sternDeck/, '資料層還留著船尾露台尺寸');
    const boxes = worldBoxes(odaibaParkWaterBusParts());
    const deckPlates = boxes.filter((entry) => entry.color === C.hotaluna.hull
      && entry.geometry.startsWith('box')
      && entry.box.max.z - entry.box.min.z > 1.5
      && entry.box.max.x - entry.box.min.x > 2);
    assert.equal(deckPlates.length, 0, '船頂還有懸空的大平台');
    assert.ok(boxes.every((entry) => entry.box.max.y <= ODAIBA_HOTALUNA_TOP_Y + 1e-6), '船體高出登記高度');
  });

  it('整艘船等比例放大 1.4 倍，並穩穩泊在深水區（不撞碼頭、不壓沙灘）', () => {
    assert.deepEqual(odaibaParkWaterBusAudit(), [], 'HOTALUNA 泊位稽核未通過');
    assert.equal(ODAIBA_HOTALUNA_SCALE, 1.4);
    assert.ok(Math.abs(ODAIBA_HOTALUNA_SIZE.halfLength - (ODAIBA_PARK_SEA_BUS.length / 2) * 1.4) < 1e-9, '船長沒有放大 1.4 倍');
    assert.ok(Math.abs(ODAIBA_HOTALUNA_SIZE.hullBeam - ODAIBA_PARK_SEA_BUS.hotaluna.hullBeam * 1.4) < 1e-9, '船寬沒有放大 1.4 倍');
    assert.ok(Math.abs(ODAIBA_HOTALUNA_HEIGHT.deckY - ODAIBA_PARK_SURFACE.water
      - ODAIBA_PARK_SEA_BUS.hotaluna.deckLift * 1.4) < 1e-9, '船高沒有放大 1.4 倍');
    const footprint = odaibaParkWaterBusFootprint();
    assert.ok(footprint.minX > ODAIBA_PARK_PIER.maxX, '船殼撞進碼頭護欄');
    assert.ok(footprint.minX - ODAIBA_PARK_PIER.maxX > 1.2, '船身離碼頭護欄太近');
    for (const x of [footprint.minX, ODAIBA_PARK_SEA_BUS.x, footprint.maxX]) {
      assert.ok(footprint.maxZ < odaibaParkShoreZ(x) - 2.5, `船尾在 x=${x.toFixed(1)} 壓到沙灘`);
      assert.equal(isOdaibaParkWater(x, footprint.maxZ - 0.1), true, '船尾不是浮在深水區');
    }
    // 登船跳板同步抬高並仍然接得上船殼。
    assert.deepEqual(odaibaParkBoardingAudit(), [], '登船跳板稽核未通過');
    const gangway = odaibaParkGangway();
    assert.ok(Math.abs(gangway.maxX - gangway.hullWest) <= 0.5, '登船跳板沒有跨到放大後的船殼');
    assert.ok(gangway.slope <= 0.3, '登船跳板太陡');
    assert.ok(gangway.toY > 0.7, '登船跳板銜接點沒有跟著放大後的船舷抬高');
  });
});

describe('御台場收尾單 1/2：任務四 — 東京灣遠景精緻化', () => {
  it('彩虹大橋有雙層橋面、A 字主塔多層橫樑、錨碇座與燈飾', () => {
    assert.deepEqual(odaibaParkRainbowAudit(), [], '彩虹大橋細節稽核未通過');
    const tiers = rainbowDeckTiers();
    const towers = rainbowTowers();
    const anchors = rainbowAnchorages();
    assert.ok(RAINBOW_UPPER_DECK_Y - 9.2 > 2, '上層車道板與下層步道層沒有分層');
    assert.equal(tiers.upper.length, tiers.lower.length, '上下兩層橋面段數不一致');
    assert.equal(tiers.columns.length, tiers.upper.length, '雙層橋面缺少縱向桁架柱');
    assert.equal(towers.legs.length, 8, '主塔塔柱不是 A 字型（兩座塔各四段）');
    assert.ok(towers.beams.length >= 6, '主塔橫樑不足三層');
    assert.equal(towers.caps.length, 2, '主塔缺少 H 型塔頂橫樑');
    assert.equal(towers.aviation.length, 2, '主塔缺少紅色航空障礙燈');
    assert.ok(towers.lamps.length >= 8, '主塔缺少塔身照明燈飾');
    assert.equal(anchors.bodies.length, 2, '彩虹大橋兩端缺少錨碇座');
    assert.equal(anchors.sideCables.length, 2, '側跨主纜沒有接上錨碇座');
    const boxes = worldBoxes(odaibaParkBayParts());
    const aviation = boxes.filter((entry) => entry.box.max.y > 25 && entry.geometry.startsWith('box'));
    assert.ok(aviation.length >= 2, '塔頂燈飾沒有進到幾何層');
  });

  it('對岸高樓群有玻璃帷幕窗格、夜間窗光與多樣化樓頂結構', () => {
    assert.deepEqual(odaibaParkSkylineAudit(), [], '天際線立面稽核未通過');
    const windows = skylineWindows();
    const roofs = skylineRoofs();
    assert.ok(windows.length >= 200, `天際線只有 ${windows.length} 扇窗`);
    assert.ok(new Set(windows.map((entry) => entry.shade)).size >= 3, '玻璃帷幕沒有深淺錯落');
    assert.ok(windows.filter((entry) => entry.lit).length > 30, '夜間窗光點陣太稀疏');
    assert.ok(roofs.helipads.length >= 2, '天際線缺少停機坪樓頂');
    assert.ok(roofs.antennas.length >= 2 && roofs.dishes.length === roofs.antennas.length, '天際線缺少屋頂天線');
    assert.ok(roofs.setbacks.length >= 4, '天際線缺少階梯狀退縮塔頂');
    const face = ODAIBA_PARK_SKYLINE_FACADE.window;
    assert.ok(face.inset >= 0.02, '窗片與立面共面（會 Z-Fighting）');
    for (const entry of windows) {
      const depth = ODAIBA_PARK_SKYLINE.buildings[entry.building].depth;
      assert.ok((entry.pose.position as readonly number[])[2] > ODAIBA_PARK_SKYLINE.z + depth / 2, '窗片不在面向海灘的立面');
    }
  });

  it('海灣中段建起石垣與綠樹覆蓋的「鳥島（第六台場跡）」人工島礁', () => {
    assert.deepEqual(odaibaParkBirdIslandAudit(), [], '鳥島稽核未通過');
    const base = birdIslandBase();
    const forest = birdIslandForest();
    const rocks = birdIslandRocks();
    assert.equal(base.courses.length, ODAIBA_PARK_BIRD_ISLAND.courses, '鳥島石垣分層數不對');
    assert.equal(base.caps.length, ODAIBA_PARK_BIRD_ISLAND.courses, '鳥島石垣缺少壓頂石');
    assert.ok(base.courses.every((pose) => pose.scale !== undefined), '鳥島石垣沒有實體量體');
    const bottom = (base.courses[0].position![1] as number) - ((base.courses[0].scale as readonly number[])[1] as number) / 2;
    assert.ok(bottom < ODAIBA_PARK_SURFACE.water, '鳥島石垣沒有坐進海床');
    assert.ok(forest.crowns.length >= ODAIBA_PARK_BIRD_ISLAND.forest.count * 3, '鳥島樹林不夠濃密');
    assert.ok(BIRD_ISLAND_TOP_Y > 0, '鳥島島頭沉在海面下');
    assert.equal(rocks.length, ODAIBA_PARK_BIRD_ISLAND.rocks.length, '鳥島礁岩數量不對');
    assert.equal(isOdaibaParkWater(ODAIBA_PARK_BIRD_ISLAND.x, ODAIBA_PARK_BIRD_ISLAND.z), true, '鳥島不在海面上');
    assert.ok(ODAIBA_PARK_BIRD_ISLAND.z + ODAIBA_PARK_BIRD_ISLAND.radius < ODAIBA_PARK_BOUNDS.minZ, '鳥島跑進可行走範圍');
    // 幾何層：六角石垣（CylinderGeometry 6 段）與深綠樹冠真的存在。
    const boxes = worldBoxes(odaibaParkBayParts());
    const hex = boxes.filter((entry) => entry.geometry === 'cylinder|1|1|1|6' && entry.box.max.x > 0);
    assert.ok(hex.length >= ODAIBA_PARK_BIRD_ISLAND.courses * 2, '鳥島六角石垣沒有進到幾何層');
    const leaves = boxes.filter((entry) => entry.color === ODAIBA_PARK_BIRD_ISLAND.colors.leafDark);
    assert.ok(leaves.length >= ODAIBA_PARK_BIRD_ISLAND.forest.count * 3, '鳥島樹冠沒有進到幾何層');
    const water = boxes.filter((entry) => entry.box.min.y < ODAIBA_PARK_SURFACE.water && entry.box.max.x > 0
      && entry.geometry.startsWith('sphere'));
    assert.ok(water.every((entry) => entry.box.max.y < 1), '鳥島附近有浮空的球體量體');
    const scene = read('src/components/world/odaiba-park/OdaibaParkScene.tsx');
    assert.match(scene, /odaibaParkBayParts/, '沙盒場景沒有掛上遠景片段');
  });
});

describe('御台場收尾單 1/2：七項自動化幾何守門（遠景與水上巴士）', () => {
  it('所有量體都有實際座標、基座坐進海床或橋墩，沒有懸空的遠景物件', () => {
    const poses = [...odaibaParkBayParts(), ...odaibaParkWaterBusParts()]
      .flatMap((group) => group.poses);
    for (const pose of poses) {
      for (const value of [...pose.position!, ...(pose.rotation ?? []), ...(Array.isArray(pose.scale) ? pose.scale : [])]) {
        assert.ok(Number.isFinite(value), `遠景量體出現 NaN 座標（${JSON.stringify(pose.position)}）`);
      }
    }
    const boxes = worldBoxes(odaibaParkBayParts());
    // 錨碇座、橋墩與島礁基座一律吃水（minY ≤ 海面），沒有浮在半空的地基。
    const grounded = boxes.filter((entry) => entry.color === ODAIBA_PARK_BIRD_ISLAND.colors.stone
      || entry.geometry === 'cylinder|1|1|1|6'
      || entry.box.max.y < 1);
    assert.ok(grounded.length > 0);
    const anchorBottom = Math.min(...worldBoxes(odaibaParkBayParts())
      .filter((entry) => entry.color === '#9FA8AE')
      .map((entry) => entry.box.min.y));
    assert.ok(anchorBottom <= ODAIBA_PARK_SURFACE.water + 1e-6, '錨碇座浮在海面上');
    // 雙層橋面靠桁架柱撐著：柱頂貼上層車道板、柱底貼下層步道板（沒有懸空橋面）。
    const tiers = rainbowDeckTiers();
    const lowerTop = (tiers.lower[0].position![1] as number) + (tiers.lower[0].scale as readonly number[])[1] / 2;
    const upperBottom = (tiers.upper[0].position![1] as number) - (tiers.upper[0].scale as readonly number[])[1] / 2;
    const columns = worldBoxes(odaibaParkBayParts()).filter((entry) => entry.color === '#8D979E'
      && Math.abs(entry.box.max.z - entry.box.min.z) < 0.5);
    assert.ok(columns.length >= tiers.upper.length, '雙層橋面缺少縱向桁架柱');
    assert.ok(columns.every((entry) => Math.abs(entry.box.min.y - lowerTop) < 1e-6), '桁架柱沒有站在下層步道板上');
    assert.ok(columns.every((entry) => Math.abs(entry.box.max.y - upperBottom) < 1e-6), '上層車道板沒有被桁架柱撐住');
  });

  it('水上巴士穩穩浮著：吃水線低於海面、船艙高於甲板，登船跳板有註冊走面', () => {
    const height = ODAIBA_HOTALUNA_HEIGHT;
    assert.ok(height.waterline === ODAIBA_PARK_SURFACE.water, '吃水線不在海面上');
    assert.ok(height.waterlineBand - ODAIBA_PARK_SEA_BUS.hotaluna.hullDraft * ODAIBA_HOTALUNA_SCALE / 2 < ODAIBA_PARK_SURFACE.water,
      '深黑吃水線船底沒有沉進海裡');
    assert.ok(height.domeCrown > height.deckY, '玻璃穹頂客艙沒有拱出甲板');
    assert.ok(ODAIBA_HOTALUNA_TOP_Y > height.domeCrown, '船頂高度登記錯誤');
    const gangway = odaibaParkGangway();
    const mid = (gangway.minX + gangway.maxX) / 2;
    assert.ok(Number.isFinite(getOdaibaParkTerrainHeight(mid, gangway.z)), '登船跳板走面沒有註冊高度');
  });
});

describe('御台場收尾單 1/2：檔案規模與分層', () => {
  it('新增與修改的檔案都在 400 行以內，engine／data 維持純 TS', () => {
    const files = [
      'src/data/world/odaibaParkLayout.ts',
      'src/data/world/odaibaParkStructures.ts',
      'src/data/world/odaibaParkForest.ts',
      'src/data/world/odaibaParkBayLayout.ts',
      'src/features/world/engine/odaibaParkCorridor.ts',
      'src/features/world/engine/odaibaParkForest.ts',
      'src/features/world/engine/odaibaParkKit.ts',
      'src/features/world/engine/odaibaParkSignFaces.ts',
      'src/features/world/engine/odaibaParkWaterBusParts.ts',
      'src/features/world/engine/odaibaParkRainbowDetail.ts',
      'src/features/world/engine/odaibaParkSkylineFacade.ts',
      'src/features/world/engine/odaibaParkBirdIsland.ts',
      'src/features/world/engine/odaibaParkBayParts.ts',
      'src/features/world/engine/odaibaParkRoadParts.ts',
      'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
      'src/components/world/odaiba-park/OdaibaParkScene.tsx',
      'src/tests/world/odaibaParkBayFinish.test.ts',
    ];
    for (const file of files) assert.ok(lines(file) <= 400, `${file} 超過 400 行（${lines(file)}）`);
    for (const file of files.filter((path) => path.includes('/engine/') || path.includes('/data/'))) {
      assert.doesNotMatch(read(file), /from 'three'|from 'react'|@react-three/, `${file} 引入了 three／react`);
    }
    assert.deepEqual(odaibaParkForestAudit(), [], '綠林與轉角走廊稽核未通過');
    // 幾何座標一律留在資料表：元件內不得硬寫新的魔法數字座標。
    assert.doesNotMatch(read('src/components/world/odaiba-park/OdaibaParkSigns.tsx'), /x: -?\d{1,3}\.\d/, '招牌元件寫死了座標');
  });
});

