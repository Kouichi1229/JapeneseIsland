import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_NPCS, loveNpcsForSchedule } from '@/data/love/npcs';
import { LOVE_CANVAS_DPR } from '@/utils/canvasQuality';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const NPC = read('src/components/world/love/LoveNpc.tsx');
const SCENE = read('src/components/world/love/LoveIslandScene.tsx');
const ENV = read('src/components/world/love/LoveIslandEnvironment.tsx');
const CAST = read('src/components/world/love/LoveIslandCast.tsx');
const CANVAS_SETTINGS = read('src/components/world/shared/islandCanvasSettings.ts');
const CHIBI = read('src/components/world/love/animation/useChibiAnimation.ts');
const SANDBOX = read('src/components/world/love/LoveIslandSandbox.tsx');
const MODEL_UTILS = read('src/components/world/love/loveNpcModelUtils.ts');
const INSTANCING = read('src/components/world/love/loveInstancing.tsx');
const GARDEN = read('src/components/world/love/lovePropsGarden.tsx');
const STAGE = read('src/components/world/love/lovePropsStage.tsx');
const SHRINE = read('src/components/world/love/LoveZoneShrine.tsx');
const MODEL_DIR = join(ROOT, 'public/models/love');
const LOVE_COMPONENT_FILES = [
  'LoveNpc.tsx', 'LoveIslandScene.tsx', 'LoveIslandSandbox.tsx',
  'lovePropsCore.tsx', 'lovePropsGarden.tsx', 'lovePropsMarket.tsx',
  'lovePropsCoast.tsx', 'lovePropsStage.tsx', 'loveStageBleachers.tsx', 'LoveZoneShrine.tsx',
  'LoveZoneDockCoast.tsx', 'LoveZoneMarketStage.tsx', 'LoveNpcDecor.tsx',
];

/** 直接讀 GLB 的 JSON chunk：不進瀏覽器也能檢查貼圖格式與面數。 */
function readGlbJson(file: string): {
  images?: Array<{ mimeType?: string }>;
  meshes?: Array<{ primitives: Array<{ indices?: number }> }>;
  accessors?: Array<{ count: number }>;
  extensionsUsed?: string[];
} {
  const buffer = readFileSync(file);
  const jsonLength = buffer.readUInt32LE(12);
  return JSON.parse(buffer.subarray(20, 20 + jsonLength).toString('utf8'));
}

function triangleCount(json: ReturnType<typeof readGlbJson>): number {
  let triangles = 0;
  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives) {
      const accessor = primitive.indices === undefined ? undefined : json.accessors?.[primitive.indices];
      triangles += (accessor?.count ?? 0) / 3;
    }
  }
  return triangles;
}

