import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { LOVE_NPCS, loveNpcsForSchedule } from '@/data/love/npcs';
import { DESKTOP_CANVAS_DPR, MAX_CANVAS_PIXEL_RATIO, MOBILE_CANVAS_DPR } from '@/utils/canvasQuality';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const NPC = read('src/components/world/love/LoveNpc.tsx');
const SCENE = read('src/components/world/love/LoveIslandScene.tsx');
const CHIBI = read('src/components/world/love/animation/useChibiAnimation.ts');
const SANDBOX = read('src/components/world/love/LoveIslandSandbox.tsx');
const MODEL_UTILS = read('src/components/world/love/loveNpcModelUtils.ts');
const MODEL_DIR = join(ROOT, 'public/models/love');

describe('晝夜分流：只掛載當前時段的 3 位 NPC', () => {
  it('白天與夜晚各自只有 3 位，且互不重複', () => {
    const day = loveNpcsForSchedule('day');
    const night = loveNpcsForSchedule('night');
    assert.equal(day.length, 3);
    assert.equal(night.length, 3);
    assert.equal(new Set([...day, ...night].map((npc) => npc.id)).size, 6);
    assert.equal(LOVE_NPCS.length, 6);
  });

  it('場景依 theme 篩選登場 NPC，切換晝夜即卸載另一批', () => {
    assert.match(SCENE, /const night = theme === 'night';/);
    assert.match(SCENE, /activeNpcs = useMemo\(\(\) => loveNpcsForSchedule\(night \? 'night' : 'day'\)/);
    assert.match(SCENE, /activeNpcs\.map\(\(npc\) => \(/);
  });
});

describe('六位角色統一使用原始 GLB 模型', () => {
  it('六個 .glb 都存在，且資料夾已清空所有肥大的 .fbx', () => {
    const files = readdirSync(MODEL_DIR);
    assert.deepEqual(files.filter((name) => name.endsWith('.fbx')), []);
    for (const npc of LOVE_NPCS) {
      assert.ok(existsSync(join(MODEL_DIR, `${npc.id}.glb`)), `${npc.id}.glb 缺少`);
    }
  });

  it('LoveNpc 只透過 GLTFLoader 載入 /models/love/{id}.glb', () => {
    assert.match(NPC, /loader\.load\(\s*`\/models\/love\/\$\{npc\.id\}\.glb`/);
    assert.match(NPC, /new GLTFLoader\(\)/);
    assert.ok(!/FBXLoader|loadLoveFbxCharacter|LOVE_FBX_CHARACTERS|useNpcAnimationState/.test(NPC));
  });

  it('不再保留 FBX 多檔載入器與動作清單', () => {
    assert.ok(!existsSync(join(ROOT, 'src/components/world/love/animation/fbxMultiActionLoader.ts')));
    assert.ok(!existsSync(join(ROOT, 'src/components/world/love/animation/useNpcAnimationState.ts')));
    assert.ok(!existsSync(join(ROOT, 'src/data/love/fbxActions.ts')));
  });

  it('dispose 會釋放幾何、材質與所有貼圖，並跳過共用材質', () => {
    assert.match(MODEL_UTILS, /geometries\.forEach\(\(geometry\) => geometry\.dispose\(\)\);/);
    assert.match(MODEL_UTILS, /if \(value instanceof THREE\.Texture\) value\.dispose\(\);/);
    assert.match(MODEL_UTILS, /isSharedMaterial\(material\)/);
    assert.match(NPC, /if \(loaded\) disposeObject\(loaded\);/);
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

describe('走路幀率與陰影減負', () => {
  it('Canvas dpr 上限 1.5', () => {
    assert.deepEqual(MOBILE_CANVAS_DPR, [1, 1.5]);
    assert.deepEqual(DESKTOP_CANVAS_DPR, [1, 1.5]);
    assert.equal(MAX_CANVAS_PIXEL_RATIO, 1.5);
    assert.match(SANDBOX, /dpr=\{canvasDpr\(mobile\)\}/);
  });

  it('GLB 角色仍保留腳底柔和陰影貼片', () => {
    assert.match(NPC, /circleGeometry args=\{\[0\.66, 20\]\}/);
  });
});
