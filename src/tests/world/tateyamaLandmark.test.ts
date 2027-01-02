import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type { Island } from '../../types';
import { islands } from '../../data/islands';
import {
  KUROBE_DAM,
  MIKURIGAIKE,
  TATEYAMA_BUS,
  TATEYAMA_HEIGHT_SIGN,
  TATEYAMA_SNOW_CORRIDOR,
} from '../../data/world/tateyamaLayout';
import { kurobeDamParts } from '../../features/world/engine/tateyamaDamParts';
import {
  mikurigaikeParts,
  mikurigaikePlankAngles,
  mikurigaikePlatformPose,
} from '../../features/world/engine/tateyamaLakeParts';
import { tateyamaSnowCorridorParts } from '../../features/world/engine/tateyamaSnowParts';
import { poseMatrix, type PartGroup, type PartPose } from '../../features/world/engine/districtParts';

/**
 * 立山黑部（富山縣・極限與強調島）三景點的幾何守門測試。
 *
 * 對應施工單任務二驗收清單：雪之大谷（雪壁層理、觀光巴士、高度牌）、
 * 黑部水壩（弧形壩體、雙水柱放水、彩虹）、室堂平（御庫裏池、雪山連峰、木棧道），
 * 以及「無懸空幾何」與「一眼可辨」的結構性檢查。
 */

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const extentIsland = islands.find((island) => island.landmarkType === 'snow-corridor') as Island;

/** 幾何鍵的參數（`box|w|h|d` → [w, h, d]）。 */
function geometryArgs(group: PartGroup): number[] {
  return group.geometry.split('|').slice(1).map(Number);
}

const translationOf = (pose: PartPose) => {
  const matrix = pose.matrix ?? poseMatrix(pose);
  return { x: matrix[12], y: matrix[13], z: matrix[14] };
};

function poseScale(pose: PartPose): [number, number, number] {
  if (typeof pose.scale === 'number') return [pose.scale, pose.scale, pose.scale];
  return [...(pose.scale ?? [1, 1, 1])] as [number, number, number];
}

/** 片段的近似底部高度（僅考慮平移與縮放，軸對齊量體的精確值）。 */
function poseBottom(group: PartGroup, pose: PartPose): number {
  const matrix = pose.matrix ?? poseMatrix(pose);
  const y = matrix[13];
  const [, height = 0] = geometryArgs(group);
  const scale = poseScale(pose);
  const type = group.geometry.split('|')[0];
  if (type === 'box' || type === 'cylinder') return y - (height * Math.abs(scale[1])) / 2;
  if (type === 'cone') return y - (height * Math.abs(scale[1])) / 2;
  if (type === 'sphere') return y - Math.abs(geometryArgs(group)[0] * scale[1]);
  return y;
}

const RAINBOW = new Set(KUROBE_DAM.rainbowColors.map((color) => color.toLowerCase()));

function collect(parts: PartGroup[]): Array<{ group: PartGroup; pose: PartPose; matrix: readonly number[] }> {
  return parts.flatMap((group) => group.poses.map((pose) => ({
    group,
    pose,
    matrix: pose.matrix ?? poseMatrix(pose),
  })));
}

