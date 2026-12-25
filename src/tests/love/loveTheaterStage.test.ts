import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { LOVE_DATE_SPOTS } from "@/data/love/heartEventStages";
import { LOVE_SAND_SURFACE_Y } from "@/data/love/island";
import { LOVE_THEATER_NPC_IDS } from "@/data/love/theaterScenes";
import { LOVE_NPC_IDS } from "@/features/love/types";
import {
  loveTheaterFloorY,
  loveTheaterReturnPoint,
  loveTheaterSceneFor,
  loveTheaterSceneSpec,
  loveTheaterStageCenter,
} from "@/features/love/selectors/loveTheaterScene";
import { getLoveGroundHeight } from "@/components/world/love/loveLayout";
import {
  createLoveTheaterAssets,
  disposeLoveTheaterAssets,
} from "@/components/world/love/theater/loveTheaterAssets";

const ROOT = join(__dirname, "../../..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
const SCENE = read("src/components/world/love/LoveIslandScene.tsx");
const ENV = read("src/components/world/love/LoveIslandEnvironment.tsx");
const STAGE = read("src/components/world/love/theater/LoveTheaterStage.tsx");
const GAZEBO = read("src/components/world/love/theater/LoveFlowerGazebo.tsx");
const WORKSHOP = read("src/components/world/love/theater/LoveWindChimeWorkshop.tsx");
const CORE_PROPS = read("src/components/world/love/lovePropsCore.tsx");
const DOCK_COAST = read("src/components/world/love/LoveZoneDockCoast.tsx");
const MARKET_PROPS = read("src/components/world/love/lovePropsMarket.tsx");
const STAGE_PROPS = read("src/components/world/love/lovePropsStage.tsx");

describe("Haru／Ren 專屬劇場場景切換", () => {
  it("只有 haru 與 ren 有專屬場景，其餘四位沿用戀愛島實景", () => {
    assert.deepEqual([...LOVE_THEATER_NPC_IDS].sort(), ["haru", "ren"]);
    assert.equal(loveTheaterSceneFor("haru"), "flower-gazebo");
    assert.equal(loveTheaterSceneFor("ren"), "wind-chime-workshop");
    for (const npcId of LOVE_NPC_IDS) {
      if (npcId === "haru" || npcId === "ren") continue;
      assert.equal(loveTheaterSceneFor(npcId), null, `${npcId} 不該有專屬場景`);
    }
    assert.equal(loveTheaterSceneFor(null), null);
    assert.equal(loveTheaterSceneFor(undefined), null);
  });

  it("場景中心是兩人約會站位的中點，地板高度沿用真實地面", () => {
    const haru = loveTheaterStageCenter({
      x: LOVE_DATE_SPOTS.haru.x,
      z: LOVE_DATE_SPOTS.haru.z,
      player: LOVE_DATE_SPOTS.haru.player,
    });
    assert.equal(haru.x, -44);
    assert.equal(haru.z, 24.95);
    assert.equal(loveTheaterFloorY(haru, getLoveGroundHeight), LOVE_SAND_SURFACE_Y);

    const ren = loveTheaterStageCenter({
      x: LOVE_DATE_SPOTS.ren.x,
      z: LOVE_DATE_SPOTS.ren.z,
      player: LOVE_DATE_SPOTS.ren.player,
    });
    assert.equal(ren.x, 45);
    assert.equal(ren.z, 8.15);
    assert.equal(loveTheaterFloorY(ren, getLoveGroundHeight), 0);
  });

  it("劇場結束後回到演出前自由探索的原座標", () => {
    const before = { x: -12.5, z: 37.25 };
    assert.deepEqual(loveTheaterReturnPoint(before), before);
    assert.notDeepEqual(loveTheaterReturnPoint(before), { x: -44, z: 24.95 });
  });

  it("場景只在劇場演出期間掛載，平時自由探索不渲染", () => {
    assert.match(SCENE, /const theaterKind = loveTheaterSceneFor\(heartCutscene\?\.npcId\);/);
    assert.match(SCENE, /\{theaterStage\s*\n?\s*\? <LoveTheaterStage/);
    assert.match(SCENE, /import LoveTheaterStage from '\.\/theater\/LoveTheaterStage';/);
    assert.match(STAGE, /useMemo\(\(\) => createLoveTheaterAssets\(kind\), \[kind\]\)/);
    assert.match(STAGE, /useEffect\(\(\) => \(\) => disposeLoveTheaterAssets\(bundle\), \[bundle\]\)/);
  });
});

describe("Haru 花田涼亭場景內容", () => {
  it("包含洋甘菊花海、木造涼亭、白色長椅與茶具小圓桌", () => {
    const spec = loveTheaterSceneSpec("flower-gazebo");
    const kinds = spec.props.map((prop) => prop.kind);
    for (const required of ["gazebo", "garden-bench", "tea-table", "tea-set", "flower-field"]) {
      assert.ok(kinds.includes(required as never), `缺少 ${required}`);
    }
    assert.equal(spec.npcId, "haru");
    assert.match(GAZEBO, /InstancedMesh|LoveInstanced/);
    assert.match(GAZEBO, /palette\.blossom/);
  });
});

describe("Ren 風鈴工坊場景內容", () => {
  it("包含木造地板牆面、工作台、工具架與懸掛玻璃風鈴短冊", () => {
    const spec = loveTheaterSceneSpec("wind-chime-workshop");
    const kinds = spec.props.map((prop) => prop.kind);
    for (const required of ["floor", "wall", "beam", "workbench", "tool-rack", "chime-row", "tanzaku"]) {
      assert.ok(kinds.includes(required as never), `缺少 ${required}`);
    }
    assert.equal(spec.npcId, "ren");
    assert.ok(spec.wallHeight > 0);
    assert.match(WORKSHOP, /palette\.glass/);
    assert.match(WORKSHOP, /palette\.paper/);
  });
});

describe("劇場場景資源釋放（dispose）", () => {
  for (const kind of ["flower-gazebo", "wind-chime-workshop"] as const) {
    it(`${kind} 卸載時釋放所有幾何與材質`, () => {
      const bundle = createLoveTheaterAssets(kind);
      assert.ok(bundle.geometries.length > 10, "幾何數量過少");
      assert.ok(bundle.materials.length > 8, "材質數量過少");
      const resources = [...bundle.geometries, ...bundle.materials];
      let disposed = 0;
      for (const resource of resources) resource.addEventListener("dispose", () => { disposed += 1; });
      disposeLoveTheaterAssets(bundle);
      assert.equal(disposed, resources.length, "仍有資源未釋放");
      assert.equal(bundle.geometries.length, 0);
      assert.equal(bundle.materials.length, 0);
    });
  }

  it("兩個場景各自建立獨立資源，不會互刪或誤放共用材質", () => {
    const gazebo = createLoveTheaterAssets("flower-gazebo");
    const workshop = createLoveTheaterAssets("wind-chime-workshop");
    const gazeboSet = new Set(gazebo.geometries);
    assert.ok(workshop.geometries.every((geometry) => !gazeboSet.has(geometry)));
    const gazeboMaterials = new Set(gazebo.materials);
    assert.ok(workshop.materials.every((material) => !gazeboMaterials.has(material)));
    disposeLoveTheaterAssets(gazebo);
    assert.ok(workshop.geometries.length > 0);
    disposeLoveTheaterAssets(workshop);
  });

  it("劇場場景不新增任何動態光源（沿用島上 ambient／hemisphere／directional）", () => {
    for (const source of [STAGE, GAZEBO, WORKSHOP]) {
      assert.ok(!/<pointLight|<spotLight/.test(source));
    }
    assert.equal((ENV.match(/<ambientLight/g) ?? []).length, 1);
    assert.equal((ENV.match(/<directionalLight/g) ?? []).length, 1);
  });
});

describe("浮空燈串修復：兩端都固定在實體支撐物", () => {
  it("廣場燈串綁在新增的對稱木製燈柱頂端", () => {
    assert.match(DOCK_COAST, /from=\{\[-9\.5, LOVE_LANTERN_POST_TOP, 31\.8\]\} to=\{\[9\.5, LOVE_LANTERN_POST_TOP, 31\.8\]\}/);
    assert.match(DOCK_COAST, /<WoodenLanternPost/);
  });

  it("海岸燈串綁在既有路燈燈罩頂端", () => {
    assert.match(DOCK_COAST, /from=\{\[-34\.2, COAST_LAMP_TOP_Y, 2\]\} to=\{\[-34\.2, COAST_LAMP_TOP_Y, 15\]\}/);
    assert.match(DOCK_COAST, /from=\{\[-34\.2, COAST_LAMP_TOP_Y, 15\]\} to=\{\[-34\.2, COAST_LAMP_TOP_Y, 28\]\}/);
  });

  it("舞台燈串綁在舞台兩側立柱，運河燈籠天幕補上實體木柱與吊繩", () => {
    assert.match(STAGE_PROPS, /from=\{\[-6\.8, 3\.55, -0\.6\]\} to=\{\[6\.8, 3\.55, -0\.6\]\}/);
    assert.match(MARKET_PROPS, /<WoodenLanternPost/);
    assert.match(MARKET_PROPS, /height=\{wireY \+ 0\.05\}/);
    assert.match(MARKET_PROPS, /wireY - 0\.64/);
  });
});

describe("入口第一道紅色拱門的「ときめきじま」匾額", () => {
  it("匾額掛在紅色拱門頂梁正上方，木拱門與原本空白白板都已移除", () => {
    assert.match(CORE_PROPS, /const WELCOME_PLAQUE_TEXT = 'ときめきじま';/);
    // 紅色拱門（VERMILION 立柱＋6.5 寬頂梁）正上方掛匾額。
    assert.match(CORE_PROPS, /<mesh position=\{\[0, 3\.0, 0\]\} castShadow><boxGeometry args=\{\[6\.5, 0\.26, 0\.3\]\}/);
    assert.match(CORE_PROPS, /<group position=\{\[0, 3\.68, 0\]\}>\s*<WelcomePlaque night=\{night\} \/>/);
    // 舊的空白白板與橋後木拱門上的匾額都不再存在。
    assert.doesNotMatch(CORE_PROPS, /args=\{\[3\.4, 0\.5, 0\.12\]\}/);
    assert.doesNotMatch(CORE_PROPS, /3\.34/);
    const arch = CORE_PROPS.slice(CORE_PROPS.indexOf('export function WelcomeArch'));
    assert.doesNotMatch(arch, /plaqueMaterials|CanvasTexture|planeGeometry/);
  });

  it("以 CanvasTexture 繪製日文島名，並在卸載時釋放紋理與材質", () => {
    assert.match(CORE_PROPS, /new THREE\.CanvasTexture\(canvas\)/);
    assert.match(CORE_PROPS, /textures\?\.front\.dispose\(\)/);
    assert.match(CORE_PROPS, /textures\?\.back\.dispose\(\)/);
    assert.match(CORE_PROPS, /plaqueMaterials\.front\.dispose\(\)/);
  });

  it("字型換成可愛日系圓體，並加上櫻花粉與暖金描邊、圓潤字距", () => {
    assert.match(CORE_PROPS, /"Zen Maru Gothic", "Kiwi Maru", "Yusei Magic"/);
    assert.match(CORE_PROPS, /document\.fonts\.load\(WELCOME_PLAQUE_FONT_SPEC, text\)/);
    assert.match(CORE_PROPS, /ctx\.letterSpacing = '0\.08em'/);
    assert.match(CORE_PROPS, /WELCOME_PLAQUE_SAKURA/);
    assert.match(CORE_PROPS, /WELCOME_PLAQUE_GOLD/);
    // 字型在 globals.css 以 Google Fonts 載入，Canvas 才能取用。
    const globals = read("src/app/globals.css");
    assert.match(globals, /family=Zen\+Maru\+Gothic:wght@700;900/);
    assert.match(globals, /family=Kiwi\+Maru:wght@500/);
  });
});
