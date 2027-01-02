import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { islands } from '@/data/islands';
import { FUJI_TV, ODAIBA_BOARDWALK_BENCHES, ODAIBA_SEASIDE_PARK } from '@/data/world/odaibaLayout';
import type { Island } from '@/types';
import {
  ISLAND_SURFACE_Y,
  ODAIBA_BOARDWALK,
  ODAIBA_BRIDGE,
  ODAIBA_COVE,
  ODAIBA_LIBERTY,
  getOdaibaTerrainHeight,
  islandObstacles,
  odaibaBridgeCableY,
  resolveIslandSpots,
} from '@/components/world/islandLayout';
import {
  ODAIBA_BENCH_SAFE_GAP,
  odaibaBenchClearanceReport,
  odaibaBenchSurfaceY,
  odaibaStatueBaseRect,
  rectGap,
} from '@/features/world/engine/odaibaBoardwalkProps';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { fujiTvFrame, fujiTvParts } from '@/features/world/engine/odaibaFujiTvParts';
import {
  odaibaSeasidePortalBoardPose,
  odaibaSeasidePortalFrame,
  odaibaSeasidePortalParts,
  odaibaSeasidePortalRing,
  odaibaSeasidePortalTrigger,
} from '@/features/world/engine/odaibaSeasidePortal';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const ODAIBA_ISLAND = islands.find((island) => island.id === 'conjecture-island') as Island;
const ISLAND_RADIUS = ODAIBA_ISLAND.radius ?? 10.5;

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

type Entry = { color: string; box: THREE.Box3 };

function worldBoxes(parts: readonly PartGroup[]): Entry[] {
  const entries: Entry[] = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (box) entries.push({ color: group.material.color, box });
    }
  }
  return entries;
}

/** 離地量體必須黏在另一個實體量體上；完全孤立的量體就是懸空碎塊。 */
function floatingFragments(parts: readonly PartGroup[], groundedY = 0.02): Entry[] {
  const entries = worldBoxes(parts).filter((entry) => !entry.box.isEmpty());
  return entries.filter((entry) => {
    if (entry.box.min.y <= groundedY) return false;
    return !entries.some((other) => other !== entry && other.box.intersectsBox(entry.box));
  });
}

