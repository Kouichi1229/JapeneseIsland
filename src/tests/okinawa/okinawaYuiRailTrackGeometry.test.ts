import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  KOKUSAI_ARCADE,
  KOKUSAI_ARCH,
  KOKUSAI_AWNING,
  KOKUSAI_PALMS,
  KOKUSAI_SHOP_FRONT_X,
  KOKUSAI_SHOPS,
  KOKUSAI_SODE_KANBAN,
  KOKUSAI_STREET,
  KOKUSAI_UTILITY_POLES,
} from '@/data/okinawa/kokusaiDori';
import { OKINAWA_RAIL_STATIONS, type OkinawaRailStationId } from '@/data/okinawa/railStations';
import {
  OKINAWA_RAIL_BEAM_FLAT_M,
  OKINAWA_RAIL_BEAM_THICKNESS,
  OKINAWA_RAIL_BEAM_WIDTH,
  OKINAWA_RAIL_CANOPY_UNDERSIDE_Y,
  OKINAWA_RAIL_PLATFORM_Y,
} from '@/features/okinawa/engine/okinawaYuiRailLayout';
import {
  OKINAWA_RAIL_LENGTH,
  OKINAWA_RAIL_PATH,
  OKINAWA_RAIL_STATION_PROGRESS,
  angleDelta,
  railBeamHeightAt,
} from '@/features/okinawa/engine/okinawaYuiRailPath';
import { railStationFrame, railStationLocalPoint } from '@/features/okinawa/engine/okinawaYuiRailPlatform';
import { okinawaSceneHeightAt, sceneMapForStation } from '@/features/okinawa/engine/okinawaSceneMaps';
import {
  SHURI_MINSHUKU_OBSTACLE,
  SHURI_MINSHUKU_ROOF_FOOTPRINT,
} from '@/data/okinawa/shuriMinshuku';
import {
  YUI_RAIL_ACCENT_HEIGHT,
  YUI_RAIL_TERMINAL_TAIL_M,
  YUI_RAIL_TRAIN_RIDE_OFFSET,
  yuiRailBufferStops,
  yuiRailCurveRuns,
  yuiRailPillars,
} from '@/components/islands/okinawa/rail/yuiRailTrackCurve';
import { YUI_RAIL_TRAIN_BODY_TOP } from '@/components/islands/okinawa/rail/OkinawaYuiRailTrain';

const BEAM_HALF = OKINAWA_RAIL_BEAM_WIDTH / 2;
/** 列車半長（兩節車廂＋貫通風擋）。 */
const TRAIN_HALF_LENGTH = 2.33;
/** 相鄰斷面允許的最大縱坡（約 26°）；彎道再急也不會變成雲霄飛車。 */
const MAX_GRADE = 0.5;

interface StreetObstacle {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
}

