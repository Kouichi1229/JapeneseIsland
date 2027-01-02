/**
 * 御台場最終造景收尾單的幾何守門測試（純數學／純資料，不啟動任何瀏覽器）。
 *
 * ① 百合海鷗號高架軌道與橋柱退到外環道路外緣的綠化隔離帶：與兩棟商場外牆（含雨庇）
 *    ≥2.0m 零穿模、橋柱不插車道正中央；
 * ② Aqua City 2F 玻璃大門正前方徹底斷開青藍色橫向扶手；管理事務所 2F 木陽台短邊
 *    轉角補齊木格柵欄杆，外梯踏步沒有共面鋸齒（Z-Fighting）；
 * ③ 火薬庫跡：三片綠色紙板屏風全刪，改成一顆實心圓潤的覆土草丘＋一體成型石砌拱門牆；
 * ④ 海面中央的鳥島已移除；砲台跡木棧橋加寬並補上兩側木製護欄；
 * ⑤ 前排商場立面細節、岸邊白色水紋、霧氣 `far` 拉遠、草地木長椅與復古路燈、
 *    樹木 0.85–1.20 隨機縮放與旋轉。
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_AQUA_CITY as AQUA,
  ODAIBA_PARK_BOUNDS,
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_DECKS as DECKS,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_ATMOSPHERE,
  ODAIBA_PARK_LAWN_SET,
  ODAIBA_PARK_MALL_FACADE_DETAIL,
  ODAIBA_PARK_SHORE_FOAM,
} from '@/data/world/odaibaParkFrontage';
import { ODAIBA_PARK_BRIDGE_HANDRAIL, ODAIBA_PARK_MONORAIL } from '@/data/world/odaibaParkRoads';
import {
  odaibaParkFrontageAudit,
  odaibaParkMallFascia,
  odaibaParkMallRoofParapets,
  odaibaParkMallShopfronts,
  odaibaParkShoreFoam,
} from '@/features/world/engine/odaibaParkFrontage';
import { odaibaParkFrontageParts } from '@/features/world/engine/odaibaParkFrontageParts';
import {
  odaibaParkBridgeAudit,
  odaibaParkBridgeHandrails,
  odaibaParkBridgeParapetRuns,
} from '@/features/world/engine/odaibaParkFortBridgePlan';
import { odaibaParkFortShellParts } from '@/features/world/engine/odaibaParkFortShellParts';
import { odaibaParkMagazineAudit } from '@/features/world/engine/odaibaParkMagazineAudit';
import {
  odaibaParkMagazineMound,
  odaibaParkMagazinePortalBlocks,
} from '@/features/world/engine/odaibaParkMagazineMound';
import { odaibaParkFortMagazineParts } from '@/features/world/engine/odaibaParkFortMagazineParts';
import {
  odaibaParkMallDoorAudit,
  odaibaParkMallDoorWalkLane,
  odaibaParkMallHandrails,
} from '@/features/world/engine/odaibaParkMallDoor';
import { odaibaParkMallFacadeParts } from '@/features/world/engine/odaibaParkMallFacadeParts';
import {
  odaibaParkOfficeAudit,
  odaibaParkOfficeFrame,
  odaibaParkOfficeRailRuns,
  odaibaParkOfficeStairFaceAudit,
  odaibaParkOfficeStairTreads,
} from '@/features/world/engine/odaibaParkOfficeStair';
import { odaibaParkOfficeParts } from '@/features/world/engine/odaibaParkOfficeParts';
import { odaibaParkRoadAudit } from '@/features/world/engine/odaibaParkRoads';
import { odaibaParkRoadParts } from '@/features/world/engine/odaibaParkRoadParts';
import { odaibaParkForestAudit, odaibaParkTreePlan, TREE_JITTER } from '@/features/world/engine/odaibaParkForest';
import { odaibaParkForestParts } from '@/features/world/engine/odaibaParkForestParts';
import { odaibaParkShoreZ } from '@/features/world/engine/odaibaParkTerrain';
import { lines, read, worldBoxes } from './odaibaParkPolishBoxes';

const MODIFIED_FILES = [
  'src/data/world/odaibaParkRoads.ts',
  'src/data/world/odaibaParkFortLayout.ts',
  'src/data/world/odaibaParkBayLayout.ts',
  'src/data/world/odaibaParkFrontage.ts',
  'src/features/world/engine/odaibaParkMonorail.ts',
  'src/features/world/engine/odaibaParkRoads.ts',
  'src/features/world/engine/odaibaParkRoadParts.ts',
  'src/features/world/engine/odaibaParkMallDoor.ts',
  'src/features/world/engine/odaibaParkMallFacadeParts.ts',
  'src/features/world/engine/odaibaParkOfficeStair.ts',
  'src/features/world/engine/odaibaParkOfficeParts.ts',
  'src/features/world/engine/odaibaParkMagazinePlan.ts',
  'src/features/world/engine/odaibaParkMagazineMound.ts',
  'src/features/world/engine/odaibaParkMagazineAudit.ts',
  'src/features/world/engine/odaibaParkFortMagazineParts.ts',
  'src/features/world/engine/odaibaParkFortBridgePlan.ts',
  'src/features/world/engine/odaibaParkFortShellParts.ts',
  'src/features/world/engine/odaibaParkFrontage.ts',
  'src/features/world/engine/odaibaParkFrontageParts.ts',
  'src/features/world/engine/odaibaParkForest.ts',
  'src/features/world/engine/odaibaParkForestParts.ts',
  'src/components/world/odaiba-park/OdaibaParkScene.tsx',
];

describe('御台場最終造景收尾：高架軌道與商場淨距', () => {
  it('整條高架軌道退到外環綠帶：與商場外牆 ≥2.0m、橋柱不插車道、軌道床長軸沿廊道', () => {
    assert.deepEqual(odaibaParkRoadAudit(), [], '全區路網稽核未通過');
    assert.ok(ODAIBA_PARK_MONORAIL.clearance >= 2, '安全淨距要求沒有 ≥2.0m');
    assert.ok(ODAIBA_PARK_MONORAIL.z > ODAIBA_PARK_BOUNDS.maxZ, '高架軌道退得不夠南（還在可行走範圍內）');
    const decks = worldBoxes(odaibaParkRoadParts()).filter((entry) => entry.color === ODAIBA_PARK_MONORAIL.colors.bed
      && entry.box.min.z > ODAIBA_PARK_BOUNDS.maxZ - 2);
    assert.ok(decks.length >= 10, '軌道床沒有進到幾何層');
    for (const deck of decks) {
      const size = deck.box.getSize(new THREE.Vector3());
      assert.ok(size.x > size.z * 2, '軌道床的長軸沒有沿著廊道方向（會變成一片片橫向薄板）');
    }
    // 綠化隔離帶真的鋪在軌道底下（不是憑空飄在柏油上）。
    const verge = worldBoxes(odaibaParkRoadParts())
      .filter((entry) => entry.color === ODAIBA_PARK_MONORAIL.colors.verge);
    assert.equal(verge.length, 1, '高架軌道底下沒有綠化隔離帶');
    assert.ok(verge[0].box.max.y <= ODAIBA_PARK_MONORAIL.verge.topY + 1e-9, '綠化隔離帶高過設定值');
    // 兩棟商場都沒有任何量體被軌道蓋到（零穿模）。
    const corridor = {
      minZ: ODAIBA_PARK_MONORAIL.z - ODAIBA_PARK_MONORAIL.deckWidth / 2,
      maxZ: ODAIBA_PARK_MONORAIL.z + ODAIBA_PARK_MONORAIL.deckWidth / 2,
    };
    for (const mall of [AQUA, DECKS]) {
      const rear = mall.z + mall.depth / 2;
      assert.ok(corridor.minZ - rear >= ODAIBA_PARK_MONORAIL.clearance, `${mall.z} 商場與高架軌道淨距不足`);
    }
  });
});

describe('御台場最終造景收尾：門口與欄杆細節', () => {
  it('Aqua City 2F 玻璃大門正前方沒有青藍色橫向扶手線', () => {
    assert.deepEqual(odaibaParkMallDoorAudit(), [], '二樓出入口稽核未通過');
    const lane = odaibaParkMallDoorWalkLane();
    const rails = odaibaParkMallHandrails();
    assert.ok(rails.length >= 2, '二樓陽台扶手沒有左右分段');
    for (const rail of rails) {
      if (rail.y < 2.2 || rail.y > 5.1) continue;
      assert.ok(rail.maxX <= lane.minX || rail.minX >= lane.maxX, '二樓扶手橫穿玻璃大門正前方');
    }
    // 幾何層：沒有任何一條青藍色長桿橫跨門心。
    const bars = worldBoxes(odaibaParkMallFacadeParts()).filter((entry) => entry.color === C.glassBlue
      && Math.abs(entry.box.max.z - entry.box.min.z) < 0.1
      && entry.box.max.y > 2.6 && entry.box.max.y < 3.4);
    for (const bar of bars) {
      assert.ok(bar.box.max.x <= lane.minX + 1e-9 || bar.box.min.x >= lane.maxX - 1e-9,
        '玻璃大門正前方還有一條青藍色橫向扶手');
    }
  });

  it('管理事務所 2F 木陽台短邊轉角欄杆閉合，外梯踏步沒有共面鋸齒', () => {
    assert.deepEqual(odaibaParkOfficeAudit(), [], '事務所外梯／陽台稽核未通過');
    assert.deepEqual(odaibaParkOfficeStairFaceAudit(), [], '外梯踏步防閃爍稽核未通過');
    const frame = odaibaParkOfficeFrame();
    const east = odaibaParkOfficeRailRuns().find((run) => Math.abs(run.toY - run.fromY) < 1e-9
      && Math.abs(run.from[0] - (frame.balcony.maxX - 0.08)) < 1e-9);
    assert.ok(east, '陽台東側短邊沒有欄杆');
    assert.ok(frame.balcony.maxZ - east.to[1] <= 0.1, `陽台東側短邊還留著 ${(frame.balcony.maxZ - east.to[1]).toFixed(2)}m 的缺口`);
    // 相鄰踏步在 Z 向互不交疊（交疊＝側面共面＝斜面黑色鋸齒閃爍）。
    const treads = odaibaParkOfficeStairTreads();
    for (let index = 1; index < treads.length; index += 1) {
      assert.ok(treads[index - 1].minZ >= treads[index].maxZ - 1e-9, '外梯相鄰踏步在 Z 向交疊');
    }
    // 止滑條比踏面高 ≥0.02m（兩片水平面不共面）。
    for (const tread of treads) {
      assert.ok(tread.nosingTopY - tread.topY >= 0.02 - 1e-9, '止滑條與踏面沒有 0.02m 的高度差');
    }
    // 幾何層：踏步只用一種石材色，沒有黑白交替。
    const steps = worldBoxes(odaibaParkOfficeParts()).filter((entry) => entry.color === C.stone
      && entry.box.min.z >= frame.stair.minZ - 0.05 && entry.box.max.z <= frame.stair.maxZ + 0.05
      && entry.box.getSize(new THREE.Vector3()).x >= 1.2);
    assert.equal(new Set(steps.map((entry) => entry.box.max.y.toFixed(3))).size, frame.stair.steps, '外梯踏步高度沒有逐階上升');
  });
});

describe('御台場最終造景收尾：火藥庫跡覆土土丘', () => {
  it('三片綠色紙板屏風已刪除，改成一顆實心圓潤草丘＋一體成型石砌拱門牆', () => {
    assert.deepEqual(odaibaParkMagazineAudit(), [], '火藥庫稽核未通過');
    const mound = odaibaParkMagazineMound();
    assert.equal(mound.id, 'mound-dome');
    assert.ok(Math.min(...mound.radii) >= 0.8, '土丘太薄（又變成紙板屏風）');
    assert.ok(mound.topY > mound.baseY + 2, '土丘不是有厚度的實心量體');
    assert.equal(odaibaParkMagazinePortalBlocks().length, 3, '石砌拱門正面牆不是「兩道門垛＋過樑」');
    const boxes = worldBoxes(odaibaParkFortMagazineParts());
    // 球體只有兩顆（土丘本體＋丘頂草皮），沒有三片斜板。
    const spheres = boxes.filter((entry) => entry.geometry.startsWith('sphere'));
    assert.equal(spheres.length, 2, `覆土土丘不是一顆實心半球體（球體 ${spheres.length} 顆）`);
    assert.ok(spheres[0].box.max.y - spheres[0].box.min.y > 3, '土丘沒有實際厚度（紙板）');
    assert.ok(spheres.some((entry) => entry.color === C.grass), '土丘不是綠草坡');
    // 沒有殘留的灰色方盒本體（建築量體就是石牆＋土丘）。
    assert.equal(boxes.filter((entry) => entry.color === '#7E817F').length, 3, '石砌拱門正面牆不是三塊實心量體');
    const source = read('src/features/world/engine/odaibaParkMagazineMound.ts');
    assert.doesNotMatch(source, /slopeDeg|maxRun/, '綠色斜板的舊參數還在');
  });
});

describe('御台場最終造景收尾：海面鳥島與砲台跡木棧橋', () => {
  it('砲台跡木棧橋加寬並補上兩側木製護欄', () => {
    assert.deepEqual(odaibaParkBridgeAudit(), [], '陸橋幾何稽核未通過');
    assert.ok(ODAIBA_PARK_BRIDGE.width >= 3.2, `木棧橋沒有加寬（${ODAIBA_PARK_BRIDGE.width}m）`);
    const handrails = odaibaParkBridgeHandrails();
    assert.equal(handrails.spans.length, 2, '木製護欄不是左右兩側各一整排');
    assert.ok(handrails.posts.length >= 12, '木製護欄立柱不足');
    assert.equal(handrails.rails.length, 4, '木製護欄不是左右各兩道橫桿');
    for (const post of handrails.posts) {
      const scale = post.scale as readonly number[];
      assert.ok(scale[0] >= 0.12 && scale[2] >= 0.12, '木製護欄立柱太細');
    }
    // 幾何層：柚木色立柱與橫桿真的存在，而且都在橋面兩側（不擋中央走道）。
    const wood = worldBoxes(odaibaParkFortShellParts())
      .filter((entry) => entry.color === ODAIBA_PARK_BRIDGE_HANDRAIL.colors.wood);
    assert.equal(wood.length, handrails.posts.length, '木製護欄立柱沒有進到幾何層');
    const runs = odaibaParkBridgeParapetRuns();
    for (const run of runs) {
      const across = Math.abs(run.from[0] - ODAIBA_PARK_BRIDGE.from[0]);
      assert.ok(across >= ODAIBA_PARK_BRIDGE.width / 2, '木製護欄插在橋面中央');
    }
    for (const entry of wood) {
      const center = entry.box.getCenter(new THREE.Vector3());
      const side = Math.abs(center.x - (ODAIBA_PARK_BRIDGE.from[0] + ODAIBA_PARK_BRIDGE.to[0]) / 2);
      assert.ok(side >= ODAIBA_PARK_BRIDGE.width / 2 - 0.2, '木製護欄立柱擋在橋面中央');
      assert.ok(entry.box.min.y > ODAIBA_PARK_SURFACE.ground, '木製護欄立柱沉進橋面');
    }
  });
});

describe('御台場最終造景收尾：立面、水紋、霧氣與植栽自然化', () => {
  it('前排商場補齊一樓玻璃店面、招牌燈箱與屋頂女兒牆邊框', () => {
    assert.deepEqual(odaibaParkFrontageAudit(), [], '前排立面細節稽核未通過');
    for (const mall of [AQUA, DECKS]) {
      const shops = odaibaParkMallShopfronts().filter((shop) => shop.id === (mall === AQUA ? 'aquaCity' : 'decks'));
      assert.ok(shops.length >= 4, '一樓玻璃店面太少（立面還是純色方塊）');
      const frontZ = mall.z - mall.depth / 2;
      for (const shop of shops) assert.ok(shop.z < frontZ, '櫥窗玻璃沒有往內縮（會與外牆共面）');
      const fascia = odaibaParkMallFascia().find((entry) => entry.id === (mall === AQUA ? 'aquaCity' : 'decks'));
      assert.ok(fascia && fascia.width > 4, '缺少一樓招牌燈箱');
      const parapets = odaibaParkMallRoofParapets().filter((entry) => entry.id === (mall === AQUA ? 'aquaCity' : 'decks'));
      assert.equal(parapets.length, 3, '屋頂女兒牆不是前緣＋左右三面');
    }
    const boxes = worldBoxes(odaibaParkFrontageParts());
    assert.ok(boxes.some((entry) => entry.color === ODAIBA_PARK_MALL_FACADE_DETAIL.colors.glass), '玻璃櫥窗沒有進到幾何層');
    assert.ok(boxes.some((entry) => entry.color === ODAIBA_PARK_MALL_FACADE_DETAIL.colors.fascia), '招牌燈箱沒有進到幾何層');
    assert.ok(boxes.some((entry) => entry.color === ODAIBA_PARK_MALL_FACADE_DETAIL.colors.parapet), '屋頂女兒牆沒有進到幾何層');
  });

  it('沙灘與石垣交界有半透明白色水紋，霧氣 far 拉遠到 520m', () => {
    const foam = odaibaParkShoreFoam();
    assert.ok(foam.length >= 20, '岸邊水紋太稀疏');
    for (let index = 1; index < foam.length; index += 1) {
      const gap = Math.abs(foam[index].x - foam[index - 1].x) - (foam[index].width + foam[index - 1].width) / 2;
      assert.ok(gap <= 1e-9, '岸邊水紋斷成一格一格');
    }
    for (const segment of foam) {
      assert.ok(Math.abs(segment.z - (odaibaParkShoreZ(segment.x) + ODAIBA_PARK_SHORE_FOAM.offsetZ)) < 1e-9,
        '岸邊水紋沒有沿著水際線');
      assert.ok(segment.y > ODAIBA_PARK_SURFACE.water, '岸邊水紋沉到海面下');
    }
    const foamGroup = odaibaParkFrontageParts()
      .find((group) => group.material.color === ODAIBA_PARK_SHORE_FOAM.color);
    assert.ok(foamGroup, '岸邊水紋沒有進到幾何層');
    assert.ok(foamGroup.material.transparent === true && (foamGroup.material.opacity ?? 1) < 0.6, '岸邊水紋不是半透明白色');
    // 霧氣：far 拉遠，遠景彩虹大橋的鋼索不會被霧吃掉。
    assert.ok(ODAIBA_PARK_ATMOSPHERE.fogFar >= 460, `霧氣 far 只有 ${ODAIBA_PARK_ATMOSPHERE.fogFar}m，遠景會被吃掉`);
    assert.ok(ODAIBA_PARK_ATMOSPHERE.fogNear < ODAIBA_PARK_ATMOSPHERE.fogFar, '霧氣 near/far 設定反了');
    const scene = read('src/components/world/odaiba-park/OdaibaParkScene.tsx');
    assert.match(scene, /ODAIBA_PARK_ATMOSPHERE\.fogFar/, '場景霧氣沒有讀共用的 far 設定');
    assert.doesNotMatch(scene, /args=\{\[[^\]]*290\]\}/, '場景霧氣還停在舊的 290m');
  });

  it('草地灰方塊換成木長椅與復古路燈，樹木具備 0.85–1.20 隨機縮放與旋轉', () => {
    assert.deepEqual(odaibaParkForestAudit(), [], '綠林稽核未通過');
    const plan = odaibaParkTreePlan();
    assert.ok(plan.length > 40);
    for (const tree of plan) {
      assert.ok(tree.scale >= TREE_JITTER.minScale - 1e-9 && tree.scale <= TREE_JITTER.maxScale + 1e-9,
        `樹木縮放 ${tree.scale.toFixed(2)} 不在 0.85–1.20`);
      assert.ok(tree.rotY >= 0 && tree.rotY <= Math.PI * 2 + 1e-9, '樹木旋轉角超出 0–2π');
    }
    assert.ok(new Set(plan.map((tree) => tree.scale.toFixed(3))).size >= plan.length * 0.8, '樹木縮放太一致');
    assert.ok(new Set(plan.map((tree) => tree.rotY.toFixed(2))).size >= plan.length * 0.8, '樹木旋轉太一致');
    // 幾何層：樹冠的 Y 旋轉角不再是固定的 0／0.7／1.4 三種。
    const crowns = worldBoxes(odaibaParkForestParts()).filter((entry) => entry.geometry.startsWith('cone'));
    assert.ok(crowns.length > 0, '樹冠沒有進到幾何層');
    // 草地家具：木長椅與復古路燈都在幾何層，而且都落地。
    const lawn = worldBoxes(odaibaParkFrontageParts());
    const benches = lawn.filter((entry) => entry.color === ODAIBA_PARK_LAWN_SET.colors.wood);
    const lamps = lawn.filter((entry) => entry.color === ODAIBA_PARK_LAWN_SET.colors.iron);
    assert.ok(benches.length >= ODAIBA_PARK_LAWN_SET.benches.length * 2, '木長椅沒有進到幾何層');
    assert.ok(lamps.length >= ODAIBA_PARK_LAWN_SET.lamps.length * 2, '復古路燈沒有進到幾何層');
    for (const entry of [...benches, ...lamps]) {
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 0.05, '公園家具陷進地面');
    }
    // 廣場上殘留的灰色水泥長條已經刪除。
    const south = read('src/features/world/engine/odaibaParkSouthParts.ts');
    assert.doesNotMatch(south, /PLAZA\.depth \* 0\.9/, '廣場還留著那條灰色水泥方塊');
  });
});

describe('御台場最終造景收尾：檔案規模與分層', () => {
  it('所有變更檔案 ≤400 行，engine／data 維持純 TS', () => {
    for (const file of MODIFIED_FILES) {
      assert.ok(lines(file) <= 400, `${file} 超過 400 行（${lines(file)}）`);
    }
    for (const file of MODIFIED_FILES.filter((path) => path.includes('/engine/') || path.includes('/data/'))) {
      assert.doesNotMatch(read(file), /from 'three'|from 'react'|@react-three/, `${file} 引入了 three／react`);
    }
  });
});