describe('晝夜分流：只掛載當前時段的 3 位 NPC', () => {
  it('白天與夜晚各自只有 3 位，且互不重複', () => {
    const day = loveNpcsForSchedule('day');
    const night = loveNpcsForSchedule('night');
    assert.equal(day.length, 3);
    assert.equal(night.length, 3);
    assert.equal(new Set([...day, ...night].map((npc) => npc.id)).size, 6);
    assert.equal(LOVE_NPCS.length, 6);
  });

  it('場景依 theme 篩選登場 NPC，心動劇場／Live 時排除巡邏本體', () => {
    assert.match(SCENE, /const night = theme === 'night';/);
    assert.match(SCENE, /activeNpcs = useMemo\(\s*\(\) => loveCutscenePatrolNpcs\(/);
    assert.match(SCENE, /loveNpcsForSchedule\(night \? 'night' : 'day'\)/);
    assert.match(SCENE, /npcs=\{theaterStage \? \[\] : activeNpcs\}/);
    assert.match(CAST, /\{npcs\.map\(\(npc\) => \(/);
  });
});

describe('六位角色統一使用瘦身後的 GLB 模型', () => {
  it('六個 .glb 都存在，且資料夾已清空所有肥大的 .fbx', () => {
    const files = readdirSync(MODEL_DIR);
    assert.deepEqual(files.filter((name) => name.endsWith('.fbx')), []);
    for (const npc of LOVE_NPCS) {
      assert.ok(existsSync(join(MODEL_DIR, `${npc.id}.glb`)), `${npc.id}.glb 缺少`);
    }
  });

  it('每個 GLB 小於 1MB（ren 因保留 60% 面數放寬至 1.5MB），六檔合計小於 6MB', () => {
    let total = 0;
    for (const npc of LOVE_NPCS) {
      const bytes = statSync(join(MODEL_DIR, `${npc.id}.glb`)).size;
      total += bytes;
      const limit = npc.id === 'ren' ? 1.5 * 1024 * 1024 : 1024 * 1024;
      assert.ok(bytes < limit, `${npc.id}.glb 仍有 ${Math.round(bytes / 1024)}KB`);
    }
    assert.ok(total < 6 * 1024 * 1024, `六檔合計 ${Math.round(total / 1024 / 1024)}MB`);
  });

  it('貼圖已縮到 512² JPEG，並保留 Draco 幾何壓縮', () => {
    for (const npc of LOVE_NPCS) {
      const json = readGlbJson(join(MODEL_DIR, `${npc.id}.glb`));
      assert.deepEqual(json.images?.map((image) => image.mimeType), ['image/jpeg'], npc.id);
      assert.ok(json.extensionsUsed?.includes('KHR_draco_mesh_compression'), `${npc.id} 缺少 Draco`);
    }
  });

  it('網格簡化至原始 50 萬面：一般角色 25%～35%，ren 保留 55%～65% 維持下巴圓潤', () => {
    for (const npc of LOVE_NPCS) {
      const triangles = triangleCount(readGlbJson(join(MODEL_DIR, `${npc.id}.glb`)));
      if (npc.id === 'ren') {
        assert.ok(triangles >= 275_000 && triangles <= 325_000, `${npc.id} 面數 ${Math.round(triangles)}`);
        continue;
      }
      assert.ok(triangles >= 125_000 && triangles <= 175_000, `${npc.id} 面數 ${Math.round(triangles)}`);
    }
  });

  it('LoveNpc 只透過 GLTFLoader 載入 /models/love/{id}.glb，卸載時釋放資源', () => {
    assert.match(NPC, /loader\.load\(\s*`\/models\/love\/\$\{npc\.id\}\.glb`/);
    assert.match(NPC, /new GLTFLoader\(\)/);
    assert.ok(!/FBXLoader|loadLoveFbxCharacter|LOVE_FBX_CHARACTERS|useNpcAnimationState/.test(NPC));
    assert.match(NPC, /if \(loaded\) disposeObject\(loaded\);/);
    assert.match(MODEL_UTILS, /geometries\.forEach\(\(geometry\) => geometry\.dispose\(\)\);/);
    assert.match(MODEL_UTILS, /if \(value instanceof THREE\.Texture\) value\.dispose\(\);/);
    assert.match(MODEL_UTILS, /isSharedMaterial\(material\)/);
  });

  it('離開戀愛島會清空 drei GLTF 快取', () => {
    assert.match(SANDBOX, /useGLTF\.clear\('\/models\/chibi-base\.glb'\)/);
  });
});

describe('場景光照減負：全島僅環境光、半球光與一盞主平行光', () => {
  it('戀愛島所有裝飾元件都沒有 PointLight／SpotLight', () => {
    for (const file of LOVE_COMPONENT_FILES) {
      const source = read(`src/components/world/love/${file}`);
      assert.ok(!/<pointLight|<spotLight/.test(source), `${file} 仍有動態光源`);
    }
  });

  it('主場景只保留 ambientLight、hemisphereLight、directionalLight', () => {
    // 光源集中在 LoveIslandEnvironment；場景組裝層不得再自建光源。
    assert.equal((ENV.match(/<ambientLight/g) ?? []).length, 1);
    assert.equal((ENV.match(/<hemisphereLight/g) ?? []).length, 1);
    assert.equal((ENV.match(/<directionalLight/g) ?? []).length, 1);
    assert.ok(!/<pointLight|<spotLight/.test(ENV));
    assert.ok(!/<ambientLight|<hemisphereLight|<directionalLight|<pointLight|<spotLight/.test(SCENE));
  });

  it('陰影貼圖固定 512×512', () => {
    assert.match(ENV, /export const LOVE_SHADOW_MAP_SIZE = 512;/);
    assert.equal((ENV.match(/shadow-mapSize-width=\{LOVE_SHADOW_MAP_SIZE\}/g) ?? []).length, 1);
    assert.equal((ENV.match(/shadow-mapSize-height=\{LOVE_SHADOW_MAP_SIZE\}/g) ?? []).length, 1);
  });

  it('燈籠與舞台燈改用自發光材質＋低開銷光暈球', () => {
    assert.match(INSTANCING, /loveGlowMaterial/);
    assert.match(INSTANCING, /AdditiveBlending/);
    assert.match(STAGE, /<GlowOrb/);
    assert.match(SHRINE, /<GlowOrb/);
    assert.match(GARDEN, /emissiveIntensity/);
  });
});

describe('批次繪製：重複裝飾物使用 InstancedMesh 與共用資源', () => {
  it('共用幾何與材質集中在 loveInstancing，且不誤釋放', () => {
    assert.match(INSTANCING, /export const LOVE_GEO/);
    assert.match(INSTANCING, /instancedMesh/);
    assert.match(INSTANCING, /dispose=\{null\}/);
    assert.match(INSTANCING, /standardCache/);
    assert.match(INSTANCING, /withVertexColor/);
    assert.match(GARDEN, /vertexColors: true/);
  });

  it('花田、樹木、灌木、欄杆、路燈與燈串都走 InstancedMesh', () => {
    for (const component of ['FlowerPatch', 'SakuraTree', 'ShrubCluster', 'CircularFlowerBed', 'WoodenFence', 'LoveStreetLamps']) {
      assert.ok(GARDEN.includes(`export function ${component}`), `${component} 不在花園模組`);
    }
    assert.ok((GARDEN.match(/<LoveInstanced/g) ?? []).length >= 12);
    assert.match(read('src/components/world/love/lovePropsCore.tsx'), /<LoveInstanced/);
    for (const zone of ['LoveZoneDockCoast.tsx', 'LoveZoneMarketStage.tsx', 'LoveZoneShrine.tsx']) {
      assert.match(read(`src/components/world/love/${zone}`), /<LoveStreetLamps/);
    }
  });
});

describe('Q 版公仔程序化律動', () => {
  it('走路有小碎步彈跳與左右重心搖擺', () => {
    assert.match(CHIBI, /Math\.sin\(time \* 8\.5\) \* 0\.035 \* walk/);
    assert.match(CHIBI, /Math\.abs\(Math\.sin\(time \* 8\.5\)\) \* 0\.035 \* walk/);
    assert.match(CHIBI, /THREE\.MathUtils\.lerp\(walkBlend\.current, moving \? 1 : 0/);
  });

  it('靠近時揮手／鞠躬，送禮或好感度彩蛋會歡喜彈跳', () => {
    assert.match(CHIBI, /greetingRef\.current === 'bow'/);
    assert.match(CHIBI, /SPECIAL_DURATION/);
    assert.match(CHIBI, /specialStart\.current = -2/);
    assert.match(NPC, /specialSignal/);
    assert.match(NPC, /greeting: stationary \? 'bow' : 'wave'/);
  });

  it('轉向使用 MathUtils.lerp 平滑朝向玩家', () => {
    assert.match(NPC, /THREE\.MathUtils\.lerp\(from, from \+ diff, alpha\)/);
    assert.match(NPC, /Math\.atan2\(dxP, dzP\)/);
  });
});

describe('Canvas 像素比與接地陰影', () => {
  it('戀愛島 Canvas dpr 上限 1.25', () => {
    assert.deepEqual(LOVE_CANVAS_DPR, [1, 1.25]);
    // dpr 由共用 IslandCanvas 依 profile 解析；戀愛島固定走 love profile。
    assert.match(SANDBOX, /<IslandCanvas/);
    assert.match(SANDBOX, /profile="love"/);
    assert.match(CANVAS_SETTINGS, /dpr: LOVE_CANVAS_DPR,/);
  });

  it('GLB 角色仍保留腳底柔和陰影貼片', () => {
    assert.match(NPC, /circleGeometry args=\{\[0\.66, 20\]\}/);
  });
});