/** 國際通沿線會與高架軌道搶空間的實體：店面、遮陽棚、袖看板、牌樓、電線桿、椰子樹與拱廊。 */
function kokusaiObstacles(): StreetObstacle[] {
  const boxes: StreetObstacle[] = [];
  for (const shop of KOKUSAI_SHOPS) {
    const centerX = shop.side * (KOKUSAI_SHOP_FRONT_X + KOKUSAI_STREET.shopDepth / 2);
    boxes.push({
      id: `shop-${shop.id}`,
      minX: centerX - KOKUSAI_STREET.shopDepth / 2,
      maxX: centerX + KOKUSAI_STREET.shopDepth / 2,
      minZ: shop.z - shop.width / 2,
      maxZ: shop.z + shop.width / 2,
      minY: 0,
      maxY: 3.11,
    });
    const awningX = shop.side * (KOKUSAI_SHOP_FRONT_X - KOKUSAI_AWNING.inset);
    const awningHalfZ = (shop.width * KOKUSAI_AWNING.widthRatio) / 2;
    boxes.push({
      id: `awning-${shop.id}`,
      minX: awningX - KOKUSAI_AWNING.depth / 2,
      maxX: awningX + KOKUSAI_AWNING.depth / 2,
      minZ: shop.z - awningHalfZ,
      maxZ: shop.z + awningHalfZ,
      minY: 2.29,
      maxY: 2.45,
    });
    const sodeX = shop.side * (KOKUSAI_SHOP_FRONT_X - KOKUSAI_SODE_KANBAN.outwardOffset);
    boxes.push({
      id: `sode-${shop.id}`,
      minX: sodeX - 0.06,
      maxX: sodeX + 0.06,
      minZ: shop.z - shop.width / 2,
      maxZ: shop.z + shop.width / 2,
      minY: 2.6,
      maxY: 4.0,
    });
  }
  for (const side of [-1, 1]) {
    boxes.push({
      id: `arch-${side}`,
      minX: side * (KOKUSAI_ARCH.width / 2) - 0.37,
      maxX: side * (KOKUSAI_ARCH.width / 2) + 0.37,
      minZ: KOKUSAI_ARCH.z - 0.5,
      maxZ: KOKUSAI_ARCH.z + 0.5,
      minY: 0,
      maxY: 4.8 + 0.5,
    });
  }
  for (const pole of KOKUSAI_UTILITY_POLES) {
    boxes.push({
      id: `pole-${pole.x}-${pole.z}`,
      minX: pole.x - 0.5,
      maxX: pole.x + 0.5,
      minZ: pole.z - 0.15,
      maxZ: pole.z + 0.15,
      minY: 0,
      maxY: 4.4,
    });
  }
  for (const palm of KOKUSAI_PALMS) {
    boxes.push({
      id: `palm-${palm.x}-${palm.z}`,
      minX: palm.x - 0.25,
      maxX: palm.x + 0.25,
      minZ: palm.z - 0.25,
      maxZ: palm.z + 0.25,
      minY: 0,
      maxY: 2.1 * palm.scale,
    });
  }
  boxes.push({
    id: 'arcade',
    minX: KOKUSAI_SHOP_FRONT_X,
    maxX: KOKUSAI_SHOP_FRONT_X + 3.8,
    minZ: KOKUSAI_ARCADE.z - KOKUSAI_ARCADE.width / 2,
    maxZ: KOKUSAI_ARCADE.z + KOKUSAI_ARCADE.width / 2,
    minY: 0,
    maxY: KOKUSAI_ARCADE.height,
  });
  return boxes;
}

/** 旋轉矩形（軌道樑或列車）與軸對齊障礙箱的 2D 分離軸檢測。 */
function rotatedRectHitsBox(
  x: number,
  z: number,
  heading: number,
  halfLength: number,
  halfWidth: number,
  box: StreetObstacle,
): boolean {
  const forward = [Math.sin(heading), Math.cos(heading)];
  const side = [Math.cos(heading), -Math.sin(heading)];
  const offsetX = x - (box.minX + box.maxX) / 2;
  const offsetZ = z - (box.minZ + box.maxZ) / 2;
  const boxHalfX = (box.maxX - box.minX) / 2;
  const boxHalfZ = (box.maxZ - box.minZ) / 2;
  for (const [axisX, axisZ] of [forward, side, [1, 0], [0, 1]]) {
    const projected = Math.abs(offsetX * axisX + offsetZ * axisZ);
    const boxRadius = boxHalfX * Math.abs(axisX) + boxHalfZ * Math.abs(axisZ);
    const ourRadius = halfLength * Math.abs(forward[0] * axisX + forward[1] * axisZ)
      + halfWidth * Math.abs(side[0] * axisX + side[1] * axisZ);
    if (projected > boxRadius + ourRadius) return false;
  }
  return true;
}

interface Box2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function pointBoxClearance(x: number, z: number, box: Box2D): number {
  return Math.hypot(
    Math.max(box.minX - x, 0, x - box.maxX),
    Math.max(box.minZ - z, 0, z - box.maxZ),
  );
}

/** 旋轉矩形到軸對齊障礙箱的最短淨空（取四角＋邊中點＋中心）。 */
function rectBoxClearance(
  x: number,
  z: number,
  heading: number,
  halfLength: number,
  halfWidth: number,
  box: Box2D,
): number {
  let best = Infinity;
  for (const along of [-halfLength, 0, halfLength]) {
    for (const side of [-halfWidth, 0, halfWidth]) {
      const px = x + Math.sin(heading) * along + Math.cos(heading) * side;
      const pz = z + Math.cos(heading) * along - Math.sin(heading) * side;
      best = Math.min(best, pointBoxClearance(px, pz, box));
    }
  }
  return best;
}

const STATION_IDS: OkinawaRailStationId[] = OKINAWA_RAIL_STATIONS.map((station) => station.id);

