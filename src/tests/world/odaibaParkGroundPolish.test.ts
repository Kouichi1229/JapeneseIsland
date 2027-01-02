/**
 * 御台場沙盒「地坪陸地無縫化、海岸沙灘延伸、露台轉角護欄、沙灘躺椅」守門測試。
 *
 * 對應施工單 1/2 的任務一與任務二：
 * ① 南側電車（ゆりかもめ）高架軌道與橋墩 100% 坐在實心陸地上，零水藍色穿幫；
 * ② 往台場公園砲台方向的草地是**單一無縫實心多邊形**，沒有條紋與三角形破洞；
 * ③ 自由女神露台東側轉角（石階頂端左側）的護欄完整閉合；
 * ④ 金色沙灘延伸到女神像正前方、礁岩點綴在沙灘西端水際線；
 * ⑤ 沙灘躺椅四腳深嵌沙面、椅墊貼齊木框、斜靠背與椅墊後緣物理鉸接。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_BACK,
  ODAIBA_PARK_CITY_APRON,
  ODAIBA_PARK_LAND,
  ODAIBA_PARK_LAND_TOP_Y,
  ODAIBA_PARK_LOUNGER,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_REEF,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SOUTH_EDGE_Z,
  ODAIBA_PARK_SURFACE,
} from '@/data/world/odaibaParkLayout';
import { ODAIBA_PARK_TRUNK } from '@/data/world/odaibaParkRoads';
import { ODAIBA_PARK_SKYWALK as SKY, ODAIBA_PARK_TERRACE as TERR } from '@/data/world/odaibaParkWestLayout';
import { poseMatrix, type PartGroup } from '@/features/world/engine/districtParts';
import { odaibaParkBeachParts } from '@/features/world/engine/odaibaParkBeachParts';
import { odaibaParkLoungers } from '@/features/world/engine/odaibaParkBeachFurniture';
import { odaibaParkRailingAudit } from '@/features/world/engine/odaibaParkRailing';
import { odaibaParkRoadAudit } from '@/features/world/engine/odaibaParkRoads';
import { odaibaParkSkywalkAudit, skywalkAccessRamp, skywalkAccessStairs, skywalkRailingRuns } from '@/features/world/engine/odaibaParkSkywalkPlan';
import {
  getOdaibaParkTerrainHeight,
  odaibaParkBeachHeight,
  odaibaParkLandPieces,
  odaibaParkOnLand,
  odaibaParkShoreZ,
} from '@/features/world/engine/odaibaParkTerrain';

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

describe('御台場沙盒：南側陸地與沙灘後方草地無縫化', () => {
  it('ゆりかもめ高架軌道、橋墩與外環道路 100% 坐在實心陸地上', () => {
    assert.deepEqual(odaibaParkRoadAudit(), [], '路網稽核未通過');
    // 電車廊道（z＝21.2）與城市地基一路往南到 z＝26，中央那一段也必須有陸地。
    for (let x = -92; x <= 96; x += 2) {
      assert.equal(odaibaParkOnLand(x, 21.2), true, `電車廊道在 x=${x} 下方沒有陸地（會露出水藍色海面）`);
    }
    for (const x of [-50, -30, -16, 0, 20, 44]) {
      assert.equal(odaibaParkOnLand(x, 24), true, `x=${x} 的南側街區後方沒有實心陸地`);
    }
    for (const [minX, maxX, , maxZ] of ODAIBA_PARK_LAND) {
      assert.ok(maxZ >= 24, `陸地鋪面（${minX}～${maxX}）只鋪到 z=${maxZ}，蓋不住電車廊道`);
    }
    assert.ok(ODAIBA_PARK_CITY_APRON.minZ <= 20.4 && ODAIBA_PARK_CITY_APRON.maxZ >= 24,
      '城市柏油地基沒有覆蓋外環道路與電車橋墩');
    // 城市地基頂面與草地拉開 ≥0.015（防 Z-Fighting），又低於外環道路下緣。
    assert.ok(ODAIBA_PARK_CITY_APRON.topY - ODAIBA_PARK_SURFACE.ground >= 0.015, '城市地基與草地層差不足');
    assert.ok(ODAIBA_PARK_CITY_APRON.topY < 0.02, '城市地基高過外環道路下緣');
    // 陸地量體全部是實心、頂面高於海面 ≥0.08。
    for (const piece of odaibaParkLandPieces()) {
      assert.ok(piece.maxZ - piece.minZ > 0.5 && piece.maxX - piece.minX > 5, '陸地量體尺寸異常');
    }
    assert.ok(ODAIBA_PARK_SURFACE.ground - ODAIBA_PARK_SURFACE.water >= 0.08, '陸地離海面太近');
  });

  it('沙灘後方的草地是單一無縫實心多邊形，沒有任何旋轉分段', () => {
    const back = ODAIBA_PARK_BEACH_BACK;
    assert.ok(back.minX <= ODAIBA_PARK_BEACH.minX - 1.5 + 1e-9, '草地沒有往西咬進鄰接陸地 1.5m');
    assert.ok(back.maxX >= ODAIBA_PARK_BEACH.maxX + 1.5 - 1e-9, '草地沒有往東咬進鄰接陸地 1.5m');
    assert.equal(back.maxZ, ODAIBA_PARK_SOUTH_EDGE_Z, '草地沒有鋪到陸地南緣');
    assert.ok(back.topY - ODAIBA_PARK_SURFACE.water >= 0.08, '草地頂面離海面不足 0.08m');
    assert.ok(back.thickness >= 0.8, '草地量體太薄，稱不上實心地基');
    // 草地多邊形往兩側各疊進鄰接陸地 ≥1.5m，而且比陸地高 2cm（分層 ≥0.015 不共面閃爍）。
    const west = ODAIBA_PARK_LAND[0];
    const east = ODAIBA_PARK_LAND[1];
    assert.ok(back.minX <= west[1] - 1.5 + 1e-9, '草地沒有疊進西側陸地 1.5m');
    assert.ok(back.maxX >= east[0] + 1.5 - 1e-9, '草地沒有疊進東側陸地 1.5m');
    assert.ok(back.topY - ODAIBA_PARK_LAND_TOP_Y >= 0.015, '草地與陸地鋪面層差不足（會 Z-Fighting）');
    assert.ok(Math.abs(ODAIBA_PARK_LAND_TOP_Y - (ODAIBA_PARK_SURFACE.ground - 0.02)) < 1e-9, '陸地鋪面高度偏離設計值');
    assert.ok(ODAIBA_PARK_LAND_TOP_Y > ODAIBA_PARK_SURFACE.water, '陸地鋪面沉到海面以下');
    const pieces = [
      ...ODAIBA_PARK_LAND.map(([minX, maxX, minZ, maxZ]) => ({ id: 'land', minX, maxX, minZ, maxZ, topY: ODAIBA_PARK_LAND_TOP_Y })),
      { id: 'beachBack', minX: back.minX, maxX: back.maxX, minZ: back.minZ, maxZ: back.maxZ, topY: back.topY },
      { id: 'apron', minX: ODAIBA_PARK_CITY_APRON.minX, maxX: ODAIBA_PARK_CITY_APRON.maxX, minZ: ODAIBA_PARK_CITY_APRON.minZ, maxZ: ODAIBA_PARK_CITY_APRON.maxZ, topY: ODAIBA_PARK_CITY_APRON.topY },
    ];
    for (let a = 0; a < pieces.length; a += 1) {
      for (let b = a + 1; b < pieces.length; b += 1) {
        const first = pieces[a];
        const second = pieces[b];
        const overlap = first.minX < second.maxX && first.maxX > second.minX
          && first.minZ < second.maxZ && first.maxZ > second.minZ;
        if (!overlap) continue;
        assert.ok(Math.abs(first.topY - second.topY) >= 0.015,
          `${first.id} 與 ${second.id} 的頂面共面重疊（會 Z-Fighting 閃爍）`);
      }
    }
    // 整片陸地（草地 + 左右陸地）從沙灘內陸側一路到南緣都不得漏水。
    for (let x = back.minX; x <= back.maxX; x += 1) {
      for (let z = back.minZ; z <= back.maxZ; z += 1) {
        assert.equal(odaibaParkOnLand(x, z), true, `草地（${x}, ${z}）破了洞`);
      }
    }
    // 地面元件只畫「一片」草地多邊形，不得再有逐段旋轉的長條箱體。
    const ground = read('src/components/world/odaiba-park/OdaibaParkGround.tsx');
    assert.match(ground, /ODAIBA_PARK_BEACH_BACK/, '地面沒有讀無縫草地多邊形');
    assert.doesNotMatch(ground, /beachBack\.map|segments/, '草地仍然被切成多段（會出現條紋與三角形破洞）');
    assert.doesNotMatch(ground, /rotation=\{\[0, .*yaw/, '草地量體還在旋轉（會撐出 V 形縫隙）');
  });

  it('沙面整片收在草地量體之下：接縫沒有沙色細邊、也不會共面閃爍', () => {
    const sand = worldBoxes(odaibaParkBeachParts()).filter((entry) => entry.color === '#E4D2A4');
    assert.ok(sand.length >= ODAIBA_PARK_BEACH.segments, `沙灘幾何段數不足（${sand.length}）`);
    for (const entry of sand) {
      assert.ok(entry.box.max.y <= ODAIBA_PARK_SURFACE.ground - 0.015 + 1e-9,
        `沙面浮到草地高度（${entry.box.max.y.toFixed(3)}），接縫會冒出沙色細邊`);
      assert.ok(entry.box.min.y >= ODAIBA_PARK_SURFACE.beach - 0.16, '沙面沉到海面以下');
    }
    // 沙面內陸緣必須咬進草地量體（重疊 ≥0.3m），傾斜的沙段不會在接縫處開天窗。
    for (let x = ODAIBA_PARK_BEACH.minX + 1; x < ODAIBA_PARK_BEACH.maxX; x += 3) {
      const height = odaibaParkBeachHeight(x, ODAIBA_PARK_BEACH.inlandZ);
      assert.ok(height !== null && Math.abs(height - ODAIBA_PARK_SURFACE.ground) < 1e-9, '沙面沒有爬回步道高度');
    }
  });
});

describe('御台場沙盒：露台轉角護欄與金色沙灘西延', () => {
  it('自由女神露台東側（石階頂端左側轉角）的護欄完整閉合', () => {
    assert.deepEqual(odaibaParkRailingAudit(), [], '護欄稽核未通過');
    assert.deepEqual(odaibaParkSkywalkAudit(), [], 'Sky Walk 稽核未通過');
    const stairs = skywalkAccessStairs();
    const ramp = skywalkAccessRamp();
    const north = SKY.centerZ - SKY.width / 2;
    const flat = skywalkRailingRuns().filter((run) => Math.abs(run.toY - run.fromY) < 1e-9);
    /** 露台東緣（x＝TERR.maxX）上的扶手線段在 Z 軸覆蓋到哪裡。 */
    const eastRuns = flat.filter((run) => Math.abs(run.from[0] - TERR.maxX) < 1e-9 && Math.abs(run.to[0] - TERR.maxX) < 1e-9);
    const covered = (z: number) => eastRuns.some((run) => {
      const low = Math.min(run.from[1], run.to[1]);
      const high = Math.max(run.from[1], run.to[1]);
      return z >= low - 1e-9 && z <= high + 1e-9;
    });
    // 石階南緣 → 長廊北緣這一段（天井正上緣）必須有護欄，玩家不會卡在缺口。
    assert.ok(north - stairs.maxZ > 1.5, '露台東側轉角太窄，測試前提不成立');
    for (let z = stairs.maxZ; z <= north + 1e-9; z += 0.1) {
      assert.equal(covered(z), true, `露台東側轉角 z=${z.toFixed(2)} 少了護欄`);
    }
    // 露台北緣 → 緩坡北緣的小轉角也要收邊。
    for (let z = TERR.minZ; z <= ramp.minZ + 1e-9; z += 0.05) {
      assert.equal(covered(z), true, `露台東側靠海轉角 z=${z.toFixed(2)} 少了護欄`);
    }
    // 石階與緩坡的開口仍然保持暢通（玩家走得下去）。
    assert.equal(covered((stairs.minZ + stairs.maxZ) / 2), false, '石階口被護欄封住');
    assert.equal(covered((ramp.minZ + ramp.maxZ) / 2), false, '緩坡口被護欄封住');
  });

  it('金色沙灘從自由女神像正前方一路鋪到東北防波堤，礁岩點綴在沙灘西端水際線', () => {
    assert.ok(ODAIBA_PARK_BEACH.minX <= -48.4, '沙灘沒有覆蓋女神像正前方');
    assert.ok(ODAIBA_PARK_BEACH.maxX >= 44, '沙灘沒有連到東北側防波堤');
    for (const x of [-47.4, -40, -20, 0, 20, 40]) {
      const depth = ODAIBA_PARK_BEACH.inlandZ - odaibaParkShoreZ(x);
      assert.ok(depth > 0.4, `x=${x} 沒有沙面（縱深 ${depth.toFixed(2)}m）`);
      const height = odaibaParkBeachHeight(x, odaibaParkShoreZ(x) + depth / 2);
      assert.ok(height !== null && height <= ODAIBA_PARK_SURFACE.ground, `x=${x} 的沙面高度沒有註冊`);
    }
    // 玩家從海濱大道走下去踩沙：一路到水際線才被隱形邊界擋住。
    const walkDown = (x: number) => {
      let previous: readonly [number, number] = [x, ODAIBA_PARK_BEACH.inlandZ - 0.3];
      let y = getOdaibaParkTerrainHeight(previous[0], previous[1]);
      for (let step = 0; step < 80; step += 1) {
        previous = [previous[0], previous[1] - 0.1];
        y = getOdaibaParkTerrainHeight(previous[0], previous[1], y);
        if (previous[1] <= odaibaParkShoreZ(x) + 0.4) break;
      }
      return previous[1];
    };
    for (const x of [-47.4, 10, 34]) {
      assert.ok(walkDown(x) <= odaibaParkShoreZ(x) + 0.5, `玩家在 x=${x} 走不下沙灘`);
    }
    // 磯浜礁岩：全部落在沙灘西端、緊貼水際線，而且真的突出水面。
    for (const [x, z, , height] of ODAIBA_PARK_REEF) {
      assert.ok(x < -40, `礁岩（${x}, ${z}）不在沙灘西端`);
      assert.ok(Math.abs(z - odaibaParkShoreZ(x)) <= 1.2, `礁岩（${x}, ${z}）沒有貼著水際線`);
      assert.ok(ODAIBA_PARK_SURFACE.water + height * 0.32 > ODAIBA_PARK_SURFACE.water, '礁岩沉在水裡');
    }
    // 沙灘整片落在陸地鋪面之外（陸地不得壓在沙面上）。
    for (const [minX, maxX] of ODAIBA_PARK_LAND) {
      assert.equal(minX < ODAIBA_PARK_BEACH.maxX && maxX > ODAIBA_PARK_BEACH.minX, false, '陸地鋪面壓在沙灘上');
    }
  });
});

