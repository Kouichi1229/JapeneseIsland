import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { SHIRAKAWA_PLAYER } from '@/data/shirakawa/player';
import { SHIRAKAWA_VIEW_COPY } from '@/data/shirakawa/uiView';
import { shirakawaWalkBounds } from '@/data/shirakawa/walkBounds';
import { SHIRAKAWA_OBSERVATORY } from '@/data/shirakawa/zones';
import { shirakawaScramble } from '@/data/shirakawa/kasetsu/scramble';
import {
  SHIRAKAWA_BINOCULAR_VIEW,
  binocularCameraPose,
  binocularPanFromDrag,
  binocularPanFromKeys,
  clampBinocularPan,
} from '@/features/shirakawa/engine/shirakawaBinocularView';
import {
  createScrambleState,
  dropScrambleTileToPool,
  insertScrambleTile,
  moveScrambleTile,
  pickScrambleTile,
  scrambleInsertIndex,
  shirakawaScrambleTileId,
  submitScramble,
} from '@/features/shirakawa/engine/shirakawaScramble';
import { SHIRAKAWA_TRIPOD, shirakawaTripodLegs, shirakawaTripodTopY } from '@/features/shirakawa/engine/shirakawaTripod';
import {
  isInsideWalkBounds,
  shirakawaResolveWalkPosition,
  shirakawaWalkObstacles,
} from '@/features/shirakawa/engine/shirakawaWalkSurface';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const HAN = /[\u3400-\u9fff]/;
const KANA = /[\u3040-\u30ff]/;
const hasChinese = (value: string) => HAN.test(value) && !KANA.test(value);

const KASETSU_CSS = read('src/styles/shirakawaKasetsu.css');
const KEIGO_CSS = read('src/styles/keigo.css');

/** 把 +Y 用四元數旋轉（v' = v + w·t + q×t，t = 2·q×v），驗證腳管「腳在下、頂端在上」。 */
function rotateUp(quaternion: readonly number[]): [number, number, number] {
  const [x, y, z, w] = quaternion;
  // q_v × (0, 1, 0) = (-z, 0, x)
  const t: [number, number, number] = [-2 * z, 0, 2 * x];
  const crossT: [number, number, number] = [
    y * t[2] - z * t[1],
    z * t[0] - x * t[2],
    x * t[1] - y * t[0],
  ];
  return [t[0] * w + crossT[0], 1 + t[1] * w + crossT[1], t[2] * w + crossT[2]];
}

