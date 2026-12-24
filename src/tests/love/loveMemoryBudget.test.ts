import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { LOVE_FBX_CHARACTERS } from "@/data/love/fbxActions";
import { LOVE_NPCS, loveNpcsForSchedule } from "@/data/love/npcs";
import { DESKTOP_CANVAS_DPR, MAX_CANVAS_PIXEL_RATIO, MOBILE_CANVAS_DPR } from "@/utils/canvasQuality";

const ROOT = join(__dirname, "../../..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const LOADER = read("src/components/world/love/animation/fbxMultiActionLoader.ts");
const NPC = read("src/components/world/love/LoveNpc.tsx");
const SCENE = read("src/components/world/love/LoveIslandScene.tsx");
const ANIM_STATE = read("src/components/world/love/animation/useNpcAnimationState.ts");
const SANDBOX = read("src/components/world/love/LoveIslandSandbox.tsx");
const MODEL_UTILS = read("src/components/world/love/loveNpcModelUtils.ts");

describe("晝夜分流：只掛載當前時段的 3 位 NPC", () => {
  it("白天與夜晚各自只有 3 位，且互不重複", () => {
    const day = loveNpcsForSchedule("day");
    const night = loveNpcsForSchedule("night");
    assert.equal(day.length, 3);
    assert.equal(night.length, 3);
    assert.equal(new Set([...day, ...night].map((npc) => npc.id)).size, 6);
    assert.equal(LOVE_NPCS.length, 6);
  });

  it("場景依 theme 篩選登場 NPC，切換晝夜即卸載另一批", () => {
    assert.match(SCENE, /const night = theme === 'night';/);
    assert.match(SCENE, /activeNpcs = useMemo\(\(\) => loveNpcsForSchedule\(night \? 'night' : 'day'\)/);
    assert.match(SCENE, /activeNpcs\.map\(\(npc\) => \(/);
  });
});

describe("FBX 載入器記憶體防爆", () => {
  it("動作檔只保留 AnimationClip，載入後立刻釋放 Mesh 幾何與貼圖", () => {
    assert.match(LOADER, /const clip = cloneFirstClip\(source, key\);/);
    assert.match(LOADER, /disposeObject3D\(source\);/);
    assert.match(LOADER, /THREE\.Cache\.remove\(url\);/);
    assert.match(LOADER, /releaseLoaderCache\(actionUrl\);/);
  });

  it("dispose 會釋放幾何、材質與所有貼圖", () => {
    assert.match(LOADER, /geometries\.forEach\(\(geometry\) => geometry\.dispose\(\)\);/);
    assert.match(LOADER, /if \(value instanceof THREE\.Texture\) value\.dispose\(\);/);
    assert.match(MODEL_UTILS, /isSharedMaterial\(material\)/);
  });

  it("預載會依玩家距離暫緩，避免一次解析整批 17–25MB 檔案", () => {
    assert.match(LOADER, /const prefetch = \(shouldContinue: \(\) => boolean = \(\) => true\)/);
    assert.match(LOADER, /if \(!shouldContinue\(\)\) \{/);
    assert.match(NPC, /loaded\.prefetch\(\(\) => distanceRef\.current < PREFETCH_RADIUS\);/);
  });

  it("離開或切換晝夜時卸載角色並清掉暫存模型", () => {
    assert.match(NPC, /character\?\.dispose\(\);/);
    assert.match(NPC, /if \(loadedGlb\) disposeObject\(loadedGlb\);/);
  });
});

describe("走路幀率與陰影減負", () => {
  it("Canvas dpr 上限 1.5", () => {
    assert.deepEqual(MOBILE_CANVAS_DPR, [1, 1.5]);
    assert.deepEqual(DESKTOP_CANVAS_DPR, [1, 1.5]);
    assert.equal(MAX_CANVAS_PIXEL_RATIO, 1.5);
    assert.match(SANDBOX, /dpr=\{canvasDpr\(mobile\)\}/);
  });

  it("高面數 FBX 角色關閉即時陰影，改用腳底陰影貼片", () => {
    assert.match(NPC, /optimizeNpcMaterials\(loaded\.root, night, npc\.id, \{ castShadow: false \}\);/);
    assert.match(NPC, /castShadow: !fbx/);
    assert.match(NPC, /circleGeometry args=\{\[0\.66, 20\]\}/);
  });

  it("玩家距離超過 22 單位就停止 mixer.update 骨骼計算", () => {
    assert.match(ANIM_STATE, /const MAX_ANIMATION_DISTANCE = 22;/);
    assert.match(ANIM_STATE, /if \(distanceRef\.current > MAX_ANIMATION_DISTANCE\) return;/);
    const guardIndex = ANIM_STATE.indexOf("if (distanceRef.current > MAX_ANIMATION_DISTANCE) return;");
    const updateIndex = ANIM_STATE.indexOf("mixer.update(dt);");
    assert.ok(guardIndex > 0 && updateIndex > guardIndex);
  });
});

describe("Mixamo FBX 貼圖翻轉", () => {
  it("借用 GLB 貼圖時 clone 並設定 flipY／needsUpdate", () => {
    assert.match(LOADER, /const borrowed = source\.clone\(\);/);
    assert.match(LOADER, /borrowed\.flipY = true;/);
    assert.match(LOADER, /borrowed\.needsUpdate = true;/);
    assert.match(LOADER, /borrowed\.colorSpace = THREE\.SRGBColorSpace;/);
  });

  it("模型帶 Vertex Color 時開啟 material.vertexColors", () => {
    assert.match(LOADER, /function enableVertexColorsIfPresent/);
    assert.match(LOADER, /material\.vertexColors = true;/);
  });

  it("借用後立刻釋放暫存 GLB，且 kotoha 仍走原生 GLB 材質", () => {
    assert.match(LOADER, /disposeObject3D\(gltf\.scene\);/);
    assert.equal(LOVE_FBX_CHARACTERS.kotoha, undefined);
    for (const id of ["haru", "momo", "ren", "shion", "reina"]) {
      assert.ok(LOVE_FBX_CHARACTERS[id as keyof typeof LOVE_FBX_CHARACTERS], `${id} 缺少動作清單`);
    }
  });

  it("Mixamo 模型以 +Z 為正面，對齊後不額外旋轉", () => {
    assert.match(LOADER, /root\.rotation\.set\(0, 0, 0\);/);
    assert.match(NPC, /Math\.atan2\(dxP, dzP\)/);
  });
});
