import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  LOVE_BEACH_SHORELINE_X,
  LOVE_BOARDWALK_SURFACE_Y,
  LOVE_COAST,
  LOVE_SAND_SURFACE_Y,
  LOVE_TERRAIN_PLANE_Y,
} from "@/data/love/island";
import { LOVE_NPCS } from "@/data/love/npcs";
import {
  getLoveGroundHeight,
  isLoveBlocked,
  resolveLoveWalk,
} from "@/components/world/love/loveLayout";
import { isLoveBeachBlocked, loveSandHeight } from "@/features/love/selectors/loveTerrainRules";

const ROOT = join(__dirname, "../../..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** 沙灘 mesh 的水平範圍（LoveTerrain 的沙灘薄板：中心 x=-46、寬 40、深 46）。 */
const SAND_MIN_X = -66;
const SAND_MAX_X = -26;
/** 沙灘上實際可站立的範圍：東側界線是木棧道外緣，西側界線是海岸線。 */
const WALKABLE_SAND_MIN_X = LOVE_BEACH_SHORELINE_X;
const WALKABLE_SAND_MAX_X = LOVE_COAST.boardwalkOuterX;

/** Haru 的巡邏區（咖啡屋台前方沙灘）與海邊長椅、海岸線周邊的取樣座標。 */
const BEACH_SAMPLES: [string, number, number][] = [
  ["Haru 站位", -43.705, 17.623],
  ["咖啡餐車前方", -44, 16],
  ["Haru 約會站位", -44, 24],
  ["Haru 約會玩家站位", -44, 25.9],
  ["海灘灌木旁", -41.5, 21],
  ["沙灘中段", -46, 30],
  ["陽傘桌椅區", -47, 6],
  ["沙灘南側", -50, 6],
  ["漂流瓶區", -48, 16],
  ["海岸線旁", -54.5, 12],
  ["沙灘北緣", -45, 37.5],
  ["沙灘南緣", -45, -7.5],
  ["木棧道外緣一步", -40.2, 2],
];

describe("沙灘地表高度與 getLoveGroundHeight 完全對齊", () => {
  it("沙灘網格頂面高於全島基準平面，不會被基準地面蓋住", () => {
    assert.ok(
      LOVE_SAND_SURFACE_Y > LOVE_TERRAIN_PLANE_Y,
      `沙面 ${LOVE_SAND_SURFACE_Y} 必須高於基準平面 ${LOVE_TERRAIN_PLANE_Y}`,
    );
    assert.ok(LOVE_SAND_SURFACE_Y - LOVE_TERRAIN_PLANE_Y >= 0.02, "沙面與基準平面至少留 2cm 避免 Z-fighting");
  });

  it("Haru 活動區、咖啡屋台前方與海岸線周邊都回傳沙面高度", () => {
    for (const [label, x, z] of BEACH_SAMPLES) {
      assert.equal(loveSandHeight(x, z), LOVE_SAND_SURFACE_Y, `${label} (${x}, ${z}) 不是沙面高度`);
      assert.equal(getLoveGroundHeight(x, z), LOVE_SAND_SURFACE_Y, `${label} (${x}, ${z}) 貼地高度不等於沙面`);
      assert.ok(
        getLoveGroundHeight(x, z) > LOVE_TERRAIN_PLANE_Y,
        `${label} (${x}, ${z}) 的鞋底仍低於可見地面`,
      );
    }
  });

  it("沙灘視覺範圍外的座標不再誤回傳沙面高度", () => {
    assert.equal(loveSandHeight(-37, 15), null, "木棧道甲板不是沙灘");
    assert.equal(loveSandHeight(-33, 15), null, "甲板東側陸地不是沙灘");
    assert.equal(loveSandHeight(-50, LOVE_COAST.maxZ + 0.5), null, "沙灘北緣之外不是沙灘");
    assert.equal(loveSandHeight(-50, LOVE_COAST.minZ - 0.5), null, "沙灘南緣之外不是沙灘");
    assert.equal(loveSandHeight(SAND_MAX_X + 1, 15), null, "沙灘東界之外不是沙灘");
    assert.ok(SAND_MIN_X < WALKABLE_SAND_MIN_X && SAND_MAX_X > WALKABLE_SAND_MAX_X);
  });

  it("沙灘全區網格掃描：每一格貼地高度都等於沙面，沒有凹陷或凸起", () => {
    const step = 0.5;
    let checked = 0;
    // 木棧道外緣以東屬於甲板，不在沙面掃描範圍內。
    for (let x = WALKABLE_SAND_MIN_X; x <= WALKABLE_SAND_MAX_X - 0.2; x += step) {
      for (let z = LOVE_COAST.minZ; z <= LOVE_COAST.maxZ; z += step) {
        if (isLoveBlocked(x, z)) continue;
        checked += 1;
        assert.equal(getLoveGroundHeight(x, z), LOVE_SAND_SURFACE_Y, `(${x}, ${z}) 貼地高度偏離沙面`);
      }
    }
    assert.ok(checked > 400, `沙灘可站立取樣點只有 ${checked} 個`);
  });
});

describe("沙灘→木棧道→陸地的接縫沒有陷腳斷差", () => {
  it("從沙灘走上木棧道只升一階，再走回陸地落差接近 0", () => {
    const sand = getLoveGroundHeight(-40.5, 15);
    const deck = getLoveGroundHeight(-40.0, 15);
    const inland = getLoveGroundHeight(-33.5, 15);
    assert.equal(sand, LOVE_SAND_SURFACE_Y);
    assert.equal(deck, LOVE_BOARDWALK_SURFACE_Y);
    assert.equal(inland, 0);
    assert.ok(deck - sand <= 0.3 + 1e-9, `沙灘到甲板落差 ${deck - sand} 過大`);
    assert.ok(Math.abs(inland - sand) < 0.05, "甲板東側陸地與沙面不該有大落差");
  });

  it("沿著海岸線南北兩端繞過沙灘邊界時高度仍然連續", () => {
    for (const z of [LOVE_COAST.minZ - 1, LOVE_COAST.maxZ + 1]) {
      const inside = getLoveGroundHeight(-45, z > 0 ? LOVE_COAST.maxZ - 0.2 : LOVE_COAST.minZ + 0.2);
      const outside = getLoveGroundHeight(-45, z);
      assert.equal(inside, LOVE_SAND_SURFACE_Y);
      assert.equal(outside, 0);
      assert.ok(Math.abs(inside - outside) <= 0.3, `z=${z} 沙灘邊界高度跳動過大`);
    }
  });
});

describe("海岸線水域邊界阻擋", () => {
  it("沙灘邊緣仍可站立，越過海岸線就是深海", () => {
    assert.equal(isLoveBeachBlocked(LOVE_BEACH_SHORELINE_X - 0.2), true);
    assert.equal(isLoveBeachBlocked(LOVE_BEACH_SHORELINE_X + 0.2), false);
    assert.equal(isLoveBlocked(-54.5, 12), false);
    assert.equal(isLoveBlocked(-54.8, 12), true);
    assert.equal(isLoveBlocked(-60, 20), true);
    assert.equal(isLoveBlocked(-63, 30), true);
  });

  it("走向海面會被 resolveLoveWalk 擋在原地，不會穿模入海", () => {
    const next = resolveLoveWalk(-54, 20, -57, 20);
    assert.equal(next.x, -54);
    assert.equal(next.z, 20);
    const sideways = resolveLoveWalk(-54, 20, -56.5, 22);
    assert.equal(sideways.x, -54);
  });
});

describe("六位 NPC 的貼地高度", () => {
  it("每位角色的出生點都依 getLoveGroundHeight 貼地，Haru 站在沙面上", () => {
    for (const npc of LOVE_NPCS) {
      const [x, z] = npc.position;
      const feetY = getLoveGroundHeight(x, z) + (npc.groundOffset ?? 0);
      assert.ok(Number.isFinite(feetY), `${npc.id} 貼地高度不是有限數`);
      assert.ok(feetY >= LOVE_TERRAIN_PLANE_Y, `${npc.id} 鞋底低於可見地面`);
    }
    const haru = LOVE_NPCS.find((npc) => npc.id === "haru");
    assert.ok(haru, "缺少 Haru 角色資料");
    assert.equal(getLoveGroundHeight(haru!.position[0], haru!.position[1]), LOVE_SAND_SURFACE_Y);
  });

  it("Haru 在沙灘巡邏範圍內每一步都踩在沙面上，不會走進海裡", () => {
    const haru = LOVE_NPCS.find((npc) => npc.id === "haru");
    assert.ok(haru, "缺少 Haru 角色資料");
    const [homeX, homeZ] = haru!.position;
    let walkable = 0;
    for (let index = 0; index < 24; index += 1) {
      const angle = (index / 24) * Math.PI * 2;
      for (const distance of [1.5, 2.8, 4.2]) {
        const x = homeX + Math.cos(angle) * distance;
        const z = homeZ + Math.sin(angle) * distance;
        if (isLoveBlocked(x, z)) continue;
        walkable += 1;
        const height = getLoveGroundHeight(x, z);
        if (x >= LOVE_COAST.boardwalkOuterX) {
          // 走上海岸木棧道甲板是允許的，只要不低於沙面。
          assert.equal(height, LOVE_BOARDWALK_SURFACE_Y, `(${x.toFixed(2)}, ${z.toFixed(2)}) 甲板高度異常`);
        } else {
          assert.equal(height, LOVE_SAND_SURFACE_Y, `(${x.toFixed(2)}, ${z.toFixed(2)}) 巡邏點陷沙`);
        }
        assert.equal(isLoveBeachBlocked(x), false, "巡邏點不該落在海岸線外");
      }
    }
    assert.ok(walkable > 40, `Haru 可巡邏取樣點只有 ${walkable} 個`);
  });

  it("NPC 每一帧都用 getLoveGroundHeight 更新 position.y，玩家也共用同一個函式", () => {
    const npc = read("src/components/world/love/LoveNpc.tsx");
    assert.match(npc, /const y = getLoveGroundHeight\(s\.x, s\.z\) \+ groundOffset;/);
    assert.match(npc, /group\.current\.position\.set\(s\.x, y \+ walkBob, s\.z\);/);
    assert.match(npc, /const groundY = getLoveGroundHeight\(npc\.position\[0\], npc\.position\[1\]\) \+ groundOffset;/);

    const walker = read("src/components/world/love/useLoveWalker.ts");
    assert.match(walker, /actor\.current\.set\(next\.x, getLoveGroundHeight\(next\.x, next\.z\), next\.z\);/);
  });

  it("LoveTerrain 的沙灘 mesh 與基準平面共用高度常數", () => {
    const terrain = read("src/components/world/love/LoveTerrain.tsx");
    assert.match(terrain, /position=\{\[0, LOVE_TERRAIN_PLANE_Y, 0\]\}/);
    assert.match(terrain, /position=\{\[-46, LOVE_SAND_SURFACE_Y - 0\.04, 15\]\}/);
    // 薄板厚 0.08、中心比沙面低 0.04，頂面因此精準落在 LOVE_SAND_SURFACE_Y。
    assert.equal(LOVE_SAND_SURFACE_Y - 0.04 + 0.08 / 2, LOVE_SAND_SURFACE_Y);
  });
});