describe('任務 A：攝影師大叔手勢與三腳架姿態', () => {
  it('三隻腳的腳尖貼在雪地、頂端收束成一點，雲台在 1.35m 撐住相機', () => {
    const legs = shirakawaTripodLegs();
    assert.equal(legs.length, 3);
    for (const leg of legs) {
      assert.ok(Math.abs(leg.foot[1]) < 1e-9, '腳尖必須貼在 y = 0 的雪地上');
      assert.ok(Math.abs(Math.hypot(leg.foot[0], leg.foot[2]) - SHIRAKAWA_TRIPOD.footRadius) < 1e-9);
      assert.ok(leg.apex[1] > leg.foot[1], '頂端必須高於腳尖，不能倒立插地');
      assert.ok(Math.hypot(leg.apex[0], leg.apex[2]) < 1e-9, '三隻腳要在同一個頂點收束');
      assert.ok(leg.length > 1.2 && leg.length < 1.5);
    }
    assert.ok(Math.abs(SHIRAKAWA_TRIPOD.headY - 1.35) < 1e-9);
    assert.ok(SHIRAKAWA_TRIPOD.cameraY > SHIRAKAWA_TRIPOD.headY, '相機要坐在雲台上方');
    assert.ok(shirakawaTripodTopY() > SHIRAKAWA_TRIPOD.cameraY);
  });

  it('腳管的四元數把 +Y 轉到「腳尖 → 頂端」，沒有任何一根腳朝天', () => {
    for (const leg of shirakawaTripodLegs()) {
      const up = rotateUp(leg.quaternion);
      const length = Math.hypot(up[0], up[1], up[2]);
      assert.ok(Math.abs(length - 1) < 1e-9, '四元數必須是單位旋轉');
      assert.ok(up[1] > 0.8, '腳管的 +Y 端必須朝上（頂端），不是朝天張開的腳尖');
      const dx = leg.apex[0] - leg.foot[0];
      const dy = leg.apex[1] - leg.foot[1];
      const dz = leg.apex[2] - leg.foot[2];
      const norm = Math.hypot(dx, dy, dz);
      assert.ok(Math.abs(up[0] - dx / norm) < 1e-9 && Math.abs(up[1] - dy / norm) < 1e-9 && Math.abs(up[2] - dz / norm) < 1e-9);
    }
  });

  it('3D 元件吃同一份姿態，三腳架不吃角色縮放（雲台固定 1.35m）', () => {
    const props = read('src/components/islands/shirakawa/npcs/ShirakawaNpcProps.tsx');
    assert.match(props, /shirakawaTripodLegs\(\)/);
    assert.match(props, /quaternion=\{leg\.quaternion\}/);
    assert.match(props, /SHIRAKAWA_TRIPOD\.headY|headY/);
    const actor = read('src/components/islands/shirakawa/npcs/ShirakawaNpcActor.tsx');
    assert.match(
      actor,
      /<\/ShirakawaNpcBody>\s*<\/group>[\s\S]{0,220}<NpcTripod \/>/,
      '三腳架必須掛在角色縮放群組外，否則會跟著身高被放大',
    );
  });

  it('攝影師大叔的雙手在身前捧著相機，不再背在身後', () => {
    const winter = read('src/components/world/character/chibiNpcWinter.tsx');
    const kimono = read('src/components/world/character/chibiNpcKimono.tsx');
    // 負角度才會把下垂的手臂往前轉到胸前；正值會把手甩到背後。
    assert.match(winter, /const HOLD_ARM_ANGLE = -0\.95;/);
    assert.match(kimono, /const HOLD_ARM_ANGLE = -1;/);
    const looks = read('src/data/shirakawa/npcLooks.ts');
    const photographer = looks.slice(looks.indexOf("'c-photographer'"));
    assert.match(photographer.slice(0, 400), /arms: 'hold'/, '攝影師要捧著胸前的單眼相機');
  });
});