describe('ゆいレール 高架軌道：緩坡、對齊與避開街屋', () => {
  it('站與站之間是一段連續的圓滑緩坡，沒有雲霄飛車的尖銳駝峰', () => {
    for (let span = 0; span < STATION_IDS.length - 1; span += 1) {
      const from = OKINAWA_RAIL_STATION_PROGRESS[STATION_IDS[span]] * OKINAWA_RAIL_LENGTH;
      const to = OKINAWA_RAIL_STATION_PROGRESS[STATION_IDS[span + 1]] * OKINAWA_RAIL_LENGTH;
      const step = 0.05;
      let previous = railBeamHeightAt(from / OKINAWA_RAIL_LENGTH);
      let previousSlope = 0;
      let maxGrade = 0;
      let peaks = 0;
      let previousDelta = 0;
      for (let s = from + step; s <= to + 1e-9; s += step) {
        const height = railBeamHeightAt(s / OKINAWA_RAIL_LENGTH);
        const delta = height - previous;
        const slope = delta / step;
        maxGrade = Math.max(maxGrade, Math.abs(slope));
        if (previousDelta > 1e-6 && delta < -1e-6) peaks += 1;
        if (Math.abs(delta) > 1e-6) previousDelta = delta;
        // 二階差分（曲率）過大代表剖面出現折角；smoothstep 的曲率上界約 0.35/m。
        if (s > from + step && s < to - step) {
          const curve = Math.abs(slope - previousSlope) / step;
          assert.ok(curve < 2, `${STATION_IDS[span]}→${STATION_IDS[span + 1]} 在 ${s.toFixed(2)}m 出現折角駝峰（曲率 ${curve.toFixed(2)}）`);
        }
        previousSlope = slope;
        previous = height;
      }
      assert.ok(peaks <= 1, `${STATION_IDS[span]}→${STATION_IDS[span + 1]} 出現 ${peaks} 個駝峰`);
      assert.ok(maxGrade <= MAX_GRADE, `${STATION_IDS[span]}→${STATION_IDS[span + 1]} 坡度 ${(maxGrade * 100).toFixed(0)}% 太陡`);
    }
  });

  it('列車停穩時整節車廂都坐在平樑上：月台前後 2.4m 的樑高等於踏面', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const center = OKINAWA_RAIL_STATION_PROGRESS[station.id] * OKINAWA_RAIL_LENGTH;
      for (const offset of [-2.4, -1.8, -0.9, 0, 0.9, 1.8, 2.4]) {
        const s = Math.min(OKINAWA_RAIL_LENGTH, Math.max(0, center + offset));
        const height = railBeamHeightAt(s / OKINAWA_RAIL_LENGTH);
        assert.ok(
          Math.abs(height - OKINAWA_RAIL_PLATFORM_Y) < 0.06,
          `${station.id} 在 ${offset.toFixed(1)}m 處樑高 ${height.toFixed(2)}m 與月台不平`,
        );
      }
      // 平段略短於整列車：車頭車尾最多只離樑 5cm，仍遠小於裙板高度，看起來完整貼在樑上。
      assert.ok(OKINAWA_RAIL_BEAM_FLAT_M >= 1.5, '月台平段至少要覆蓋車門與半節車廂');
    }
  });

  it('三座月台前後保持筆直：軌道中心線與月台軸線的橫向偏差 < 5cm、夾角 < 3°', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const frame = railStationFrame(station.id);
      const center = OKINAWA_RAIL_STATION_PROGRESS[station.id] * OKINAWA_RAIL_LENGTH;
      for (const sample of OKINAWA_RAIL_PATH) {
        if (Math.abs(sample.s - center) > Math.max(station.platformLength / 2, TRAIN_HALF_LENGTH)) continue;
        const local = railStationLocalPoint(frame, sample.x, sample.z);
        assert.ok(Math.abs(local.v) < 0.05, `${station.id} 軌道偏移月台軸線 ${(local.v * 100).toFixed(1)}cm`);
        const angle = Math.abs(angleDelta(sample.heading, frame.heading));
        assert.ok(angle < 0.0524, `${station.id} 進站軌道斜切月台 ${(angle * 180 / Math.PI).toFixed(1)}°`);
      }
    }
  });

  it('國際通段軌道落在馬路中央雙黃線上方，橋墩整齊排在路中央', () => {
    for (const sample of OKINAWA_RAIL_PATH) {
      if (sample.z < -4 || sample.z > 4) continue;
      assert.ok(Math.abs(sample.x) < 0.5, `國際通段軌道偏離馬路中央 (${sample.x.toFixed(2)}, ${sample.z.toFixed(2)})`);
    }
    const pillars = yuiRailPillars('makishi-dori');
    const onStreet = pillars.filter((pillar) => pillar.z <= 4 && pillar.z >= -4);
    assert.ok(onStreet.length >= 2, '國際通段沒有橋墩');
    for (const pillar of onStreet) {
      assert.ok(Math.abs(pillar.x) < 0.5, `橋墩偏離雙黃線 (${pillar.x.toFixed(2)}, ${pillar.z.toFixed(2)})`);
    }
  });

  it('軌道樑與橋墩都不會撞進店面、遮陽棚、袖看板、電線桿或牌樓', () => {
    const obstacles = kokusaiObstacles();
    for (const sample of OKINAWA_RAIL_PATH) {
      const y = railBeamHeightAt(sample.s / OKINAWA_RAIL_LENGTH);
      const beamBottom = y - OKINAWA_RAIL_BEAM_THICKNESS / 2 - YUI_RAIL_ACCENT_HEIGHT;
      const beamTop = y + OKINAWA_RAIL_BEAM_THICKNESS / 2;
      for (const obstacle of obstacles) {
        if (beamTop < obstacle.minY || beamBottom > obstacle.maxY) continue;
        const hit = rotatedRectHitsBox(sample.x, sample.z, sample.heading, 0.2, BEAM_HALF, obstacle);
        assert.equal(hit, false, `軌道樑在 (${sample.x.toFixed(2)}, ${sample.z.toFixed(2)}) 撞進 ${obstacle.id}`);
      }
    }
    for (const pillar of yuiRailPillars(null)) {
      for (const obstacle of obstacles) {
        if (obstacle.maxY < 1) continue;
        const hit = rotatedRectHitsBox(pillar.x, pillar.z, 0, 0.21, 0.21, obstacle);
        assert.equal(hit, false, `橋墩在 (${pillar.x.toFixed(2)}, ${pillar.z.toFixed(2)}) 撞進 ${obstacle.id}`);
      }
    }
  });

  it('列車車頂與乘客頭頂都留在車站紅瓦屋頂下方', () => {
    for (const station of OKINAWA_RAIL_STATIONS) {
      const center = OKINAWA_RAIL_STATION_PROGRESS[station.id] * OKINAWA_RAIL_LENGTH;
      const range = station.platformLength / 2 + 0.6;
      for (let offset = -range; offset <= range; offset += 0.2) {
        const s = Math.min(OKINAWA_RAIL_LENGTH, Math.max(0, center + offset));
        const beam = railBeamHeightAt(s / OKINAWA_RAIL_LENGTH);
        const trainTop = beam + YUI_RAIL_TRAIN_RIDE_OFFSET + YUI_RAIL_TRAIN_BODY_TOP;
        assert.ok(
          trainTop < OKINAWA_RAIL_CANOPY_UNDERSIDE_Y,
          `${station.id} 車頂 ${trainTop.toFixed(2)}m 穿進雨棚 ${OKINAWA_RAIL_CANOPY_UNDERSIDE_Y.toFixed(2)}m`,
        );
      }
    }
  });

  it('尾軌只在終點站所屬地圖鋪設，停穩的列車車頭車尾不會掉出軌道', () => {
    assert.ok(YUI_RAIL_TERMINAL_TAIL_M >= TRAIN_HALF_LENGTH, '尾軌長度必須長過半節列車');
    const head = OKINAWA_RAIL_STATIONS[0];
    const tail = OKINAWA_RAIL_STATIONS[OKINAWA_RAIL_STATIONS.length - 1];
    const headMap = sceneMapForStation(head.id);
    const tailMap = sceneMapForStation(tail.id);
    for (const mapId of ['naha-airport', 'makishi-dori', 'shuri-oldtown'] as const) {
      const runs = yuiRailCurveRuns(mapId);
      const headRun = runs[0];
      const tailRun = runs[runs.length - 1];
      const headStart = headRun.curve.points[0];
      const headDistance = Math.hypot(headStart.x - head.stop.x, headStart.z - head.stop.z);
      if (mapId === headMap) {
        assert.ok(headDistance >= TRAIN_HALF_LENGTH, `${mapId} 的機場端尾軌不足`);
      } else {
        assert.ok(headDistance < 1e-6, `${mapId} 不該鋪機場端尾軌`);
      }
      if (tailRun.bufferStopEnds.tail) {
        const tailEnd = tailRun.curve.points[tailRun.curve.points.length - 1];
        const tailDistance = Math.hypot(tailEnd.x - tail.stop.x, tailEnd.z - tail.stop.z);
        if (mapId === tailMap) {
          assert.ok(tailDistance >= TRAIN_HALF_LENGTH, `${mapId} 的首里端尾軌不足`);
        } else {
          assert.ok(tailDistance < 1e-6, `${mapId} 不該鋪首里端尾軌`);
        }
      }
      for (const bufferStop of yuiRailBufferStops(headRun)) {
        assert.ok(Number.isFinite(bufferStop.heading));
      }
    }
  });

  it('首里分區的機場端尾軌不再伸入美ら島の宿，終點以緩衝止衝擋收束', () => {
    const head = OKINAWA_RAIL_STATIONS[0];
    const tail = OKINAWA_RAIL_STATIONS[OKINAWA_RAIL_STATIONS.length - 1];
    const runs = yuiRailCurveRuns('shuri-oldtown');
    const headRun = runs[0];
    const tailRun = runs[runs.length - 1];
    const headStart = headRun.curve.points[0];
    assert.ok(Math.hypot(headStart.x - head.stop.x, headStart.z - head.stop.z) < 1e-6);
    assert.equal(headRun.bufferStopEnds.head, true);
    const tailEnd = tailRun.curve.points[tailRun.curve.points.length - 1];
    assert.ok(Math.hypot(tailEnd.x - tail.stop.x, tailEnd.z - tail.stop.z) >= TRAIN_HALF_LENGTH);
    assert.equal(yuiRailBufferStops(headRun).length, 2, '首里分區的兩端都要有緩衝止衝擋');
  });

  it('首里分區與乘車演出的樑體、樑底飾帶與橋墩都不碰美ら島の宿的屋簷與牆面', () => {
    const runs = [...yuiRailCurveRuns('shuri-oldtown'), ...yuiRailCurveRuns(null)];
    for (const run of runs) {
      for (let step = 0; step <= 900; step += 1) {
        const point = run.curve.getPointAt(step / 900);
        const tangent = run.curve.getTangentAt(step / 900);
        const heading = Math.atan2(tangent.x, tangent.z);
        const roof = rectBoxClearance(point.x, point.z, heading, 0.12, BEAM_HALF, SHURI_MINSHUKU_ROOF_FOOTPRINT);
        const wall = rectBoxClearance(point.x, point.z, heading, 0.12, BEAM_HALF, SHURI_MINSHUKU_OBSTACLE);
        assert.ok(roof > 0.25, `軌道梁在 (${point.x.toFixed(2)}, ${point.z.toFixed(2)}) 離民宿屋簷只剩 ${roof.toFixed(2)}m`);
        assert.ok(wall > 0.25, `軌道梁在 (${point.x.toFixed(2)}, ${point.z.toFixed(2)}) 離民宿牆面只剩 ${wall.toFixed(2)}m`);
      }
    }
    for (const pillar of yuiRailPillars('shuri-oldtown')) {
      const roof = rectBoxClearance(pillar.x, pillar.z, 0, 0.21, 0.21, SHURI_MINSHUKU_ROOF_FOOTPRINT);
      const wall = rectBoxClearance(pillar.x, pillar.z, 0, 0.21, 0.21, SHURI_MINSHUKU_OBSTACLE);
      assert.ok(roof > 0.3, `橋墩 (${pillar.x.toFixed(2)}, ${pillar.z.toFixed(2)}) 離屋簷只剩 ${roof.toFixed(2)}m`);
      assert.ok(wall > 0.3, `橋墩 (${pillar.x.toFixed(2)}, ${pillar.z.toFixed(2)}) 離牆面只剩 ${wall.toFixed(2)}m`);
    }
  });

  it('月台只屬於自己的分區地圖：別張地圖不會出現踩得到的幽靈月台', () => {
    const shuri = OKINAWA_RAIL_STATIONS.find((station) => station.id === 'shuri')!;
    const shuriFrame = railStationFrame('shuri');
    const platformCenter = {
      x: shuri.stop.x + shuriFrame.normalX * (shuri.platformInset + shuri.platformWidth / 2),
      z: shuri.stop.z + shuriFrame.normalZ * (shuri.platformInset + shuri.platformWidth / 2),
    };
    assert.equal(okinawaSceneHeightAt('shuri-oldtown', platformCenter.x, platformCenter.z), OKINAWA_RAIL_PLATFORM_Y);
    assert.equal(okinawaSceneHeightAt('makishi-dori', platformCenter.x, platformCenter.z), 0);
    const stationMapHeight = okinawaSceneHeightAt('naha-airport', platformCenter.x, platformCenter.z);
    assert.ok(stationMapHeight >= 0 && stationMapHeight < OKINAWA_RAIL_PLATFORM_Y, '空港地圖不認得首里月台');
  });
});