describe('御台場沙盒：沙灘躺椅落地與靠背鉸接', () => {
  it('四支椅腳深嵌沙面、椅墊貼齊木框、斜靠背與椅墊後緣零縫隙', () => {
    const loungers = odaibaParkLoungers();
    assert.ok(loungers.length >= 4, '沙灘躺椅太少');
    for (const lounger of loungers) {
      assert.equal(lounger.legs.length, 4, '躺椅不是四支椅腳');
      for (const leg of lounger.legs) {
        assert.ok(leg.bottomY <= leg.groundY - 0.02 + 1e-9,
          `椅腳（${leg.x.toFixed(2)}, ${leg.z.toFixed(2)}）浮空（底部 ${leg.bottomY.toFixed(3)} / 沙面 ${leg.groundY.toFixed(3)}）`);
        assert.ok(leg.topY >= lounger.frameTopY - 1e-9, '椅腳沒有咬進木框');
      }
      // 椅墊底面與木框頂面完全重合（沒有縫、也不是兩片浮空的板）。
      assert.ok(Math.abs(lounger.cushion.bottomY - lounger.frameTopY) < 1e-9, '椅墊沒有貼齊木框頂面');
      // 斜靠背下緣落在椅墊頂面、並往內咬 2cm：物理鉸接、零縫隙。
      assert.ok(Math.abs(lounger.backrest.hingeY - (lounger.cushion.bottomY + ODAIBA_PARK_LOUNGER.cushionThickness - 0.01)) < 1e-9,
        '靠背鉸點不在椅墊頂面');
      assert.ok(lounger.backrest.hingeZ <= lounger.cushion.rearZ + 1e-9 && lounger.backrest.hingeZ >= lounger.cushion.rearZ - 0.05,
        '靠背下緣沒有接在椅墊後緣');
      assert.ok(lounger.backrest.tilt < -0.4, '靠背沒有後傾');
      // 靠背中心確實沿著鉸點往後上方長。
      assert.ok(lounger.backrest.centerY > lounger.backrest.hingeY, '靠背沒有往上長');
      assert.ok(lounger.backrest.centerZ > lounger.backrest.hingeZ, '靠背沒有往內陸傾');
      // 整組躺椅落在沙面上（不是擺在草地或海裡）。
      assert.ok(lounger.groundY <= ODAIBA_PARK_SURFACE.ground + 1e-9 && lounger.groundY >= ODAIBA_PARK_SURFACE.beach - 1e-9,
        `躺椅（${lounger.x}, ${lounger.z}）不在沙面上`);
      assert.ok(lounger.parasol.baseY < lounger.parasol.canopyY - 1.5, '海灘傘高度異常');
      assert.ok(lounger.parasol.z < ODAIBA_PARK_BEACH.inlandZ, '海灘傘插到步道上');
    }
    // 躺椅與海灘傘全部在海濱大道（主幹道）之外，不會擋住通行。
    for (const lounger of loungers) {
      assert.ok(lounger.z < ODAIBA_PARK_TRUNK.z - ODAIBA_PARK_TRUNK.width / 2, '躺椅壓到海濱大道');
      assert.ok(lounger.x > ODAIBA_PARK_BEACH.minX && lounger.x < ODAIBA_PARK_BEACH.maxX, '躺椅跑出沙灘範圍');
      assert.ok(lounger.x < ODAIBA_PARK_PIER.minX || lounger.x > ODAIBA_PARK_PIER.maxX, '躺椅擋住船著場');
    }
  });

  it('修改的檔案都在 400 行以內，engine／data 維持純 TS', () => {
    for (const path of [
      'src/data/world/odaibaParkCoastLayout.ts',
      'src/data/world/odaibaParkLayout.ts',
      'src/features/world/engine/odaibaParkBeachParts.ts',
      'src/features/world/engine/odaibaParkBeachFurniture.ts',
      'src/features/world/engine/odaibaParkTerrain.ts',
      'src/features/world/engine/odaibaParkRoads.ts',
      'src/features/world/engine/odaibaParkSkywalkPlan.ts',
      'src/components/world/odaiba-park/OdaibaParkGround.tsx',
      'src/tests/world/odaibaParkGroundPolish.test.ts',
    ]) {
      assert.ok(lines(path) <= 400, `${path} 超過 400 行（${lines(path)} 行）`);
    }
    for (const path of [
      'src/data/world/odaibaParkCoastLayout.ts',
      'src/features/world/engine/odaibaParkBeachParts.ts',
      'src/features/world/engine/odaibaParkBeachFurniture.ts',
      'src/features/world/engine/odaibaParkTerrain.ts',
    ]) {
      assert.doesNotMatch(read(path), /from 'three'|from 'react'|@react-three|useFrame|onClick/, `${path} 必須是純 TS`);
    }
    assert.ok(ODAIBA_PARK_SHORE_Z < ODAIBA_PARK_BEACH.inlandZ, '岸線基準與沙灘內陸側的相對位置錯誤');
  });
});
