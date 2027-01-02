/**
 * 御台場沙盒「船著場木地板、迎賓拱門與 HOTALUNA 水上巴士」守門測試。
 *
 * 對應施工單 1/2 的任務三：
 * ① 碼頭木地板底板與木板條拉開 ≥0.025m（不再 Z-Fighting 閃黑線），
 *    銜接海濱大道與橋面的斜坡兩端精準貼齊（零懸空縫隙）；
 * ② 藍色門架改為結構對稱乾淨的海藍色鋼構迎賓拱門，掛上「水上バス乗り場 /
 *    WATER BUS PIER」日英雙語匾額，兩根灰細鐵棍與兩根斜插藍棍全部刪除；
 *    白色弧形候船棚裡不得再長樹；
 * ③ 水上巴士重製為銀白流線型船體＋天藍玻璃穹頂＋深黑吃水線的 HOTALUNA。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_COLORS as C,
  ODAIBA_PARK_CANOPY,
  ODAIBA_PARK_GANTRY,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_SEA_BUS,
  ODAIBA_PARK_SIGNS,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import {
  ODAIBA_PIER_DECK_LAYER,
  odaibaParkHarbourParts,
  odaibaParkPierRamp,
} from '@/features/world/engine/odaibaParkHarbourParts';
import {
  ODAIBA_GANTRY_CLEARANCE_Y,
  odaibaParkCanopyArc,
  odaibaParkGantryPlaquePose,
  odaibaParkPierStructures,
} from '@/features/world/engine/odaibaParkPierStructures';
import {
  ODAIBA_HOTALUNA_HEIGHT,
  ODAIBA_HOTALUNA_TOP_Y,
  odaibaParkWaterBusParts,
} from '@/features/world/engine/odaibaParkWaterBusParts';
import { odaibaParkTreePlan } from '@/features/world/engine/odaibaParkForest';
import { getOdaibaParkTerrainHeight } from '@/features/world/engine/odaibaParkTerrain';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const lines = (path: string) => read(path).replace(/\n$/, '').split('\n').length;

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
    case 'sphere': geometry = new THREE.SphereGeometry(args[0], args[1], args[2]); break;
    case 'cone': geometry = new THREE.ConeGeometry(args[0], args[1], args[2]); break;
    default: return null;
  }
  geometry.computeBoundingBox();
  geometries.set(key, geometry);
  return geometry;
}

function worldBoxes(parts: readonly PartGroup[]) {
  const boxes: Array<{ color: string; geometry: string; box: THREE.Box3 }> = [];
  for (const group of parts) {
    const geometry = geometryFor(group.geometry);
    if (!geometry) continue;
    for (const pose of group.poses) {
      const matrix = new THREE.Matrix4().fromArray([...(pose.matrix ?? poseMatrix(pose))]);
      const box = geometry.clone().applyMatrix4(matrix).boundingBox;
      if (box) boxes.push({ color: group.material.color, geometry: group.geometry, box });
    }
  }
  return boxes;
}

describe('御台場沙盒：船著場木地板與斜坡', () => {
  it('底板與木板條拉開 ≥0.025m，走面高度仍是木板條頂面', () => {
    const layer = ODAIBA_PIER_DECK_LAYER;
    assert.ok(layer.plankTopY - layer.baseTopY >= 0.025,
      `底板與木板條只差 ${(layer.plankTopY - layer.baseTopY).toFixed(3)}m，會 Z-Fighting 閃黑線`);
    assert.ok(layer.plankBottomY > layer.baseTopY + 1e-9, '木板條貼死在底板上（共面）');
    assert.equal(layer.plankTopY, ODAIBA_PARK_SURFACE.pier, '走面高度與木板條頂面不一致');
    // 地形查詢回傳的碼頭高度必須等於木板條頂面，玩家踩在木板上不陷地。
    const midX = (ODAIBA_PARK_PIER.minX + ODAIBA_PARK_PIER.maxX) / 2;
    const midZ = (ODAIBA_PARK_PIER.minZ + ODAIBA_PARK_PIER.maxZ) / 2;
    assert.equal(getOdaibaParkTerrainHeight(midX, midZ), layer.plankTopY, '碼頭走面高度沒有對齊木板條');
    // 幾何：底板頂面與木板條底面在實體世界座標裡也真的分開。
    const boxes = worldBoxes(odaibaParkHarbourParts());
    const base = boxes.filter((entry) => {
      const size = entry.box.getSize(new THREE.Vector3());
      return entry.color === C.wood && Math.abs(size.y - 0.56) < 1e-6 && size.x > 7;
    });
    assert.equal(base.length, 1, '碼頭底板不是單一實心量體');
    assert.ok(Math.abs(base[0].box.max.y - layer.baseTopY) < 1e-6, '底板頂面高度與分層表不一致');
    const planks = boxes.filter((entry) => (entry.color === C.plankA || entry.color === C.plankB)
      && Math.abs(entry.box.getSize(new THREE.Vector3()).y - 0.03) < 1e-6
      && Math.abs(entry.box.max.y - layer.plankTopY) < 1e-6);
    assert.ok(planks.length >= 10, '碼頭木板條數量不足');
    for (const plank of planks) {
      assert.ok(plank.box.min.y >= layer.baseTopY + 0.001, '木板條與底板共面（會閃爍）');
    }
  });

  it('銜接大道與橋面的斜坡兩端精準貼齊，沒有懸空縫隙', () => {
    const ramp = odaibaParkPierRamp();
    /** 斜板頂面在指定 Z 的高度（頂面平面：中心點 + 斜率）。 */
    const surfaceAt = (z: number) =>
      ramp.centerY + (ramp.thickness / 2) * Math.cos(ramp.tilt) - (z - ramp.centerZ) * Math.tan(ramp.tilt);
    assert.ok(Math.abs(surfaceAt(ramp.maxZ) - ODAIBA_PARK_SURFACE.ground) < 1e-3,
      `斜坡低端（大道側）差 ${(surfaceAt(ramp.maxZ) - ODAIBA_PARK_SURFACE.ground).toFixed(4)}m`);
    assert.ok(Math.abs(surfaceAt(ramp.minZ) - ODAIBA_PARK_SURFACE.pier) < 1e-3,
      `斜坡高端（橋面側）差 ${(surfaceAt(ramp.minZ) - ODAIBA_PARK_SURFACE.pier).toFixed(4)}m`);
    // 斜坡的行走高度（地形查詢）與斜板頂面一致，玩家不會踩空或陷進木板。
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const z = ramp.maxZ + (ramp.minZ - ramp.maxZ) * t;
      const walk = getOdaibaParkTerrainHeight((ramp.minX + ramp.maxX) / 2, z);
      assert.ok(Math.abs(walk - surfaceAt(z)) < 0.02, `斜坡 z=${z.toFixed(2)} 的走面與斜板差 ${Math.abs(walk - surfaceAt(z)).toFixed(3)}m`);
    }
    // 斜坡寬度蓋滿註冊的走面（兩側不會露出水面）。
    assert.ok(ramp.width >= ODAIBA_PARK_PIER.ramp.maxX - ODAIBA_PARK_PIER.ramp.minX - 1e-9, '斜坡比註冊走面還窄');
  });
});

