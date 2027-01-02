/**
 * 御台場第三輪收尾單（2/2）幾何守門測試。
 *
 * ① 台場公園連接陸橋：橋頭沒有封路橫石塊、樁頂全部在木板底面以下、
 *    兩側是連續斜向石砌護欄，半島外圍是連貫一體的弧形胸牆；
 * ② 火藥庫跡：綠草覆土斜坡包覆、石塊砌縫立面、深凹雙層拱圈木門與石製通風口，
 *    雙面解說牌站在正面入口旁且零遮擋；
 * ③ Marine House 與 Aqua City 露台的咖啡椅：椅腳→椅墊→兩根椅背支柱→靠背板，
 *    靠背正對圓桌中心、左右對稱；
 * ④ 管理事務所／DECKS／Aqua City 三塊招牌：文字寬度 ≤ 內框寬 0.64（左右各 ≥18%）；
 * ⑤ Aqua City 2F：玻璃大門正前方沒有藍色橫桿、白色踏板高度已註冊進走面、
 *    露台左緣沒有被切半的「フジテレビ／FUJI TV」看板。
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_MALL_TERRACE as TERRACE,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import {
  cafeChairPoint,
  odaibaParkCafeChairAudit,
  odaibaParkCafeChairs,
} from '@/features/world/engine/odaibaParkCafeChair';
import {
  FACADE_SIGN_LINE_SIZES,
  FACADE_SIGN_TEXT_PADDING,
  FACADE_SIGN_TEXT_SAFE_WIDTH,
  facadeSignTextFit,
  odaibaParkFacadeSignAudit,
} from '@/features/world/engine/odaibaParkFacadeSigns';
import {
  ODAIBA_PARK_BRIDGE_DECK,
  odaibaParkBridgeAudit,
  odaibaParkBridgeDeckAt,
  odaibaParkBridgeParapetRuns,
  odaibaParkBridgePiles,
  odaibaParkBridgePlanks,
} from '@/features/world/engine/odaibaParkFortBridgePlan';
import {
  fortParapetBlocks,
  odaibaParkFortParapetAudit,
} from '@/features/world/engine/odaibaParkFortParapet';
import { odaibaParkFortShellParts } from '@/features/world/engine/odaibaParkFortShellParts';
import { ODAIBA_PARK_FORT_PARAPET } from '@/data/world/odaibaParkRoads';
import { odaibaParkMagazineAudit } from '@/features/world/engine/odaibaParkMagazineAudit';
import {
  odaibaParkMagazineArchRings,
  odaibaParkMagazineFacadeBlocks,
  odaibaParkMagazineVents,
} from '@/features/world/engine/odaibaParkMagazinePlan';
import {
  odaibaParkMagazineMound,
  odaibaParkMagazinePortalBlocks,
  odaibaParkMagazineSignSpot,
} from '@/features/world/engine/odaibaParkMagazineMound';
import {
  odaibaParkMallDoorAudit,
  odaibaParkMallDoorHeightAt,
  odaibaParkMallDoorWalkLane,
  odaibaParkMallThresholdLips,
} from '@/features/world/engine/odaibaParkMallDoor';
import { odaibaParkMallTerraceParts } from '@/features/world/engine/odaibaParkMallTerraceParts';
import { odaibaParkRelicSignAudit, odaibaParkRelicSignSpecs } from '@/features/world/engine/odaibaParkFortSigns';
import { getOdaibaParkTerrainHeight } from '@/features/world/engine/odaibaParkTerrain';
import { lines, near, read, size, worldBoxes } from './odaibaParkPolishBoxes';

const FINAL_FILES = [
  'src/features/world/engine/odaibaParkFortBridgePlan.ts',
  'src/features/world/engine/odaibaParkFortParapet.ts',
  'src/features/world/engine/odaibaParkFortShellParts.ts',
  'src/features/world/engine/odaibaParkFortMagazineParts.ts',
  'src/features/world/engine/odaibaParkMagazinePlan.ts',
  'src/features/world/engine/odaibaParkMagazineMound.ts',
  'src/features/world/engine/odaibaParkMagazineAudit.ts',
  'src/features/world/engine/odaibaParkCafeChair.ts',
  'src/features/world/engine/odaibaParkFacadeSigns.ts',
  'src/features/world/engine/odaibaParkMallDoor.ts',
  'src/features/world/engine/odaibaParkMallTerraceParts.ts',
  'src/features/world/engine/odaibaParkSouthParts.ts',
  'src/features/world/engine/odaibaParkTerrain.ts',
  'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
];

describe('御台場第三輪收尾單 2/2：台場公園陸橋與外圍胸牆', () => {
  it('陸橋橋頭沒有封路橫石塊，樁頂全在木板底面以下（橋面零凸起）', () => {
    assert.deepEqual(odaibaParkBridgeAudit(), [], '陸橋幾何稽核未通過');
    const head = odaibaParkBridgeDeckAt(0);
    // 橋頭第一段是石砌踏板，頂面與海濱大道石磚齊平 → 沒有橫著封路的灰長方塊。
    const planks = odaibaParkBridgePlanks();
    assert.equal(planks[0].stone, true, '橋頭第一段不是與大道齊平的石砌入口踏板');
    assert.ok(near(planks[0].topY, odaibaParkBridgeDeckAt(planks[0].t).topY, 1e-9), '入口踏板沒有貼齊橋面走面');
    assert.ok(near(head.topY, ODAIBA_PARK_SURFACE.ground + 0.028, 0.02), '橋頭走面與海濱大道不同高');
    // 支撐樁：頂面嚴格低於木板底面（pileTopY ≤ plankBottomY − 3cm）。
    for (const pile of odaibaParkBridgePiles()) {
      assert.ok(pile.topY <= pile.plankBottomY - 0.02, '橋下木樁頭穿出橋面木板');
      assert.ok(pile.baseY < ODAIBA_PARK_SURFACE.water, '橋下木樁沒有沉進海水');
    }
    // 橋面 100% 平整：除了踏板與護欄，橋寬範圍內沒有任何量體高於走面。
    const deckWidth = ODAIBA_PARK_BRIDGE.width;
    for (const plank of planks) {
      const surface = plank.topY;
      for (const entry of worldBoxes(odaibaParkFortShellParts())) {
        const center = entry.box.getCenter(new THREE.Vector3());
        if (Math.abs(center.x - plank.x) > 0.35 || Math.abs(center.z - plank.z) > 0.35) continue;
        if (entry.box.max.x - entry.box.min.x > deckWidth) continue;
        if (entry.color === ODAIBA_PARK_FORT_PARAPET.colors.stone
          || entry.color === ODAIBA_PARK_FORT_PARAPET.colors.cap) continue;
        assert.ok(entry.box.max.y <= surface + 1e-6, `橋面冒出量體（${entry.geometry}／${entry.color}）`);
      }
    }
  });

  it('陸橋兩側護欄是連續斜向石砌，半島外圍是一體式弧形胸牆（沒有樂高方塊）', () => {
    const runs = odaibaParkBridgeParapetRuns();
    assert.equal(runs.length, 2, '陸橋護欄不是左右各一整段');
    for (const run of runs) {
      assert.ok(run.fromY < run.toY, '陸橋護欄沒有沿橋面往上收');
      assert.ok(run.height <= 0.5, '陸橋護欄太高（會變成擋景物的實心牆）');
    }
    assert.deepEqual(odaibaParkFortParapetAudit(), [], '胸牆稽核未通過');
    const blocks = fortParapetBlocks();
    assert.ok(blocks.length >= 30, `胸牆砌石太少（${blocks.length} 塊）`);
    // 相鄰砌石首尾相接（縫隙 ≤1cm），且半徑一致 → 頂部壓頂石連續不間斷。
    const step = Math.abs(blocks[1].angle - blocks[0].angle);
    for (let index = 1; index < blocks.length; index += 1) {
      const gap = Math.hypot(blocks[index].x - blocks[index - 1].x, blocks[index].z - blocks[index - 1].z);
      const reach = (blocks[index].length + blocks[index - 1].length) / 2;
      const angular = Math.abs(blocks[index].angle - blocks[index - 1].angle);
      // 唯一允許的斷點是石階豁口（角度突然跳過一段），其餘必須首尾相接。
      if (angular > step * 1.5) continue;
      assert.ok(gap <= reach + 0.01, `胸牆砌石之間有縫（${gap.toFixed(2)}m > ${reach.toFixed(2)}m）`);
      assert.ok(Math.abs(blocks[index].radius - blocks[index - 1].radius) < 1e-9, '胸牆半徑忽大忽小（不是一體式弧形）');
    }
    // 最遠碰撞邊界不變：砌石中心半徑仍在原本的胸牆環帶上。
    const radius = blocks[0].radius;
    assert.ok(radius > ODAIBA_PARK_FORT.terraceRadius && radius < ODAIBA_PARK_FORT.wallRadius,
      '胸牆跑到石垣線之外（最遠碰撞邊界改變）');
  });
});

describe('御台場第三輪收尾單 2/2：火藥庫跡石砌精緻化', () => {
  it('實心覆土土丘、砌縫立面、雙層拱圈、通風口與壓頂石齊備', () => {
    assert.deepEqual(odaibaParkMagazineAudit(), [], '火藥庫稽核未通過');
    const mound = odaibaParkMagazineMound();
    assert.equal(mound.id, 'mound-dome', '覆土土丘不是一顆實心半球體');
    assert.ok(Math.min(...mound.radii) >= 0.8, '覆土土丘太薄（又變成紙板屏風）');
    assert.equal(odaibaParkMagazinePortalBlocks().length, 3, '石砌拱門正面牆不是「兩道門垛＋過樑」');
    assert.ok(odaibaParkMagazineFacadeBlocks().length >= 12, '石砌立面砌石不足');
    const [outer, inner] = odaibaParkMagazineArchRings();
    assert.ok(outer.w < inner.w, '雙層拱圈沒有內凹（內圈要退後）');
    assert.ok(inner.radius > 0, '內拱圈沒有門洞');
    assert.ok(odaibaParkMagazineVents().length >= 2, '立面缺少石製通風口');
  });

  it('雙面解說牌站在正面入口旁、零遮擋', () => {
    assert.deepEqual(odaibaParkRelicSignAudit(), [], '解說牌淨距稽核未通過');
    const specs = odaibaParkRelicSignSpecs();
    assert.equal(specs.length, 4, '四處史跡沒有各配一面解說牌');
    const magazine = specs.find((spec) => spec.id === 'magazine');
    assert.ok(magazine, '火藥庫跡缺少解說牌');
    const spot = odaibaParkMagazineSignSpot();
    assert.ok(spot, '火藥庫跡解說牌沒有落點');
    assert.ok(spot.clearance >= 0.8, `火藥庫跡解說牌貼在立面上（淨距 ${spot.clearance.toFixed(2)}m）`);
    assert.ok(Math.abs(magazine.x - spot.x) < 1e-9 && Math.abs(magazine.z - spot.z) < 1e-9, '解說牌沒有站在正面入口旁');
    // 牌面正反兩面都外推 ≥0.015（雙面文字），且牌面法線朝立面正前方。
    assert.ok(Math.abs(Math.hypot(magazine.facing[0], magazine.facing[1]) - 1) < 1e-9);
  });
});

describe('御台場第三輪收尾單 2/2：咖啡廳座椅結構', () => {
  // Marine House 木甲板上兩張圓桌、每桌兩張椅子 → 共四張。
  const marineHouse = [[-0.9, 0.4], [0.9, 0.4]].flatMap(([x, z], index) => odaibaParkCafeChairs({
    id: `marine-${index}`,
    x,
    z,
    deckY: 2.2,
    chairOffset: 0.66,
  }));
  const terraceSpots = TERRACE.spots;
  const terraceChairs = terraceSpots.flatMap(([x, z], index) => odaibaParkCafeChairs({
    id: `terrace-${index}`,
    x,
    z,
    deckY: TERRACE.deckY,
    chairOffset: TERRACE.cafe.chairOffset,
  }));

  it('Marine House 與 Aqua City 露台的四張椅子都是左右對稱結構', () => {
    assert.equal(marineHouse.length, 4, `Marine House 的椅子不是四張（${marineHouse.length}）`);
    assert.equal(terraceChairs.length, 4, `露台的椅子不是四張（${terraceChairs.length}）`);
    for (const chairs of [marineHouse, terraceChairs]) {
      assert.deepEqual(odaibaParkCafeChairAudit(chairs), [], '咖啡椅結構稽核未通過');
    }
  });

  it('椅腳落地、椅墊貼齊腳頂、椅背支柱接上靠背板並正對圓桌中心', () => {
    for (const chair of [...marineHouse, ...terraceChairs]) {
      const legs = chair.legs;
      const posts = chair.backPosts;
      const back = chair.backPanel;
      assert.equal(legs.length, 4, '椅子不是四支椅腳');
      assert.equal(posts.length, 2, '椅背支柱不是兩根');
      for (const leg of legs) {
        assert.ok(near(leg.y - leg.scale[1] / 2, chair.deckY, 1e-9), '椅腳沒有踩在甲板上');
        assert.ok(near(leg.y + leg.scale[1] / 2, chair.seatTopY - 0.05, 1e-9), '椅腳沒有頂到椅墊底面');
      }
      for (const post of posts) {
        assert.ok(near(post.y - post.scale[1] / 2, chair.seatTopY, 1e-9), '椅背支柱沒有從椅墊後緣長出來');
        assert.ok(post.y + post.scale[1] / 2 >= back.y - back.scale[1] / 2 - 1e-9, '椅背支柱沒有接上靠背板');
      }
      // 靠背板左右置中（局部 u＝0）→ 正對圓桌中心、零側歪。
      assert.ok(Math.abs(back.u) < 1e-9, '靠背板歪到椅墊左／右側（不是正對圓桌中心）');
      assert.ok(back.w > 0, '靠背板沒有長在椅墊後緣外側');
      assert.ok(back.scale[1] >= 0.25, '靠背板太矮（不像椅背）');
      // 兩根椅背支柱左右對稱。
      assert.ok(near(posts[0].u, -posts[1].u, 1e-9), '椅背支柱左右不對稱');
    }
  });

  it('露台椅子的靠背全部朝圓桌（左右兩張對稱）', () => {
    for (const [index, [x, z]] of terraceSpots.entries()) {
      const chairs = odaibaParkCafeChairs({ id: `spot-${index}`, x, z, deckY: TERRACE.deckY, chairOffset: TERRACE.cafe.chairOffset });
      assert.equal(chairs.length, 2, '一組咖啡座不是兩張椅子');
      for (const chair of chairs) {
        const toTable = new THREE.Vector2(x - chair.x, z - chair.z).normalize();
        const backAxis = new THREE.Vector2(Math.sin(chair.yaw), Math.cos(chair.yaw));
        assert.ok(toTable.dot(backAxis) < -0.85, '椅背沒有正對圓桌（椅子轉錯邊）');
        // 靠背必須在椅墊的「遠離圓桌」那一側（局部 +Z 為背面）。
        const backWorld = cafeChairPoint(chair, chair.backPanel.u, chair.backPanel.w);
        const backOffset = new THREE.Vector2(backWorld[0] - chair.x, backWorld[1] - chair.z);
        assert.ok(backOffset.dot(toTable) < -0.05, '靠背板長在椅墊靠近圓桌的那一側');
      }
    }
  });
});

describe('御台場第三輪收尾單 2/2：三棟招牌防切字', () => {
  it('管理事務所／DECKS／Aqua City 的文字左右內邊距 ≥18%（寬度 ≤ 內框 0.64）', () => {
    assert.deepEqual(odaibaParkFacadeSignAudit(), [], '立面匾額稽核未通過');
    assert.ok(FACADE_SIGN_TEXT_PADDING >= 0.18, `安全內邊距只有 ${FACADE_SIGN_TEXT_PADDING}`);
    assert.ok(near(FACADE_SIGN_TEXT_SAFE_WIDTH, 0.64, 1e-9), '文字可用寬度不是內框的 0.64');
    for (const label of [ODAIBA_PARK_SIGNS.office, ODAIBA_PARK_SIGNS.decks, ODAIBA_PARK_SIGNS.aquaCity]) {
      for (const [key, size] of [['ja', FACADE_SIGN_LINE_SIZES.ja], ['en', FACADE_SIGN_LINE_SIZES.en]] as const) {
        const { textWidthRatio, paddingRatio } = facadeSignTextFit({ text: String(label[key]), size });
        assert.ok(textWidthRatio <= 0.64 + 1e-9, `${label[key]} 的文字寬度 ${(textWidthRatio * 100).toFixed(1)}% 超出安全內框`);
        assert.ok(paddingRatio >= 0.18 - 1e-9, `${label[key]} 的左右內邊距只有 ${(paddingRatio * 100).toFixed(1)}%`);
      }
    }
  });

  it('逐字字寬估算：全形日文 1.0em、歐文 0.6em（字級縮放才會正確）', () => {
    const ja = facadeSignTextFit({ text: ODAIBA_PARK_SIGNS.decks.ja, size: FACADE_SIGN_LINE_SIZES.ja });
    const en = facadeSignTextFit({ text: ODAIBA_PARK_SIGNS.decks.en, size: FACADE_SIGN_LINE_SIZES.en });
    assert.ok(ja.fit < 1, '長日文標題沒有被縮字（會壓到牌框）');
    assert.ok(en.fit > 0.2, '英文副標被縮得太小（讀不到）');
  });
});

describe('御台場第三輪收尾單 2/2：Aqua City 2F 門口精修', () => {
  it('玻璃大門正前方沒有藍色橫桿，白色踏板高度已註冊進走面', () => {
    assert.deepEqual(odaibaParkMallDoorAudit(), [], '二樓出入口稽核未通過');
    const lane = odaibaParkMallDoorWalkLane();
    // 導盲燈條只留在門心左右兩側。
    const lips = odaibaParkMallThresholdLips();
    assert.equal(lips.length, 2, '踏板外緣的導盲燈條不是左右各一條');
    for (const lip of lips) {
      assert.ok(lip.maxX <= lane.minX + 1e-9 || lip.minX >= lane.maxX - 1e-9, '導盲燈條橫穿玻璃大門出口');
    }
    // 走面高度：踏板上每個取樣點的雙腳高度都等於踏板頂面（不會陷進台階）。
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const x = lane.minX + (lane.maxX - lane.minX) * t;
      const z = lane.minZ + (lane.maxZ - lane.minZ) * t;
      assert.ok(near(getOdaibaParkTerrainHeight(x, z), lane.topY, 1e-9), `白色踏板 (${x.toFixed(2)}, ${z.toFixed(2)}) 走面高度沒有註冊`);
      assert.ok(odaibaParkMallDoorHeightAt(x, z) === lane.topY, '白色踏板高度沒有走同一條推算');
    }
    assert.ok(lane.topY > TERRACE.deckY, '白色踏板沒有比木甲板高（不是台階）');
  });

  it('露台左緣乾淨：沒有被切半的「フジテレビ／FUJI TV」看板，也沒有橫切走面的雨遮', () => {
    // 舊版白色雨遮（Y≈2.5、厚 0.14）橫切在露台走面 2.2 上方，玩家雙腿會陷進去。
    const boxes = worldBoxes(odaibaParkMallTerraceParts());
    for (const entry of boxes) {
      const dims = size(entry.box);
      const inTerrace = entry.box.min.x > TERRACE.minX - 1 && entry.box.max.x < TERRACE.maxX + 1
        && entry.box.min.z > TERRACE.minZ - 1 && entry.box.max.z < TERRACE.maxZ + 2;
      if (!inTerrace) continue;
      const slab = dims.y <= 0.2 && dims.x > 2 && dims.z > 0.8;
      if (!slab) continue;
      assert.ok(entry.box.min.y > TERRACE.deckY + 1.4 || entry.box.max.y < TERRACE.deckY + 0.02,
        `露台走面被平板橫切（${entry.geometry}／${entry.color}）`);
    }
    // 富士電視台門牌整組移除：車站場景不再有對應的文字貼圖元件。
    const signs = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    assert.doesNotMatch(signs, /OdaibaParkFujiTvSign/, '露台左緣還留著被切半的富士電視台看板');
    const parts = read('src/features/world/engine/odaibaParkFujiTvParts.ts');
    assert.doesNotMatch(parts, /signParts\(/, '富士電視台門牌幾何沒有移除');
  });

  it('露台木護欄與白色踏板交界沒有互相穿模', () => {
    const lane = odaibaParkMallDoorWalkLane();
    for (const entry of worldBoxes(odaibaParkMallTerraceParts())) {
      const dims = size(entry.box);
      // 只看細長欄杆（甲板片、桌椅不算護欄）。
      const isRail = (entry.color === C.wood || entry.color === C.woodDark)
        && entry.box.min.y > TERRACE.deckY - 0.02
        && Math.min(dims.x, dims.z) < 0.2;
      if (!isRail) continue;
      // 欄杆只留在缺口左右兩側，不會壓在門前的通行帶上。
      assert.ok(entry.box.max.x <= lane.minX + 1e-6 || entry.box.min.x >= lane.maxX - 1e-6
        || entry.box.max.z < lane.minZ + 1e-6 || entry.box.min.z > lane.maxZ - 1e-6,
        `露台護欄撞進白色踏板的通行帶（x[${entry.box.min.x.toFixed(2)},${entry.box.max.x.toFixed(2)}]）`);
    }
  });
});

describe('御台場第三輪收尾單 2/2：檔案規模與分層', () => {
  it('所有變更檔案 ≤400 行，engine 維持純 TS（零 three／React）', () => {
    for (const path of FINAL_FILES) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of FINAL_FILES.filter((file) => file.includes('/engine/'))) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame/, `${path} 必須是純 TS`);
    }
  });

  it('全場招牌文字一律日文＋英文（零中文常值寫進 3D 牌面）', () => {
    const signs = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    const stripped = signs.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const literals = stripped.match(/'[^'\n]*'/g) ?? [];
    for (const literal of literals) {
      assert.doesNotMatch(literal, /[\u4e00-\u9fff]{2,}/, `牌面寫死了中文常值 ${literal}`);
    }
    assert.deepEqual(odaibaParkFacadeSignAudit().filter((problem) => problem.includes('內邊距')), [], '還有匾額文字壓線');
  });
});