describe('東京都・台場（推測與傳聞島）：彩虹大橋內收、富士電視台重製、海濱公園入口', () => {
  it('彩虹大橋整座向島內前移，錨碇端與橋塔離島緣仍有安全距離', () => {
    const bridge = ODAIBA_BRIDGE;
    // 前移（Z 變大，更靠近前側視角）且錨碇端收進島內。
    assert.ok(bridge.z > -1.9, '彩虹大橋沒有往島內前移');
    // 第二波施工單：整座橋前移到入口灰色圓形廣場（半徑 3.3、中心 z=6.51）前緣附近，
    // 但護欄與廣場石圈仍留 ≥0.4m 淨距，玩家從廣場走上橋不會卡住。
    const plazaFrontZ = 6.51 - 3.3;
    const bridgeEdgeZ = bridge.z + bridge.halfWidth;
    assert.ok(bridge.z >= 1.2, '彩虹大橋沒有前移到入口廣場前緣');
    assert.ok(plazaFrontZ - bridgeEdgeZ >= 0.4 && plazaFrontZ - bridgeEdgeZ <= 2, '彩虹大橋離入口廣場太遠或已經壓到石圈上');
    // 南側護欄與富士電視台台階廣場前緣至少留 3m 草地（重整前只有 0.45m）。
    const fujiFrontZ = FUJI_TV.z + FUJI_TV.podium.halfDepth + FUJI_TV.steps.depth * FUJI_TV.steps.count;
    assert.ok(bridge.z - bridge.halfWidth - fujiFrontZ >= 3, '彩虹大橋仍貼著富士電視台');
    // 引道起點往右（＋X），橋下水池也跟著往前、往右平移。
    assert.ok(bridge.rampStartX >= 2.8, '引道沒有往右讓開入口廣場');
    assert.ok(ODAIBA_COVE.z > -3 && ODAIBA_COVE.x > 7.7, '橋下的灣岸水池沒有跟著橋一起前移');
    assert.ok(bridge.modelEndX < 10.35, '錨碇端仍頂在島緣');
    const anchorHalfDepth = bridge.halfWidth + 0.18;
    const anchorOuter = Math.hypot(bridge.modelEndX - 0.34 + 0.5, Math.abs(bridge.z) + anchorHalfDepth);
    assert.ok(anchorOuter <= ISLAND_RADIUS - 1.2, `錨碇端貼著島緣（${anchorOuter.toFixed(2)} / ${ISLAND_RADIUS}）`);
    for (const towerX of bridge.towers) {
      const reach = Math.hypot(towerX, bridge.z) + bridge.halfWidth + 0.2;
      assert.ok(reach <= ISLAND_RADIUS - 1.2, `橋塔貼著島緣（x=${towerX}）`);
      assert.ok(towerX > bridge.rampEndX && towerX < bridge.modelEndX, `橋塔落在橋面之外（x=${towerX}）`);
    }
    // 錨碇端不再壓在灣岸水面上。
    const coveGap = Math.hypot(bridge.modelEndX - 0.34 - ODAIBA_COVE.x, bridge.z - ODAIBA_COVE.z) - ODAIBA_COVE.sandRadius;
    assert.ok(coveGap > 0.5, `錨碇端壓在小海灣上（淨距 ${coveGap.toFixed(2)}）`);
    // 小海灣本身仍在島台之內。
    assert.ok(Math.hypot(ODAIBA_COVE.x, ODAIBA_COVE.z) + ODAIBA_COVE.sandRadius <= ISLAND_RADIUS, '小海灣超出島台');
  });

  it('橋面走面、引道高度與主纜全部跟著新座標走（造型保留、零懸空）', () => {
    const bridge = ODAIBA_BRIDGE;
    for (let x = bridge.rampEndX + 0.2; x < bridge.modelEndX; x += 0.4) {
      assert.equal(getOdaibaTerrainHeight(x, bridge.z), bridge.deckY, '橋面走面高度與橋面幾何不一致');
      const cable = odaibaBridgeCableY(x);
      assert.ok(cable >= bridge.deckY - 0.01, '主纜垂到橋面以下');
      assert.ok(cable <= bridge.towerTopY + 0.01, '主纜高過橋塔');
    }
    // 引道斜坡：起點貼地、終點與橋面同高。
    assert.equal(getOdaibaTerrainHeight(bridge.rampStartX, bridge.z), ISLAND_SURFACE_Y);
    assert.equal(getOdaibaTerrainHeight(bridge.rampEndX, bridge.z), bridge.deckY);
    // 纜線最高點落在兩座橋塔上。
    for (const towerX of bridge.towers) {
      assert.ok(odaibaBridgeCableY(towerX) > bridge.towerTopY - 0.05, '主纜沒有掛上橋塔');
    }
    // 碰撞箱跟著新座標：錨碇端與兩座橋塔都留有實體碰撞。
    const obstacles = islandObstacles(ODAIBA_ISLAND);
    for (const towerX of bridge.towers) {
      assert.ok(obstacles.some((obstacle) => Math.abs(obstacle.x - towerX) < 0.3 && Math.abs(obstacle.z - bridge.z) < 0.9), '橋塔沒有碰撞箱');
    }
    assert.ok(obstacles.some((obstacle) => Math.abs(obstacle.x - (bridge.modelEndX - 0.06)) < 0.4), '錨碇端沒有碰撞箱');
    // 彩虹大橋展望台打卡點移到新橋面右段。
    const spots = resolveIslandSpots(ODAIBA_ISLAND);
    const bridgeSpot = spots.find((spot) => spot.id === 'conjecture-spot-3')!;
    assert.ok(Math.abs(bridgeSpot.offset[0] - (bridge.towers[1] - 0.35)) < 1e-9);
    assert.equal(bridgeSpot.offset[1], bridge.z);
  });

  it('富士電視台重製：左右雙塔＋三層空中走廊＋球體展望室，由下往上實體相連', () => {
    const frame = fujiTvFrame();
    const parts = fujiTvParts();
    const [leftTower, rightTower] = frame.towers;
    // 左右對稱的雙塔。
    assert.ok(Math.abs(leftTower + rightTower) < 1e-9, '雙塔沒有左右對稱');
    assert.ok(Math.abs(leftTower - FUJI_TV.x) === Math.abs(rightTower - FUJI_TV.x));
    // 三層空中走廊跨越兩塔內側面。
    assert.equal(frame.corridorYs.length, 3, '空中走廊不是三層');
    const span = frame.corridorSpan;
    assert.ok(span > 1, '兩塔之間沒有可跨越的淨距');
    for (const y of frame.corridorYs) {
      assert.ok(y > frame.podiumTop && y < frame.sphereCenter[1], '空中走廊高度不合理');
    }
    // 球體展望室：高空、位於雙塔正中央、下緣被托環咬住。
    assert.ok(Math.abs(frame.sphereCenter[0] - FUJI_TV.x) < 1e-9, '球體不在雙塔中央');
    assert.ok(frame.sphereCenter[1] > frame.towerTop - 0.2, '球體沒有嵌在塔頂高度');
    assert.ok(frame.collarTop > frame.sphereBottom, '托環沒有咬住球體下緣（球體會懸空）');
    assert.ok(frame.collarBottom <= frame.corridorYs[2] + 1e-9, '托環沒有坐在最上層走廊上');
    // 球體赤道環形觀景窗帶。
    const band = parts.find((group) => group.material.color === FUJI_TV.colors.glass && group.poses.length === 1 && group.geometry.startsWith('cylinder'));
    assert.ok(band, '缺少球體赤道環形觀景窗帶');
    // 台階每階矮於 0.22（可踏），整座建築貼地。
    assert.ok(FUJI_TV.steps.height <= 0.22, '台階太高');
    const podiumBoxes = worldBoxes(parts).filter((entry) => entry.color === FUJI_TV.colors.podium || entry.color === FUJI_TV.colors.podiumEdge);
    assert.ok(podiumBoxes.some((entry) => entry.box.min.y <= 0.02), '台階廣場沒有貼地');
    // 銀白立面與玻璃帶都要有。
    const colors = new Set(parts.map((group) => group.material.color));
    for (const color of [FUJI_TV.colors.silver, FUJI_TV.colors.silverDark, FUJI_TV.colors.mullion, FUJI_TV.colors.glass, FUJI_TV.colors.sphere]) {
      assert.ok(colors.has(color), `富士電視台缺少 ${color}`);
    }
    assert.deepEqual(floatingFragments(parts).map((entry) => `${entry.color}@${entry.box.min.y.toFixed(2)}`), [], '富士電視台有懸空結構');
  });

  it('底座「FUJI TV／フジテレビ」門牌：支柱止於牌框下緣', () => {
    const frame = fujiTvFrame();
    assert.ok(frame.sign.postHeight <= FUJI_TV.sign.boardBottomY + 0.02, '門牌支柱穿出牌框');
    assert.ok(frame.sign.postHeight >= FUJI_TV.sign.boardBottomY - 0.02, '門牌牌面沒有支柱');
    // 門牌立在底座正面（＋Z）外側，不擋住台階。
    assert.ok(frame.sign.z > FUJI_TV.z + FUJI_TV.podium.halfDepth + FUJI_TV.steps.depth * FUJI_TV.steps.count, '門牌擋在台階上');
    assert.ok(FUJI_TV.sign.postSpan < FUJI_TV.sign.boardWidth, '牌框比兩根支柱還窄');
  });

  it('御台場海濱公園入口：自由女神像旁的雙柱拱門＋指示牌＋發光互動光圈', () => {
    const baseY = ODAIBA_BOARDWALK.y;
    const frame = odaibaSeasidePortalFrame(baseY);
    const parts = odaibaSeasidePortalParts({ baseY });
    // 兩個柱腳都真的踩在甲板上。
    assert.equal(frame.posts.length, 2);
    for (const post of frame.posts) {
      assert.ok(Math.abs(post.x - ODAIBA_BOARDWALK.x) <= ODAIBA_BOARDWALK.halfWidth, '拱門柱腳跑出甲板');
      assert.ok(Math.abs(post.z - ODAIBA_BOARDWALK.z) <= ODAIBA_BOARDWALK.halfDepth, '拱門柱腳跑出甲板');
    }
    // 緊鄰自由女神像。
    const statueGap = Math.hypot(ODAIBA_SEASIDE_PARK.x - ODAIBA_LIBERTY.x, ODAIBA_SEASIDE_PARK.z - ODAIBA_LIBERTY.z);
    assert.ok(statueGap <= 2.2, `入口離自由女神像太遠（${statueGap.toFixed(2)}）`);
    // 支柱頂端鎖在牌框下緣、橫樑咬住柱頂。
    assert.ok(frame.postTop <= frame.boardBottomY + 1e-9, '拱門支柱穿出指示牌');
    assert.ok(frame.postTop > frame.baseY + 1, '拱門太矮，玩家會撞到指示牌');
    assert.ok(frame.lintelY - frame.lintelHeight / 2 < frame.postTop, '橫樑沒有咬住柱頂');
    // 牌框與橫樑都掛在拱門上（不是斜插在地上）。
    const entries = worldBoxes(parts);
    const boards = entries.filter((entry) => entry.color === ODAIBA_SEASIDE_PARK.colors.board);
    assert.equal(boards.length, 1, '指示牌只有一塊');
    assert.ok(boards[0].box.min.y >= frame.baseY + 1, '指示牌掉到甲板上');
    // 光圈貼在甲板面上，且觸發半徑大於光圈半徑。
    const ring = odaibaSeasidePortalRing(baseY);
    const ringY = (ring.position as readonly number[])[1];
    assert.ok(ringY > baseY && ringY < baseY + 0.05, '光圈沒有貼在甲板上');
    assert.ok(ODAIBA_SEASIDE_PARK.triggerRadius > ODAIBA_SEASIDE_PARK.ringRadius, '觸發半徑小於光圈');
    assert.equal(odaibaSeasidePortalTrigger(ODAIBA_SEASIDE_PARK.x, ODAIBA_SEASIDE_PARK.z), true, '站在光圈中心沒有觸發');
    assert.equal(odaibaSeasidePortalTrigger(ODAIBA_SEASIDE_PARK.x + 3, ODAIBA_SEASIDE_PARK.z), false, '遠處也誤觸發入口');
    // 牌面貼圖位置在牌框正面，不與牌框共面。
    const boardPose = odaibaSeasidePortalBoardPose(baseY);
    assert.ok((boardPose.position as readonly number[])[1] > frame.baseY + 1);
    assert.deepEqual(floatingFragments(parts, baseY + 0.02).map((entry) => entry.color), [], '拱門有懸空構件');
  });

  it('入口指示牌的文字貼圖層外推 ≥0.02，不再出現鋸齒灰白閃爍破圖', () => {
    const frame = odaibaSeasidePortalFrame(ODAIBA_BOARDWALK.y);
    const boardFace = ODAIBA_SEASIDE_PARK.boardThickness / 2;
    // 文字平面：距牌框正面、距和紙牌面都必須 ≥0.02。
    assert.ok(frame.textZ - boardFace >= 0.02, `文字層只外推 ${(frame.textZ - boardFace).toFixed(3)}m`);
    const paperFace = frame.faceZ + 0.012 / 2;
    assert.ok(frame.textZ - paperFace >= 0.02, '文字平面與和紙牌面共面（會 Z-Fighting）');
    // 和紙牌面往牌框內咬 2mm，兩者不會共面。
    assert.ok(frame.faceZ - 0.012 / 2 < boardFace, '和紙牌面與牌框共面');
    const pose = odaibaSeasidePortalBoardPose(ODAIBA_BOARDWALK.y);
    const yaw = ODAIBA_SEASIDE_PARK.yaw;
    const normal = (pose.position as readonly number[])[0] * Math.sin(yaw) + (pose.position as readonly number[])[2] * Math.cos(yaw);
    const boardNormal = ODAIBA_SEASIDE_PARK.x * Math.sin(yaw) + ODAIBA_SEASIDE_PARK.z * Math.cos(yaw);
    assert.ok(Math.abs(normal - boardNormal - frame.textZ) < 1e-6, '文字牌面沒有放在外推後的平面上');
  });

  it('木棧道長椅與自由女神像石座、欄杆保持 ≥0.4m 淨距（零重疊穿模）', () => {
    const deck = ODAIBA_BOARDWALK;
    const statue = odaibaStatueBaseRect();
    // 石座本身仍然完整落在甲板上，長椅才不會被擠到欄杆外。
    assert.ok(statue.minX >= deck.x - deck.halfWidth, '石座超出甲板左緣');
    assert.ok(statue.maxZ <= deck.z + deck.halfDepth, '石座超出甲板前緣');
    const report = odaibaBenchClearanceReport(deck);
    assert.equal(report.length, ODAIBA_BOARDWALK_BENCHES.length, '長椅數量與尺寸表不一致');
    for (const entry of report) {
      assert.ok(
        entry.gap >= ODAIBA_BENCH_SAFE_GAP,
        `長椅 ${entry.id} 淨距不足（${entry.gap.toFixed(3)}m < ${ODAIBA_BENCH_SAFE_GAP}m）`,
      );
    }
    // 兩張長椅彼此不得重疊。
    assert.equal(rectGap(report[0].rect, report[1].rect) > 0, true, '兩張長椅互相穿模');
    // 長椅都必須站在甲板或入口廣場的地面上（不是浮在半空中）。
    for (const bench of ODAIBA_BOARDWALK_BENCHES) {
      const surfaceY = odaibaBenchSurfaceY(bench, deck.y, ISLAND_SURFACE_Y);
      assert.ok(
        surfaceY === deck.y || surfaceY === ISLAND_SURFACE_Y,
        `長椅 ${bench.id} 站在未知的高度`,
      );
    }
    // 場景真的讀同一份長椅尺寸表（不是另一組寫死的座標）。
    const landmark = read('src/components/world/scenes/landmarks/odaiba.tsx');
    assert.match(landmark, /ODAIBA_BOARDWALK_BENCHES\.map/, '場景沒有讀長椅尺寸表');
  });

  it('入口以中英／日文牌面呈現，英文版零中文殘留', () => {
    // 純觀光導覽標示「お台場海浜公園｜御台場公園入口」，不再出現工程字眼。
    assert.equal(ODAIBA_SEASIDE_PARK.label.ja, 'お台場海浜公園');
    assert.equal(ODAIBA_SEASIDE_PARK.label.zh, '御台場公園入口');
    assert.equal(ODAIBA_SEASIDE_PARK.label.en, 'Odaiba Marine Park Entrance');
    for (const text of [ODAIBA_SEASIDE_PARK.label.ja, ODAIBA_SEASIDE_PARK.label.zh, ODAIBA_SEASIDE_PARK.label.en]) {
      assert.doesNotMatch(text, /1:1|實境場景|real-scene|Real Scene/i, '入口牌仍留有工程字眼');
    }
    const sign = read('src/components/world/scenes/landmarks/odaibaSigns.tsx');
    assert.match(sign, /isEnglish \? PARK\.label\.en : PARK\.label\.zh/, '指示牌沒有跟著語系切換');
    // 註解可以寫中文，程式碼字串不行（英文版會殘留中文）。
    const code = sign.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(code, /[\u3400-\u9fff]/, '指示牌程式碼不得寫死中文（英文版會殘留）');
  });

  it('新增／修改的檔案都在 400 行以內，engine 與 data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaLayout.ts',
      'src/features/world/engine/odaibaFujiTvParts.ts',
      'src/features/world/engine/odaibaSeasidePortal.ts',
      'src/components/world/scenes/landmarks/odaiba.tsx',
      'src/components/world/scenes/landmarks/odaibaSigns.tsx',
      'src/tests/world/odaibaLandmark.test.ts',
    ]) {
      assert.ok(read(path).replace(/\n$/, '').split('\n').length <= 400, `${path} 超過 400 行`);
    }
    for (const path of [
      'src/data/world/odaibaLayout.ts',
      'src/features/world/engine/odaibaFujiTvParts.ts',
      'src/features/world/engine/odaibaSeasidePortal.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame|onClick/, `${path} 必須是純 TS`);
    }
  });
});