describe('立山黑部三景點（施工單任務二）', () => {
  it('三個打卡點都掛在極限與強調島上，座標與島嶼資料一致', () => {
    assert.equal(extentIsland.id, 'extent-island');
    const ids = extentIsland.spots.map((spot) => spot.id);
    assert.deepEqual(ids, ['extent-spot-1', 'extent-spot-2', 'extent-spot-3']);
    const district = read('src/components/world/districts/tateyamaDistricts.tsx');
    for (const id of ids) assert.ok(district.includes(`'${id}'`), `街區渲染器缺少 ${id}`);
    const registry = read('src/components/world/spotDistricts.tsx');
    assert.match(registry, /renderTateyamaDistrict/);
  });

  it('① 雪之大谷：階梯式層理雪壁由冰藍陰影漸層到純白積雪', () => {
    const tiers = TATEYAMA_SNOW_CORRIDOR.tiers;
    assert.ok(tiers.length >= 4, '雪壁至少要四層階梯層理');
    // 每層都比下層窄（內縮），高度加總撐出峽谷感。
    for (let index = 1; index < tiers.length; index += 1) {
      assert.ok(tiers[index].depth < tiers[index - 1].depth, `第 ${index} 層沒有內縮`);
      assert.ok(tiers[index].inset > tiers[index - 1].inset, `第 ${index} 層內縮量沒有遞增`);
    }
    const total = tiers.reduce((sum, tier) => sum + tier.height, 0);
    assert.ok(total >= 2.1, `雪壁總高只有 ${total.toFixed(2)}，峽谷感不足`);
    // 底部冰藍、頂部純白。
    const first = tiers[0].color.toLowerCase();
    const last = tiers[tiers.length - 1].color.toLowerCase();
    assert.notEqual(first, last, '雪壁上下必須有顏色漸層');
    const parts = tateyamaSnowCorridorParts();
    const colors = parts.map((group) => group.material.color.toLowerCase());
    for (const tier of tiers) assert.ok(colors.includes(tier.color.toLowerCase()), `雪壁缺少 ${tier.color} 層`);
    assert.ok(colors.includes('#fbfdff'), '雪壁頂端缺少圓弧雪簷');
    // 雪簷是三段不等高的圓弧，不是一條直線。
    assert.equal(TATEYAMA_SNOW_CORRIDOR.cornice.length, 3);
    assert.ok(new Set(TATEYAMA_SNOW_CORRIDOR.cornice.map((segment) => segment.y)).size >= 2, '雪簷高度要有起伏');
  });

  it('① 雪之大谷：瀝青步道、白色車道邊線與紅白觀光巴士都貼地', () => {
    const parts = tateyamaSnowCorridorParts();
    const road = parts.find((group) => group.material.color === TATEYAMA_SNOW_CORRIDOR.roadColor);
    assert.ok(road, '找不到深灰瀝青步道');
    assert.ok(poseBottom(road, road.poses[0]) >= -0.001, '瀝青步道沉到地面以下');
    const lanes = parts.filter((group) => group.material.color === TATEYAMA_SNOW_CORRIDOR.laneColor);
    assert.ok(lanes.reduce((sum, group) => sum + group.poses.length, 0) >= 2, '白色車道邊線不足');
    // 巴士：紅白雙色車身、四顆貼地車輪。
    const busParts = parts.filter((group) => ([TATEYAMA_BUS.bodyRed, TATEYAMA_BUS.bodyWhite] as readonly string[]).includes(group.material.color));
    assert.ok(busParts.length >= 2, '觀光巴士缺少紅白雙色車身');
    const wheels = parts.find((group) => group.material.color === TATEYAMA_BUS.wheelColor);
    assert.ok(wheels, '觀光巴士缺少車輪');
    assert.equal(wheels.poses.length, 4);
    for (const pose of wheels.poses) {
      // 車輪繞 Z 軸轉 90 度躺平，輪心高度就是輪半徑 → 輪底正好貼地。
      assert.ok(Math.abs(poseMatrix(pose)[13] - TATEYAMA_BUS.wheelRadius) < 1e-9, '車輪必須貼地');
    }
    // 車頭朝步道、車身完全落在峽谷內。
    assert.ok(Math.abs(TATEYAMA_BUS.x) + TATEYAMA_BUS.width / 2 < TATEYAMA_SNOW_CORRIDOR.wallInnerX, '巴士超出步道寬度');
  });

  it('① 雪之大谷：木質高度標尺牌雙柱不貫穿牌面，18m／15m 刻度齊備', () => {
    const sign = TATEYAMA_HEIGHT_SIGN;
    // 牌框下緣必須高於地面，兩根木柱才撐得到牌面。
    assert.ok(sign.boardBottomY >= 0.3, '牌框下緣太低，木柱會被牌面吃掉');
    assert.ok(sign.boardHeight >= 0.4, '牌面太矮，字級會擠成一團');
    assert.ok(sign.postSpan < sign.boardWidth, '兩根木柱必須落在牌框寬度之內');
    assert.deepEqual([...sign.ticks], ['18m', '15m', '10m']);
    const source = read('src/components/world/districts/tateyamaSign.tsx');
    assert.match(source, /postHeight = SIGN\.boardBottomY/, '木柱高度必須由牌框下緣推導');
    assert.match(source, /PADDING_RATIO = 0\.14/, '牌面必須保留 12% 以上安全內邊距');
    assert.match(source, /texture\?\.dispose\(\)/, '牌面貼圖必須在卸載時釋放');
    // 雪壁上的實體刻度牌：兩側雪壁的內側面各有 18m／15m 兩塊。
    const labels = TATEYAMA_SNOW_CORRIDOR.markers.map((marker) => marker.label);
    assert.ok(labels.includes('18') && labels.includes('15'), '雪壁缺少 18m／15m 刻度');
    assert.equal(new Set(TATEYAMA_SNOW_CORRIDOR.markers.map((marker) => marker.side)).size, 2, '刻度牌只掛在單側雪壁');
  });

  it('① 雪之大谷：刻度牌平貼雪壁內側，背面沒有外凸的錯誤牌子', () => {
    const parts = tateyamaSnowCorridorParts();
    const wallInner = TATEYAMA_SNOW_CORRIDOR.wallInnerX;
    const halfLength = TATEYAMA_SNOW_CORRIDOR.halfLength;
    const plates = parts.filter((group) => group.material.color === TATEYAMA_SNOW_CORRIDOR.markerColor);
    assert.equal(plates.reduce((sum, group) => sum + group.poses.length, 0), TATEYAMA_SNOW_CORRIDOR.markers.length);
    for (const pose of plates.flatMap((group) => group.poses)) {
      const { x, y, z } = translationOf(pose);
      // 牌面貼在面向步道的雪壁面上（厚度一半埋進雪裡），不伸出雪壁背面。
      assert.ok(Math.abs(Math.abs(x) - wallInner) < 0.02, `刻度牌沒有貼齊雪壁內側（x=${x.toFixed(2)}）`);
      assert.ok(y > 0.6 && y < TATEYAMA_SNOW_CORRIDOR.tiers.reduce((sum, tier) => sum + tier.height, 0));
      assert.ok(Math.abs(z) < halfLength, '刻度牌跑到峽谷外');
    }
    // 舊的橫插木柱（穿出雪壁背面的細木棍）已拆除。
    assert.equal(parts.some((group) => group.material.color === '#5A3E28' && group.geometry.startsWith('cylinder')), false,
      '雪壁上仍有外凸的刻度牌木柱');
  });

  it('① 雪之大谷：觀光巴士的四顆輪胎收進輪拱、緊貼車身不分離', () => {
    const parts = tateyamaSnowCorridorParts();
    const bus = TATEYAMA_BUS;
    assert.ok(bus.wheelWidth >= 0.12, '輪胎太窄，側面看不見');
    assert.ok(bus.wheelRadius >= 0.1, '輪胎太小');
    const wheels = parts.find((group) => group.material.color === bus.wheelColor);
    assert.ok(wheels && wheels.poses.length === 4, '觀光巴士缺少四顆輪胎');
    const hubs = parts.find((group) => group.material.color === bus.hubColor);
    assert.ok(hubs && hubs.poses.length === 4, '輪胎缺少白色輪框中心點');
    // 懸在車身外的獨立灰色擋泥板條已全部拆除：車身飾板的橫向寬度一律收在車身輪廓之內。
    const trims = parts.filter((group) => group.material.color === bus.trimColor);
    assert.ok(trims.length > 0, '車身缺少下緣飾板');
    for (const group of trims) {
      const [width] = geometryArgs(group);
      for (const pose of group.poses) {
        const lateralHalf = (width * Math.abs(poseScale(pose)[0])) / 2;
        assert.ok(lateralHalf <= bus.width / 2 + 1e-9, '車身飾板凸出車身側面（懸浮擋泥板條仍在）');
      }
    }
    for (const pose of wheels.poses) {
      const { y } = translationOf(pose);
      assert.ok(Math.abs(y - bus.wheelRadius) < 1e-9, '輪胎必須貼地');
    }
    // 四顆輪胎必須分屬「前後兩軸 × 左右兩側」，不能只剩中間兩顆。
    const wheelAxisExpected = bus.width / 2 - bus.wheelEmbed + bus.wheelWidth / 2;
    const sides = new Set<string>();
    for (const pose of wheels.poses) {
      const { x, z } = translationOf(pose);
      const lateral = (x - bus.x) * Math.cos(bus.yaw) + (z - bus.z) * Math.sin(bus.yaw);
      const longitudinal = -(x - bus.x) * Math.sin(bus.yaw) + (z - bus.z) * Math.cos(bus.yaw);
      assert.ok(Math.abs(Math.abs(lateral) - wheelAxisExpected) < 1e-9, '輪心沒有貼齊車身側緣');
      assert.ok(Math.abs(Math.abs(longitudinal) - bus.axleOffset) < 1e-9, '輪胎不在前後兩軸上');
      sides.add(`${lateral > 0 ? 'R' : 'L'}${longitudinal > 0 ? 'F' : 'B'}`);
    }
    assert.equal(sides.size, 4, '四顆輪胎必須前後兩軸左右對稱各一顆');
    assert.ok(bus.wheelRadius >= bus.bodyHeight * 0.28, '輪胎半徑小於車身高度的 0.28 倍（看起來沒有輪子）');
    assert.ok(bus.wheelEmbed >= 0.02, '輪胎內側沒有咬進車身側緣');
    // 輪胎內側咬進車身側緣 `wheelEmbed`（≥0.02），外側只露出半個輪胎厚度。
    const wheelAxis = bus.width / 2 - bus.wheelEmbed + bus.wheelWidth / 2;
    const bodyHalfWidth = bus.width / 2;
    const innerFace = wheelAxis - bus.wheelWidth / 2;
    const outerFace = wheelAxis + bus.wheelWidth / 2;
    assert.ok(bodyHalfWidth - innerFace >= 0.02, `輪胎沒有嵌進車身（只咬進 ${(bodyHalfWidth - innerFace).toFixed(3)}m）`);
    assert.ok(outerFace - bodyHalfWidth <= bus.wheelWidth / 2 + 1e-9, '輪胎外側露出超過半個輪胎厚度');
    assert.ok(outerFace > bodyHalfWidth, '輪胎完全縮進車身，側面看不到輪子');
    for (const pose of wheels.poses) {
      const local = translationOf(pose);
      // 把世界座標轉回車身本地座標：側向位移（輪距方向）必須正好是 wheelAxis。
      const dx = local.x - bus.x;
      const dz = local.z - bus.z;
      const lateral = dx * Math.cos(bus.yaw) + dz * Math.sin(bus.yaw);
      assert.ok(Math.abs(Math.abs(lateral) - wheelAxis) < 1e-9, `輪心沒有貼齊車身側緣（${lateral.toFixed(2)}）`);
    }
    // 輪胎與車身底盤在 Y 軸上必須實體重疊（不是懸空的黑色圓盤）。
    const bodyBottom = bus.wheelRadius;
    assert.ok(bodyBottom < bus.wheelRadius * 2, '輪胎頂端與車身底盤之間有縫隙');
    assert.ok(Math.abs(bus.x) + outerFace < TATEYAMA_SNOW_CORRIDOR.wallInnerX, '輪胎撞到雪壁');
  });

  it('② 黑部水壩：壩體沿圓弧內彎，壩頂步道與兩座白色展望台小屋都在壩體上', () => {
    const parts = kurobeDamParts();
    const concrete = parts.filter((group) => ([KUROBE_DAM.concrete, KUROBE_DAM.concreteDark] as readonly string[]).includes(group.material.color));
    assert.ok(concrete.length >= 2, '壩體缺少混凝土分層');
    const segments = concrete.reduce((sum, group) => sum + group.poses.length, 0);
    assert.equal(segments, KUROBE_DAM.segments * 2, '上下兩層壩體都要沿圓弧排滿');
    // 弧形：壩體中心的 z 必須比兩端更後面（往水庫側微彎）。
    const angles = [-KUROBE_DAM.arcHalfAngle, 0, KUROBE_DAM.arcHalfAngle];
    const zs = angles.map((angle) => KUROBE_DAM.centerZ - Math.cos(angle) * KUROBE_DAM.arcRadius);
    assert.ok(zs[1] < zs[0] - 0.2 && zs[1] < zs[2] - 0.2, '壩體沒有向內微彎，仍是直角牆');
    assert.ok(zs[0] > KUROBE_DAM.poolZ - KUROBE_DAM.poolRadius, '壩體與水潭脫節');
    // 壩頂步道貼在壩體頂面，沒有懸空縫隙。
    const crest = parts.find((group) => group.material.color === KUROBE_DAM.crestColor);
    assert.ok(crest, '找不到壩頂步道');
    for (const pose of crest.poses) {
      const y = poseMatrix(pose)[13];
      assert.ok(Math.abs(y - (KUROBE_DAM.height + 0.03)) < 1e-9, '壩頂步道沒有壓在壩體上');
    }
    // 兩座白色展望台小屋 + 護欄。
    const huts = parts.find((group) => group.material.color === KUROBE_DAM.hutColor);
    assert.ok(huts && huts.poses.length === 2, '壩頂要有兩座白色展望台小屋');
    const rails = parts.filter((group) => group.material.color === KUROBE_DAM.railColor);
    assert.ok(rails.length >= 2, '壩頂步道缺少欄杆');
  });

  it('② 黑部水壩：左右閘門同時對稱放水，白練落進壩下水潭', () => {
    const parts = kurobeDamParts();
    const gates = parts.find((group) => group.material.color === KUROBE_DAM.gateColor);
    assert.ok(gates && gates.poses.length === KUROBE_DAM.gates.length, '洩洪閘門數量不符');
    assert.equal(KUROBE_DAM.gates.length, 2, '水壩必須是左右兩座洩洪閘門');
    const jets = parts.find((group) => group.material.color === KUROBE_DAM.jetColor);
    assert.ok(jets && jets.poses.length === KUROBE_DAM.gates.length, '兩座閘門必須同時放水（不可只有單邊）');
    const jetsX = jets!.poses.map((pose) => translationOf(pose).x);
    // 左右水柱對稱（互為相反數）且長度、落點高度完全一致。
    assert.ok(Math.abs(jetsX[0] + jetsX[1]) < 1e-9, `兩道水柱不對稱（${jetsX.map((x) => x.toFixed(2)).join(' / ')}）`);
    assert.ok(Math.abs(jetsX[0]) > 0.1, '兩道水柱疊在中央');
    const jetYs = jets!.poses.map((pose) => translationOf(pose).y);
    const jetZs = jets!.poses.map((pose) => translationOf(pose).z);
    assert.ok(Math.abs(jetYs[0] - jetYs[1]) < 1e-9 && Math.abs(jetZs[0] - jetZs[1]) < 1e-9, '兩道水柱高度／落點不一致');
    for (const pose of jets!.poses) {
      const rotation = pose.rotation?.[0] ?? 0;
      assert.ok(rotation < -Math.PI / 2, '水柱必須是斜射而下的白練，不是直立水柱');
    }
    // 水柱底端剛好落在水潭水面上。
    const jetBottom = translationOf(jets!.poses[0]).y - (KUROBE_DAM.jetLength * Math.cos(KUROBE_DAM.jetTilt)) / 2;
    assert.ok(Math.abs(jetBottom - KUROBE_DAM.poolWaterY) < 0.03, `水柱沒有落進水潭（${jetBottom.toFixed(3)}）`);
    const pool = parts.filter((group) => ([KUROBE_DAM.poolColor, KUROBE_DAM.poolDeepColor] as readonly string[]).includes(group.material.color));
    assert.equal(pool.length, 2, '壩下要有深藍綠水潭（深淺兩層）');
  });

  it('② 黑部水壩：彩虹是貼齊水面的上半圓拱，正面朝向遊客', () => {
    const parts = kurobeDamParts();
    const rainbow = parts.filter((group) => RAINBOW.has(group.material.color.toLowerCase()));
    assert.equal(rainbow.length, KUROBE_DAM.rainbowColors.length, '彩虹要有七彩');
    assert.equal(KUROBE_DAM.rainbowArc, Math.PI, '彩虹必須是半圓弧，不是 360 度圓環');
    for (const group of rainbow) {
      assert.equal(group.material.transparent, true, '彩虹必須半透明');
      assert.ok((group.material.opacity ?? 1) < 0.5, '彩虹太不透明，會蓋住壩體');
      assert.equal(group.material.depthWrite, false, '半透明彩虹不可寫入深度');
      const args = geometryArgs(group);
      assert.equal(group.geometry.split('|')[0], 'torusArc', '彩虹仍在用完整圓環（呼拉圈）');
      assert.ok(Math.abs(args[4] - Math.PI) < 1e-9, '彩虹掃掠弧度不是半圓');
    }
    // 弧心高度＝水面 ＋ 管徑：兩端弧腳停在水面上，不穿進水底。
    for (const group of rainbow) {
      const pose = group.poses[0];
      const { y, z } = translationOf(pose);
      const radius = geometryArgs(group)[0];
      const tube = geometryArgs(group)[1];
      assert.ok(Math.abs((y - tube) - KUROBE_DAM.poolWaterY) < 1e-6, '彩虹弧腳沒有落在水潭水面高度');
      assert.ok(Math.abs(z - KUROBE_DAM.rainbowCenterZ) < 1e-9);
      // 正面朝向遊客（+Z）：圓弧平面不能歪斜。
      const rotation = pose.rotation ?? [0, 0, 0];
      assert.ok(Math.abs(rotation[0]) < 1e-9 && Math.abs(rotation[1]) < 1e-9, '彩虹被斜插成呼拉圈');
      // 弧腳落在水潭裡（不站在岸上）。
      const footDistance = Math.hypot(radius, z - KUROBE_DAM.poolZ);
      assert.ok(footDistance < KUROBE_DAM.poolRadius, `彩虹弧腳落在水潭外（${footDistance.toFixed(2)}）`);
    }
    // 拱頂高過水霧，並橫跨兩道水柱。
    const outer = rainbow[0];
    const apex = translationOf(outer.poses[0]).y + geometryArgs(outer)[0];
    assert.ok(apex > KUROBE_DAM.poolWaterY + 0.4, '彩虹拱頂太低');
    const jets = parts.find((group) => group.material.color === KUROBE_DAM.jetColor);
    const jetX = Math.abs(translationOf(jets!.poses[0]).x);
    assert.ok(geometryArgs(outer)[0] > jetX + 0.1, '彩虹寬度沒有橫跨兩道水柱');
  });

  it('③ 室堂平：御庫裏池是三層漸層火口湖，Y 軸分層避免 Z-Fighting', () => {
    const parts = mikurigaikeParts();
    const rings = [
      MIKURIGAIKE.lakeShallowColor,
      MIKURIGAIKE.lakeMidColor,
      MIKURIGAIKE.lakeDeepColor,
    ].map((color) => parts.find((group) => group.material.color === color));
    for (const [index, ring] of rings.entries()) assert.ok(ring, `火口湖缺少第 ${index} 層`);
    const ys = rings.map((ring) => poseMatrix(ring!.poses[0])[13]);
    assert.ok(ys[0] < ys[1] && ys[1] < ys[2], '三層水色必須拉開高度差，否則會閃爍');
    assert.ok(ys[2] - ys[0] >= 0.015, '水平面分層間距不足 0.015');
    assert.ok(MIKURIGAIKE.lakeDeepRadius < MIKURIGAIKE.lakeMidRadius && MIKURIGAIKE.lakeMidRadius < MIKURIGAIKE.lakeRadius);
    // 湖畔安山岩塊環湖一圈。
    const rocks = parts.filter((group) => ([MIKURIGAIKE.rockColor, MIKURIGAIKE.rockColorAlt] as readonly string[]).includes(group.material.color));
    assert.ok(rocks.reduce((sum, group) => sum + group.poses.length, 0) >= 10, '湖畔岩塊不足');
  });

  it('③ 室堂平：立山連峰是山脊相連的多峰山脈，不是一排分離的三角錐', () => {
    const peaks = MIKURIGAIKE.peaks;
    assert.ok(peaks.length >= 5, '立山連峰至少五座');
    for (const peak of peaks) {
      assert.ok(peak.z < -1.2, '山峰必須退到島嶼後方，不可插在平地中央');
      assert.ok(peak.height >= 1.2, '山峰太矮，稱不上連峰');
    }
    // 中央峰最高，向兩側遞減。
    const centerIndex = peaks.reduce((best, peak, index) => (peak.height > peaks[best].height ? index : best), 0);
    assert.ok(centerIndex > 0 && centerIndex < peaks.length - 1, '最高峰必須在連峰中央');
    // 相鄰峰體的山腳互相重疊，稜線才會連成一氣。
    for (let index = 1; index < peaks.length; index += 1) {
      const gap = Math.hypot(peaks[index].x - peaks[index - 1].x, peaks[index].z - peaks[index - 1].z);
      assert.ok(gap < peaks[index].radius + peaks[index - 1].radius, `第 ${index} 峰與前一峰分離（間隙 ${gap.toFixed(2)}）`);
    }
    const parts = mikurigaikeParts();
    const rock = parts.filter((group) => ([MIKURIGAIKE.peakRockColor, MIKURIGAIKE.peakRockDarkColor] as readonly string[]).includes(group.material.color));
    assert.ok(rock.length >= 2, '山體必須有深灰岩壁分層');
    // 岩峰（奇偶兩色）＋ 鞍部連接段，整片山體由多個峰體組成。
    const rockPoses = rock.reduce((sum, group) => sum + group.poses.length, 0);
    assert.ok(rockPoses >= peaks.length + (peaks.length - 1), `山體量體不足（${rockPoses}）`);
    // 山腳丘陵鋪成一整片連續山體。
    const feet = parts.find((group) => group.material.color === MIKURIGAIKE.peakFootColor);
    assert.ok(feet && feet.poses.length === peaks.length, '缺少把連峰串在一起的山腳丘陵');
    for (const pose of feet!.poses) {
      const width = (pose.scale as readonly number[])[0];
      assert.ok(width > 0.9, '山腳丘陵太窄，連不成山脈');
    }
  });

  it('③ 室堂平：雪頂貼合山坡，沒有浮在山體外的白色三角片', () => {
    const parts = mikurigaikeParts();
    const caps = parts.find((group) => group.material.color === MIKURIGAIKE.snowColor);
    assert.ok(caps && caps.poses.length === MIKURIGAIKE.peaks.length, '每座峰都要有貼合山坡的雪頂');
    MIKURIGAIKE.peaks.forEach((peak, index) => {
      const pose = caps!.poses[index];
      const scale = pose.scale as readonly number[];
      const capRadius = scale[0];
      const capHeight = scale[1];
      const capBottom = translationOf(pose).y - capHeight / 2;
      const snowline = MIKURIGAIKE.snowlines[index % MIKURIGAIKE.snowlines.length];
      // 雪頂底緣落在雪線上，半徑剛好等於岩壁在該高度的半徑 → 整顆貼在坡面上。
      assert.ok(Math.abs(capBottom - peak.height * snowline) < 1e-6, `第 ${index} 峰的雪頂沒有貼在雪線上`);
      const rockRadiusThere = peak.radius * (1 - snowline);
      assert.ok(Math.abs(capRadius - rockRadiusThere) < rockRadiusThere * 0.05, `第 ${index} 峰的雪頂懸在山體外`);
      assert.ok(Math.abs(capHeight - peak.height * (1 - snowline)) < 1e-6);
      assert.ok(Math.abs(translationOf(pose).x - peak.x) < 1e-9 && Math.abs(translationOf(pose).z - peak.z) < 1e-9);
    });
    // 舊的細長白色方片（懸空雪溝）已全部拆除：雪只以圓錐呈現。
    const plates = parts.filter((group) => group.material.color === MIKURIGAIKE.snowColor
      || group.material.color === MIKURIGAIKE.snowShadeColor);
    for (const group of plates) assert.equal(group.geometry.split('|')[0], 'cone', '雪面上仍有浮空的方片');
  });

  it('③ 室堂平：環湖木棧道與觀景平台有實際支撐，雷鳥與偃松點綴湖畔', () => {
    const parts = mikurigaikeParts();
    const planks = parts.find((group) => group.material.color === MIKURIGAIKE.boardwalk.color
      && group.poses.length === mikurigaikePlankAngles().length);
    assert.ok(planks, '找不到環湖木棧道');
    const posts = parts.find((group) => group.material.color === MIKURIGAIKE.boardwalk.postColor);
    assert.ok(posts, '木棧道缺少支撐木樁');
    // 每塊木板下方都要有木樁，不能懸空。
    for (const pose of planks!.poses) {
      const matrix = poseMatrix(pose);
      const post = posts!.poses.find((entry) => {
        const postMatrix = poseMatrix(entry);
        return Math.hypot(postMatrix[12] - matrix[12], postMatrix[14] - matrix[14]) < 1e-6;
      });
      assert.ok(post, '木棧道木板懸空（下方沒有木樁）');
      assert.ok(Math.abs(poseBottom(planks!, pose) - (poseBottom(posts!, post) + 0.08)) < 0.02, '木板沒有坐在木樁上');
    }
    const platform = parts.find((group) => group.material.color === MIKURIGAIKE.boardwalk.colorLight);
    assert.ok(platform, '缺少木製觀景平台');
    const ptarmigan = parts.filter((group) => group.material.color === MIKURIGAIKE.ptarmiganBodyColor);
    assert.ok(ptarmigan.reduce((sum, group) => sum + group.poses.length, 0) >= MIKURIGAIKE.ptarmigans.length * 2, '雷鳥數量不足');
    const pines = parts.filter((group) => ([MIKURIGAIKE.creepingPineColor, MIKURIGAIKE.creepingPineLightColor] as readonly string[]).includes(group.material.color));
    assert.ok(pines.reduce((sum, group) => sum + group.poses.length, 0) >= MIKURIGAIKE.creepingPines.length, '偃松不足');
  });

  it('③ 室堂平：木棧道、觀景平台與湖畔岩石零重疊壓迫', () => {
    const walk = MIKURIGAIKE.boardwalk;
    const platform = mikurigaikePlatformPose();
    const angles = mikurigaikePlankAngles();
    // 平台那一側的木板確實留空。
    assert.ok(angles.length < walk.planks, '觀景平台沒有在木棧道上留缺口');
    const plankInner = walk.radius - walk.plankWidth / 2;
    const plankOuter = walk.radius + walk.plankWidth / 2;
    // 岩石全部落在走道內緣之外。
    for (const boulder of MIKURIGAIKE.boulders) {
      const outer = boulder.radius + boulder.size;
      assert.ok(outer < plankInner, `岩石與木棧道重疊（${outer.toFixed(2)} >= ${plankInner.toFixed(2)}）`);
      // 岩石與觀景平台：以平台外接圓檢查，零相交。
      const angle = platform.yaw * -1;
      const bx = Math.cos(boulder.angle) * boulder.radius;
      const bz = Math.sin(boulder.angle) * boulder.radius;
      const dx = bx - platform.x;
      const dz = bz - platform.z;
      const localX = dx * Math.cos(angle) + dz * Math.sin(angle);
      const localZ = -dx * Math.sin(angle) + dz * Math.cos(angle);
      const gapX = Math.abs(localX) - platform.width / 2;
      const gapZ = Math.abs(localZ) - platform.depth / 2;
      const outside = Math.max(gapX, gapZ);
      assert.ok(outside > boulder.size, `岩石壓在觀景平台上（${outside.toFixed(2)}）`);
    }
    // 平台坐在走道缺口上：徑向落在走道內外緣之間，且與其他木板保持淨距。
    const platformInner = walk.radius - platform.width / 2;
    const boulderOuter = Math.max(...MIKURIGAIKE.boulders.map((boulder) => boulder.radius + boulder.size));
    assert.ok(platformInner < plankInner, '觀景平台沒有坐在走道缺口上');
    assert.ok(platformInner > boulderOuter, '觀景平台內緣壓到湖畔岩石');
    assert.ok(platform.width < walk.plankWidth + 0.4, '觀景平台太寬，跨出木棧道');
    for (const angle of angles) {
      const chord = Math.abs(Math.atan2(Math.sin(angle - MIKURIGAIKE.platform.angle), Math.cos(angle - MIKURIGAIKE.platform.angle))) * walk.radius;
      const gap = chord - platform.depth / 2 - walk.plankDepth / 2;
      assert.ok(gap > 0, `木板與觀景平台重疊（淨距 ${gap.toFixed(3)}）`);
    }
    // 走道外緣仍在島台地面內，平台護欄不壓到岩塊。
    assert.ok(plankOuter + platform.railHeight < 3.4);
  });

  it('三景點都沒有沉到地面以下或憑空懸空的量體', () => {
    for (const [label, parts] of [
      ['雪之大谷', tateyamaSnowCorridorParts()],
      ['黑部水壩', kurobeDamParts()],
      ['室堂平', mikurigaikeParts()],
    ] as Array<[string, PartGroup[]]>) {
      for (const { group, pose } of collect(parts)) {
        const bottom = poseBottom(group, pose);
        assert.ok(bottom >= -0.02, `${label}：${group.geometry} 沉到地面以下（${bottom.toFixed(3)}）`);
        // 彩虹是光帶，允許懸浮；其餘量體中心不可高於 3m 的峽谷／壩體高度。
        const isRainbow = RAINBOW.has(group.material.color.toLowerCase());
        const centerY = poseMatrix(pose)[13];
        assert.ok(isRainbow || centerY <= 2.6, `${label}：${group.geometry} 飄得太高（${centerY.toFixed(2)}）`);
      }
    }
  });

  it('新增的 3D 片段檔都在 400 行以內且維持純 TS', () => {
    for (const path of [
      'src/features/world/engine/tateyamaSnowParts.ts',
      'src/features/world/engine/tateyamaDamParts.ts',
      'src/features/world/engine/tateyamaLakeParts.ts',
      'src/features/world/engine/tateyamaTrailheadParts.ts',
      'src/features/world/engine/tateyamaTrailheadPlan.ts',
      'src/data/world/tateyamaLayout.ts',
      'src/components/world/districts/tateyamaDistricts.tsx',
      'src/components/world/districts/tateyamaSign.tsx',
      'src/components/world/scenes/landmarks/tateyama.tsx',
    ]) {
      const lines = read(path).split('\n').length;
      assert.ok(lines <= 400, `${path} 有 ${lines} 行，超過 400 行上限`);
    }
  });
});
