import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import {
  MACHIYA_ROW,
  REVETMENT,
  RIVER_BANK,
  TEA_STREET,
  TEA_STREET_AIR_WALL_Z,
  TEA_STREET_BOARD_Z,
  TEA_STREET_STATIONS,
  TEA_STREET_TREES,
  clampTeaStreet,
  plantBox,
  resolveTeaStreetPosition,
} from '@/features/world/engine/teaStreetLayout';
import {
  TEA_STREET_BACKDROP,
  backdropBeyondWalkArea,
  backdropFadeRange,
  backdropLampZs,
  backdropMachiyaBox,
  backdropMachiyaUnits,
  backdropMistAt,
  backdropRevetmentBox,
} from '@/features/world/engine/teaStreetBackdrop';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('金澤茶街・攝影棚街道遠景延伸', () => {
  it('縮小版白橋已完全移除，街道盡頭不再有浮在水面的玩具橋', () => {
    assert.equal(existsSync(join(ROOT, 'src/features/world/engine/teaStreetBridge.ts')), false);
    assert.equal(existsSync(join(ROOT, 'src/components/world/tea-street/TeaStreetBridge.tsx')), false);
    const ground = read('src/components/world/tea-street/TeaStreetGround.tsx');
    assert.equal(/TeaStreetBridge|teaStreetBridge/.test(ground), false, '地面仍掛著舊石橋');
    assert.match(ground, /TeaStreetBackdrop/);
    const backdrop = read('src/components/world/tea-street/TeaStreetBackdrop.tsx');
    assert.equal(/archGeometry|torusGeometry/.test(backdrop), false, '遠景又長出一座拱橋');
  });

  it('町家、石板路與河堤整組往北再延伸 24m，從街道盡頭無縫接續', () => {
    assert.equal(TEA_STREET_BACKDROP.length, 24);
    assert.equal(TEA_STREET_BACKDROP.startZ, TEA_STREET.endZ);
    assert.equal(TEA_STREET_BACKDROP.endZ, TEA_STREET.endZ - 24);
    const units = backdropMachiyaUnits();
    assert.ok(units.length >= 4, '遠景町家棟數太少，延伸段會露出空景');
    // 棟與棟之間不留縫：相鄰中心距等於一個開間。
    for (let index = 1; index < units.length; index += 1) {
      const gap = units[index - 1].z - units[index].z;
      assert.ok(Math.abs(gap - MACHIYA_ROW.unitWidth) < 1e-9, '遠景町家出現棟距斷層');
    }
    assert.ok(units[0].z < TEA_STREET.endZ, '遠景第一棟仍在主街範圍內');
    assert.ok(units[units.length - 1].z > TEA_STREET_BACKDROP.endZ, '遠景沒有鋪到延伸段終點');
    // 立面線與主街完全相同，只往北長。
    const box = backdropMachiyaBox();
    assert.equal(box.minX, MACHIYA_ROW.facadeX);
    assert.equal(box.maxX, MACHIYA_ROW.backX);
    assert.ok(Math.abs(box.maxZ - TEA_STREET.endZ) < 1e-9);
    assert.ok(box.minZ <= TEA_STREET_BACKDROP.endZ);
  });

  it('石板路與矮河堤寬度、高度都與主街同一組數字', () => {
    const revetment = backdropRevetmentBox();
    assert.ok(Math.abs(revetment.minX - Math.min(REVETMENT.innerX, REVETMENT.outerX)) < 1e-9);
    assert.ok(Math.abs(revetment.maxX - Math.max(REVETMENT.innerX, REVETMENT.outerX)) < 1e-9);
    assert.ok(Math.abs(revetment.maxZ - TEA_STREET.endZ) < 1e-9);
    assert.ok(Math.abs(revetment.depth - TEA_STREET_BACKDROP.length) < 1e-9);
    assert.ok(revetment.minX > RIVER_BANK.maxX - 1e-9, '遠景河堤長到植栽帶外側去了');
    const lamps = backdropLampZs();
    assert.ok(lamps.length >= 2, '延伸段沒有復古鐵鑄街燈');
    for (const z of lamps) {
      assert.ok(z < TEA_STREET.endZ && z > TEA_STREET_BACKDROP.endZ, `街燈 ${z} 不在延伸段內`);
    }
    assert.ok(Math.abs(TEA_STREET_BACKDROP.pavingY - 0.024) < 1e-9);
  });

  it('空氣牆落在河岸佈告欄再往前 3m，玩家走不到遠景布景', () => {
    const board = TEA_STREET_STATIONS.find((station) => station.id === 'board');
    assert.ok(board);
    assert.equal(TEA_STREET_BOARD_Z, board.z);
    assert.equal(TEA_STREET_AIR_WALL_Z, board.z - 3);
    assert.equal(TEA_STREET.walkMinZ, TEA_STREET_AIR_WALL_Z);
    assert.equal(backdropBeyondWalkArea(), true);
    // 佈告欄本身仍在可走範圍內，玩家站得到互動位置。
    assert.ok(board.z > TEA_STREET.walkMinZ);
    const [px, pz] = resolveTeaStreetPosition(-1.45, board.z + 0.6);
    assert.ok(pz >= TEA_STREET.walkMinZ, '佈告欄前被空氣牆擋掉');
    assert.ok(px >= TEA_STREET.walkMinX && px <= TEA_STREET.walkMaxX);
    // 再往北走一步就被夾回空氣牆。
    const [nx, nz] = clampTeaStreet(0, TEA_STREET.endZ - 5);
    assert.equal(nz, TEA_STREET_AIR_WALL_Z);
    assert.ok(Math.abs(nx) <= TEA_STREET.walkMaxX);
  });

  it('山嵐霧氣由南往北漸濃，盡頭完全淡出', () => {
    assert.equal(backdropMistAt(TEA_STREET.endZ), 0);
    assert.equal(backdropMistAt(TEA_STREET_BACKDROP.endZ), 1);
    let previous = -1;
    for (let step = 0; step <= 12; step += 1) {
      const z = TEA_STREET.endZ + ((TEA_STREET_BACKDROP.endZ - TEA_STREET.endZ) * step) / 12;
      const mist = backdropMistAt(z);
      assert.ok(mist >= previous - 1e-9, '霧氣濃度必須單調變濃');
      assert.ok(mist >= 0 && mist <= 1);
      previous = mist;
    }
    const fade = backdropFadeRange();
    assert.ok(fade.near < TEA_STREET.endZ);
    assert.ok(fade.far < TEA_STREET_BACKDROP.endZ);
  });

  it('延伸段的植物與河岸綠地都不會被遠景町家吃掉', () => {
    const box = backdropMachiyaBox();
    for (const tree of TEA_STREET_TREES) {
      const canopy = plantBox(tree);
      const overlaps = canopy.minX < box.maxX && canopy.maxX > box.minX
        && canopy.minZ < box.maxZ && canopy.maxZ > box.minZ;
      assert.equal(overlaps, false, `樹 ${tree.z} 卡進遠景町家`);
    }
    assert.ok(TEA_STREET_BACKDROP.endZ < TEA_STREET.walkMinZ - 20, '遠景離空氣牆太近，會看出布景交界');
  });
});