describe('任務 B：望遠鏡賞景模式', () => {
  it('目鏡機位在展望台上、鏡頭往山谷看且是長焦', () => {
    const pose = binocularCameraPose(0);
    assert.ok(Math.abs(pose.position[1] - SHIRAKAWA_BINOCULAR_VIEW.eye.y) < 1e-9);
    assert.ok(pose.position[1] > SHIRAKAWA_OBSERVATORY.height, '目鏡要在平台上方的望遠鏡高度');
    assert.ok(pose.target[2] < pose.position[2] - 20, '長焦要看進 -z 的山谷聚落');
    assert.ok(pose.target[1] < pose.position[1], '鏡頭微微往下俯瞰莊川');
    assert.equal(pose.fov, SHIRAKAWA_BINOCULAR_VIEW.fov);
    assert.ok(pose.fov < 30, '視野角要收窄成長焦');
  });

  it('左右拖曳、方向鍵與角度夾制都走同一組純函式', () => {
    const center = binocularCameraPose(0);
    const right = binocularCameraPose(0.3);
    assert.ok(right.target[0] > center.target[0], 'pan 正值要往 +x 轉');
    assert.equal(clampBinocularPan(9), SHIRAKAWA_BINOCULAR_VIEW.panLimit);
    assert.equal(clampBinocularPan(-9), -SHIRAKAWA_BINOCULAR_VIEW.panLimit);
    // deltaX = 上一幀指標 x − 這一幀指標 x：往左拖是正值，鏡頭往右轉。
    assert.ok(binocularPanFromDrag(0, 120) > 0, '往左拖鏡頭要往右轉');
    assert.ok(binocularPanFromDrag(0, -120) < 0, '往右拖鏡頭要往左轉');
    assert.ok(Math.abs(binocularPanFromKeys(0, 1, 0.2) - SHIRAKAWA_BINOCULAR_VIEW.keySpeed * 0.2) < 1e-9);
  });

  it('點望遠鏡本體、走近感應圈與 HUD 按鈕都綁進賞景狀態', () => {
    const scene = read('src/components/islands/shirakawa/ShirakawaScene.tsx');
    assert.match(scene, /binocular=\{binocular\}/);
    assert.match(scene, /binocular && <ShirakawaBinocularCamera[\s\S]{0,120}pan=\{binocularPan\}/);
    assert.match(scene, /pitch=\{binocularPitch\}/);
    assert.match(scene, /zoom=\{binocularZoom\}/);
    const rig = read('src/components/islands/shirakawa/ShirakawaWalkRig.tsx');
    assert.match(rig, /if \(binocular\) \{\n      moving\.current = false;\n      return;\n    \}/);
    assert.match(scene, /shirakawaInteractionById\('a-binoculars'\)/);
    assert.match(scene, /onSelectBinoculars=\{approachBinoculars\}/);
    const field = read('src/components/islands/shirakawa/ShirakawaPropField.tsx');
    assert.match(field, /case 'binoculars':/);
    assert.match(field, /onSelectBinoculars\?\.\(\)/);
    // 浮層群組抽到 ShirakawaStageModals，兩支檔案合起來才是完整的接線。
    const page = read('src/components/islands/shirakawa/ShirakawaIslandPage.tsx')
      + read('src/components/islands/shirakawa/ShirakawaStageModals.tsx');
    assert.match(page, /if \(interaction\.id === 'a-binoculars'\)/);
    assert.match(page, /const binocular = useShirakawaBinocular\(\);/);
    assert.match(page, /binocular\.openBinoculars\(\)/);
    assert.match(page, /binocular=\{binocularOpen\}/);
    assert.match(page, /<ShirakawaBinocularOverlay/);
    assert.match(page, /onBinocularLook=\{binocular\.openBinoculars\}/);
    const hud = read('src/components/islands/shirakawa/ShirakawaHud.tsx');
    assert.match(hud, /copy\.binocularLook/);
  });

  it('浮層有雙圓暗角、拖曳／方向鍵環視與右上角結束鈕', () => {
    const overlay = read('src/components/islands/shirakawa/ShirakawaBinocularOverlay.tsx');
    assert.match(overlay, /shirakawa-binocular-mask/);
    assert.match(overlay, /shirakawa-binocular-lens is-left/);
    assert.match(overlay, /onPointerMove=\{move\}/);
    assert.match(overlay, /binocularPanFromDrag/);
    assert.match(overlay, /binocularPanFromKeys/);
    assert.match(overlay, /className="shirakawa-binocular-exit"/);
    const css = read('src/styles/shirakawa.css');
    assert.match(css, /\.shirakawa-binocular-mask \{[\s\S]{0,700}?mask-composite: intersect/);
    assert.match(css, /\.shirakawa-binocular-exit \{/);
  });

  it('望遠鏡賞景免費，不需投幣也能進場', () => {
    const copy = read('src/data/shirakawa/ui.ts');
    assert.equal(/binocularToast/.test(copy), false, '不得再出現投幣提示');
    assert.match(copy, /binocularLook: '望遠鏡賞景'/);
    const interactions = read('src/data/shirakawa/interactions.ts');
    assert.equal(/投幣/.test(interactions), false, '望遠鏡是免費體驗，不再需要投幣');
    assert.equal(hasChinese(SHIRAKAWA_VIEW_COPY.en.binocularExit), false);
    assert.equal(hasChinese(SHIRAKAWA_VIEW_COPY.en.binocularEntered), false);
  });
});

describe('任務 C：展望台木護欄與聚落雪山邊界碰撞', () => {
  it('展望台木護欄會把玩家擋在護欄外側，不會穿進白色欄杆', () => {
    const fences = shirakawaWalkObstacles('bus_observatory').filter((prop) => prop.kind === 'fence');
    assert.ok(fences.length >= 3, '展望台前緣的木護欄必須列入碰撞');
    const blocked = shirakawaResolveWalkPosition('bus_observatory', 0, -18.6, { x: 0, z: -16.5 });
    assert.ok(blocked.z >= -18.45 + SHIRAKAWA_PLAYER.radius - 1e-6, '玩家穿進了木護欄');
    assert.ok(blocked.z < -17.5, '玩家被推得太遠，護欄前沒有立足空間');
  });

  it('和田家聚落四周有可通行邊界，走不到雪山坡內部', () => {
    const bounds = shirakawaWalkBounds('wada_village');
    assert.ok(bounds, '和田家聚落必須登記可通行邊界');
    const north = shirakawaResolveWalkPosition('wada_village', 0, 40);
    const south = shirakawaResolveWalkPosition('wada_village', 0, -40);
    const east = shirakawaResolveWalkPosition('wada_village', 40, 0);
    const west = shirakawaResolveWalkPosition('wada_village', -40, 0);
    assert.ok(north.z <= bounds.maxZ - SHIRAKAWA_PLAYER.radius + 1e-9);
    assert.ok(south.z >= bounds.minZ + SHIRAKAWA_PLAYER.radius - 1e-9);
    assert.ok(east.x <= bounds.maxX - SHIRAKAWA_PLAYER.radius + 1e-9);
    assert.ok(west.x >= bounds.minX + SHIRAKAWA_PLAYER.radius - 1e-9);
    // 沿著邊界平行走仍然順暢（只夾住越界的那一軸）。
    const sliding = shirakawaResolveWalkPosition('wada_village', 4, 17);
    assert.ok(Math.abs(sliding.x - 4) < 1e-9, '貼著邊界走時不得被橫向黏住');
    assert.ok(Math.abs(sliding.z - (bounds.maxZ - SHIRAKAWA_PLAYER.radius)) < 1e-9);
  });

  it('村落內的下車點、站牌、村長攤位與家門都在邊界內，其他分區不受影響', () => {
    for (const [x, z] of [[0, 12.4], [3.2, 11.4], [-6.5, -10.85], [-3.3, -4], [-6.5, -8.8]]) {
      assert.equal(isInsideWalkBounds('wada_village', x, z), true, `(${x}, ${z}) 落在雪山坡上`);
    }
    assert.equal(shirakawaWalkBounds('bus_observatory'), null);
    assert.equal(shirakawaWalkBounds('deai_bridge'), null);
    assert.equal(isInsideWalkBounds('deai_bridge', 0, 20), true);
  });
});

describe('任務 E：語塊自由拖曳、中間插入與左右調換', () => {
  const scramble = shirakawaScramble('shirakawa-chief-6');
  assert.ok(scramble, 'shirakawa-chief-6 缺少語序積木');
  const solution = scramble.tiles.map((_, index) => shirakawaScrambleTileId(scramble.questionId, index));

  it('待選區積木可以直接插進作答區中間', () => {
    let state = createScrambleState(scramble, () => 0.37);
    state = pickScrambleTile(state, solution[0]);
    state = pickScrambleTile(state, solution[1]);
    state = insertScrambleTile(state, solution[2], 1);
    assert.deepEqual(state.answer, [solution[0], solution[2], solution[1]]);
    assert.equal(state.pool.includes(solution[2]), false);
    assert.equal(state.outcome, 'idle');
  });

  it('作答區內可以左右拖曳調換，也能拖回待選區', () => {
    let state = createScrambleState(scramble, () => 0.61);
    for (const id of solution) state = insertScrambleTile(state, id, 99);
    assert.deepEqual(state.answer, solution);
    const swapped = moveScrambleTile(state, 2, 0);
    assert.deepEqual(swapped.answer, [solution[2], solution[0], solution[1], ...solution.slice(3)]);
    const back = dropScrambleTileToPool(swapped, 1);
    assert.equal(back.answer.includes(solution[0]), false);
    assert.ok(back.pool.includes(solution[0]));
    const restored = insertScrambleTile(back, solution[0], 1);
    assert.deepEqual(restored.answer, [solution[2], solution[0], solution[1], ...solution.slice(3)]);
  });

  it('插入格位越界自動夾回，拼對後鎖住不再接受拖曳', () => {
    let state = createScrambleState(scramble, () => 0.12);
    state = insertScrambleTile(state, solution[0], 99);
    state = insertScrambleTile(state, solution[1], -5);
    assert.deepEqual(state.answer, [solution[1], solution[0]]);
    // 拖回再插回正解位置，就能拼出正解
    state = dropScrambleTileToPool(state, 0);
    state = insertScrambleTile(state, solution[1], 1);
    for (const id of solution.slice(2)) state = insertScrambleTile(state, id, 99);
    assert.deepEqual(state.answer, solution);
    const solved = submitScramble(state, scramble);
    assert.equal(solved.outcome, 'correct');
    assert.deepEqual(insertScrambleTile(solved, solution[0], 0), solved);
    assert.deepEqual(moveScrambleTile(solved, 0, 1), solved);
  });

  it('落點換算以積木中心點判斷，插在最前面與最後面都正確', () => {
    assert.equal(scrambleInsertIndex(10, [20, 60, 100]), 0);
    assert.equal(scrambleInsertIndex(30, [20, 60, 100]), 1);
    assert.equal(scrambleInsertIndex(70, [20, 60, 100]), 2);
    assert.equal(scrambleInsertIndex(200, [20, 60, 100]), 3);
    assert.equal(scrambleInsertIndex(50, []), 0);
  });

  it('拼圖畫面同時綁上拖曳與點擊，並顯示琥珀色插入指示線', () => {
    const board = read('src/components/islands/shirakawa/ShirakawaScrambleBoard.tsx');
    assert.match(board, /onPointerDown=\{startDrag\(tileId, 'pool', -1\)\}/);
    assert.match(board, /onPointerUp=\{endDrag\}/);
    assert.match(board, /insertScrambleTile/);
    assert.match(board, /moveScrambleTile/);
    assert.match(board, /scrambleInsertIndex/);
    assert.match(board, /className="shirakawa-scramble-insert"/);
    assert.match(board, /onClick=\{\(\) => pick\(tileId\)\}/, '原本的點擊快速放入必須保留');
    assert.match(board, /onClick=\{\(\) => putBack\(index\)\}/, '原本的點擊退回必須保留');
    assert.match(board, /viewCopy\.scrambleDragHint/);
    assert.match(KASETSU_CSS, /\.shirakawa-scramble-insert \{[\s\S]{0,240}?#d99a1f/);
    assert.match(KASETSU_CSS, /\.shirakawa-scramble-tile \{\n  touch-action: none;/);
    assert.equal(hasChinese(SHIRAKAWA_VIEW_COPY.en.scrambleDragHint), false);
  });
});

describe('任務 D：手機對話浮層改成半透明微縮懸浮視窗', () => {
  it('手機與矮視口都不滿版，左右露出 3D 場景', () => {
    assert.match(KASETSU_CSS, /\.keigo-frost-panel\.shirakawa-kasetsu-panel \{\n    width: min\(84vw, 640px\);\n    max-height: 80dvh;/);
    assert.match(KASETSU_CSS, /\.keigo-frost-panel\.shirakawa-kasetsu-panel \{\n    width: min\(80vw, 780px\);\n    max-height: 78dvh;/);
    assert.match(KEIGO_CSS, /\.keigo-frost-panel \{\n    gap: 5px;\n    width: min\(84vw, 640px\);\n    max-height: 80dvh;/);
  });

  it('磨砂和紙底色讓背後的 NPC 表情仍隱約可見', () => {
    assert.match(KASETSU_CSS, /rgba\(250, 245, 235, 0\.86\)/);
    assert.match(KASETSU_CSS, /backdrop-filter: blur\(8px\)/);
    assert.match(KEIGO_CSS, /rgba\(250, 245, 235, 0\.86\)/);
    assert.match(KEIGO_CSS, /backdrop-filter: blur\(8px\)/);
    // 遮罩層也放淡，否則 3D 雪夜場景還是被壓黑。
    assert.match(KEIGO_CSS, /\.keigo-frost-layer \{[\s\S]{0,220}?rgba\(20, 14, 9, 0\.34\)/);
  });
});