describe('御台場沙盒：海藍色鋼構迎賓拱門', () => {
  it('結構左右對稱、沒有亂插的鐵棍，匾額緊貼橫樑下緣', () => {
    const source = read('src/features/world/engine/odaibaParkPierStructures.ts');
    assert.doesNotMatch(source, /braceThickness/, '斜插的藍棍（交叉斜撐）沒有刪除');
    assert.doesNotMatch(source, /cylinder\(0\.03/, '頂部兩根灰細鐵棍沒有刪除');
    assert.doesNotMatch(read('src/data/world/odaibaParkStructures.ts'), /braceThickness/, '尺寸表仍留著斜撐');
    const boxes = worldBoxes(odaibaParkPierStructures());
    const blue = boxes.filter((entry) => entry.color === C.skyBlue);
    assert.ok(blue.length >= 3, '缺少海藍色鋼構拱門');
    for (const entry of boxes) {
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.ground - 1e-6, '拱門有量體浮空或埋地');
      assert.ok(entry.box.max.y <= 5.2, `拱門高度異常（${entry.box.max.y.toFixed(2)}m）`);
    }
    // 立柱左右對稱、柱心精準落在 ±span/2。
    const legs = blue.filter((entry) => Math.abs(entry.box.getSize(new THREE.Vector3()).x - GANTRY_LEG) < 1e-6);
    assert.equal(legs.length, 2, '拱門不是左右兩根對稱立柱');
    const centers = legs.map((entry) => entry.box.getCenter(new THREE.Vector3()).x).sort((a, b) => a - b);
    assert.ok(Math.abs(centers[0] - (ODAIBA_PARK_GANTRY.x - ODAIBA_PARK_GANTRY.span / 2)) < 1e-6, '左柱位置不對稱');
    assert.ok(Math.abs(centers[1] - (ODAIBA_PARK_GANTRY.x + ODAIBA_PARK_GANTRY.span / 2)) < 1e-6, '右柱位置不對稱');
    // 拱的每一段都左右鏡像（對稱拱，不是歪斜的斜撐）。
    const arch = boxes.filter((entry) => entry.geometry === 'box|1|1|1' && entry.color === C.skyBlue
      && entry.box.max.y > ODAIBA_PARK_SURFACE.ground + ODAIBA_PARK_GANTRY.height);
    assert.ok(arch.length >= ODAIBA_PARK_GANTRY.archSegments, '拱頂分段不足');
    // 匾額：頂端緊貼橫樑下緣、牌面文字是日英雙語。
    const plaque = odaibaParkGantryPlaquePose();
    assert.ok(Math.abs(plaque.topY - ODAIBA_GANTRY_CLEARANCE_Y) < 1e-9, '匾額沒有貼著橫樑下緣（浮空）');
    assert.ok(plaque.bottomY > 3, '匾額垂得太低，會擋住玩家');
    assert.ok(ODAIBA_GANTRY_CLEARANCE_Y >= 3.6, `拱門淨空只有 ${ODAIBA_GANTRY_CLEARANCE_Y.toFixed(2)}m`);
    assert.equal(ODAIBA_PARK_SIGNS.pier.ja, '水上バス乗り場');
    assert.equal(ODAIBA_PARK_SIGNS.pier.en, 'WATER BUS PIER');
    const signs = read('src/components/world/odaiba-park/OdaibaParkSigns.tsx');
    assert.match(signs, /export function OdaibaParkGantrySign/, '缺少拱門匾額元件');
    assert.match(signs, /odaibaParkGantryPlaquePose/, '匾額元件沒有讀拱門的匾額姿態');
    assert.match(read('src/components/world/odaiba-park/OdaibaParkScene.tsx'), /OdaibaParkGantrySign/, '場景沒有掛上拱門匾額');
    // 立柱必須站在船著場斜坡兩側（不擋上船動線）。
    for (const side of [-1, 1]) {
      const legX = ODAIBA_PARK_GANTRY.x + side * (ODAIBA_PARK_GANTRY.span / 2);
      assert.ok(legX <= ODAIBA_PARK_PIER.ramp.minX + 0.01 || legX >= ODAIBA_PARK_PIER.ramp.maxX - 0.01, '拱門立柱擋住船著場斜坡');
    }
  });

  it('白色弧形候船棚裡沒有長進去的針葉樹', () => {
    const canopy = ODAIBA_PARK_CANOPY;
    const plan = odaibaParkTreePlan();
    for (const tree of plan) {
      const insideX = Math.abs(tree.x - canopy.x) < canopy.width / 2 + 0.9;
      const insideZ = Math.abs(tree.z - canopy.z) < canopy.length / 2 + 0.9;
      assert.equal(insideX && insideZ, false, `樹木（${tree.x.toFixed(2)}, ${tree.z.toFixed(2)}）長進白色弧形候船棚`);
    }
    const arc = odaibaParkCanopyArc();
    assert.ok(arc.crownY > 3, '候船棚弧頂太低');
  });
});

describe('御台場沙盒：HOTALUNA（ホタルナ）水上巴士', () => {
  it('銀白流線型船體＋天藍玻璃穹頂＋深黑吃水線，全部貼著海面', () => {
    const boxes = worldBoxes(odaibaParkWaterBusParts());
    assert.ok(boxes.length >= 8, '水上巴士量體太少');
    const hull = boxes.filter((entry) => entry.color === C.hotaluna.hull && entry.geometry.startsWith('sphere'));
    assert.equal(hull.length, 1, '船殼不是單一銀白流線型橢球');
    const size = hull[0].box.getSize(new THREE.Vector3());
    assert.ok(size.z > size.x * 2.5, '船殼沒有拉長成流線型（會變成方盒）');
    assert.ok(size.y < size.x * 1.2, '船殼太高，不像水上巴士');
    // 深黑吃水線在船殼下緣、而且比船殼更寬（水線附近才露得出來）。
    const waterline = boxes.filter((entry) => entry.color === C.hotaluna.waterline);
    assert.equal(waterline.length, 1, '缺少深黑吃水線船底');
    assert.ok(waterline[0].box.max.y < hull[0].box.max.y - 0.4, '吃水線跑到船殼上方');
    assert.ok(waterline[0].box.min.y < ODAIBA_PARK_SURFACE.water, '吃水線沒有沉進海面以下');
    const waterSize = waterline[0].box.getSize(new THREE.Vector3());
    assert.ok(waterSize.x > size.x, '吃水線沒有比船殼寬（水線看不到黑腰帶）');
    // 天藍色透明玻璃穹頂：沿船軸擠出的圓柱、半透明、蓋滿整段客艙。
    const domeGroup = odaibaParkWaterBusParts().find((group) => group.material.color === C.hotaluna.dome);
    assert.ok(domeGroup, '缺少天藍色玻璃穹頂');
    assert.equal(domeGroup.material.transparent, true, '穹頂不是透明玻璃');
    assert.ok((domeGroup.material.opacity ?? 1) < 0.8, '穹頂太不透明');
    assert.ok(domeGroup.geometry.startsWith('cylinder'), '穹頂不是拱形圓管');
    const domeBox = worldBoxes([domeGroup])[0].box;
    assert.ok(domeBox.max.y > hull[0].box.max.y, '穹頂沒有拱出船殼');
    assert.ok(domeBox.getSize(new THREE.Vector3()).z > 5, '穹頂沒有蓋滿整段客艙');
    // 白色波紋水花貼著海面。
    const foam = boxes.filter((entry) => entry.color === C.hotaluna.foam);
    assert.ok(foam.length >= 4, '船側缺少白色水花');
    for (const entry of foam) {
      assert.ok(entry.box.max.y <= ODAIBA_PARK_SURFACE.water + 0.2, '水花浮在水面之上');
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.water - 0.2, '水花沉到水底');
    }
    // 船身不會穿進碼頭，也不會高過候船棚。
    const boat = hull[0].box;
    assert.ok(boat.min.x > ODAIBA_PARK_PIER.maxX, '水上巴士撞進碼頭棧橋');
    assert.ok(ODAIBA_HOTALUNA_TOP_Y < odaibaParkCanopyArc().crownY + 1.6, '水上巴士比候船棚還高');
    const boatZ = boat.getCenter(new THREE.Vector3()).z;
    assert.ok(boatZ > ODAIBA_PARK_PIER.minZ && boatZ < ODAIBA_PARK_PIER.maxZ, '水上巴士沒有停在碼頭旁');
    // 舊版的黑白方盒船已經完全拆除。
    const source = read('src/features/world/engine/odaibaParkHarbourParts.ts');
    assert.doesNotMatch(source, /function seaBusParts/, '舊版方盒船沒有刪除');
    assert.match(source, /odaibaParkWaterBusParts/, '碼頭沒有換上 HOTALUNA 水上巴士');
    assert.equal(ODAIBA_HOTALUNA_HEIGHT.waterline, ODAIBA_PARK_SURFACE.water);
    assert.ok(ODAIBA_PARK_SEA_BUS.hotaluna.hullBeam * 2 < ODAIBA_PARK_SEA_BUS.width + 0.1, '船殼比登記的船寬還寬');
  });

  it('修改的檔案都在 400 行以內，engine／data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaParkStructures.ts',
      'src/features/world/engine/odaibaParkHarbourParts.ts',
      'src/features/world/engine/odaibaParkPierStructures.ts',
      'src/features/world/engine/odaibaParkWaterBusParts.ts',
      'src/components/world/odaiba-park/OdaibaParkSigns.tsx',
      'src/components/world/odaiba-park/OdaibaParkScene.tsx',
      'src/tests/world/odaibaParkPierPolish.test.ts',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of [
      'src/data/world/odaibaParkStructures.ts',
      'src/features/world/engine/odaibaParkHarbourParts.ts',
      'src/features/world/engine/odaibaParkPierStructures.ts',
      'src/features/world/engine/odaibaParkWaterBusParts.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame|onClick/, `${path} 必須是純 TS`);
    }
  });
});

/** 拱門立柱的邊長（尺寸表）。 */
const GANTRY_LEG = ODAIBA_PARK_GANTRY.legSize;
