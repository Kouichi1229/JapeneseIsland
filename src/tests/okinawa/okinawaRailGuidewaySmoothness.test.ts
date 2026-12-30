import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { OKINAWA_RAIL_STATION_IDS } from '@/data/okinawa/railStations';
import {
  createRailRide,
  railRideTrainTransform,
} from '@/features/okinawa/engine/okinawaYuiRailRide';
import {
  OKINAWA_RAIL_STATION_PROGRESS,
  OKINAWA_RAIL_LENGTH,
} from '@/features/okinawa/engine/okinawaYuiRailPath';
import {
  OKINAWA_RAIL_BEAM_THICKNESS,
  OKINAWA_RAIL_BEAM_WIDTH,
} from '@/features/okinawa/engine/okinawaYuiRailLayout';
import {
  YUI_RAIL_ACCENT_HEIGHT,
  YUI_RAIL_GUIDEWAY_STEPS,
  YUI_RAIL_PILLAR_SPACING,
  YUI_RAIL_RUNNING_TRACK_OFFSET,
  YUI_RAIL_TRAIN_RIDE_OFFSET,
  buildYuiRailGuidewayGeometries,
  yuiRailCurveFractionAt,
  yuiRailCurveRuns,
  yuiRailPillars,
  yuiRailTrackPoseAt,
} from '@/components/islands/okinawa/rail/yuiRailTrackCurve';

const ROOT = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const stripComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

const GUIDE_MAPS = ['naha-airport', 'makishi-dori', 'shuri-oldtown'] as const;

describe('ゆいレール 高架軌道全圖平滑化', () => {
  it('三張分區地圖都能取得連續的 Catmull-Rom 軌道曲線段', () => {
    for (const mapId of GUIDE_MAPS) {
      const runs = yuiRailCurveRuns(mapId);
      assert.ok(runs.length > 0, `${mapId} 沒有任何軌道段`);
      for (const run of runs) {
        assert.ok(run.curve.points.length >= 2, `${mapId} 軌道段取樣點不足`);
      }
    }
    const full = yuiRailCurveRuns(null);
    assert.equal(full.length, 1);
    assert.ok(full[0].curve.points.length > 100, '全線必須以密集控制點建立平滑曲線');
  });

  it('軌道高度與切線沿線連續，沒有階梯式跳動', () => {
    let previous = yuiRailTrackPoseAt(0);
    let maxRise = 0;
    let maxTurn = 0;
    for (let step = 1; step <= 400; step += 1) {
      const pose = yuiRailTrackPoseAt(step / 400);
      maxRise = Math.max(maxRise, Math.abs(pose.y - previous.y));
      let turn = pose.heading - previous.heading;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      maxTurn = Math.max(maxTurn, Math.abs(turn));
      previous = pose;
    }
    assert.ok(maxRise < 0.2, `相鄰斷面高低差 ${maxRise.toFixed(3)}m，仍有階梯感`);
    assert.ok(maxTurn < 0.2, `相鄰斷面轉向 ${maxTurn.toFixed(3)} rad，曲線不平滑`);
  });

  it('橋墩頂端精準貼住軌道樑底面，且落在曲線上', () => {
    const pillars = yuiRailPillars(null);
    assert.ok(pillars.length > 5);
    const samples = Array.from({ length: 4001 }, (_, index) => yuiRailTrackPoseAt(index / 4000));
    for (const pillar of pillars) {
      const nearest = samples.reduce((best, pose) => (
        Math.hypot(pose.x - pillar.x, pose.z - pillar.z) < Math.hypot(best.x - pillar.x, best.z - pillar.z) ? pose : best
      ));
      assert.ok(Math.hypot(nearest.x - pillar.x, nearest.z - pillar.z) < 0.02, '橋墩偏離軌道中心線');
      // 樑底是「樑體＋朱紅飾帶」的下緣；擠出斷面垂直於切線，斜樑的垂直高度要乘上俯仰的餘弦。
      const underside = nearest.y
        - (OKINAWA_RAIL_BEAM_THICKNESS / 2 + YUI_RAIL_ACCENT_HEIGHT) * Math.cos(nearest.pitch);
      assert.ok(pillar.top >= underside - 1e-6, `橋墩頂 ${pillar.top.toFixed(3)} 懸空在樑底 ${underside.toFixed(3)} 之下`);
      assert.ok(
        pillar.top <= nearest.y - OKINAWA_RAIL_BEAM_THICKNESS / 2 + 1e-6,
        `橋墩頂 ${pillar.top.toFixed(3)} 穿出樑底 ${(nearest.y - OKINAWA_RAIL_BEAM_THICKNESS / 2).toFixed(3)}`,
      );
      assert.ok(pillar.height > 0 && pillar.top === pillar.height);
    }
  });

  it('列車位置、朝向與俯仰都查同一條曲線，且與乘車狀態機一致', () => {
    for (const stationId of OKINAWA_RAIL_STATION_IDS) {
      const transform = railRideTrainTransform(createRailRide(stationId, stationId));
      const pose = yuiRailTrackPoseAt(transform.pathProgress);
      assert.ok(Math.hypot(pose.x - transform.x, pose.z - transform.z) < 0.02, `${stationId} 列車與曲線走位`);
      assert.ok(Math.abs(pose.y + YUI_RAIL_TRAIN_RIDE_OFFSET - transform.y) < 0.02, `${stationId} 列車高度與曲線不符`);
      assert.ok(Math.abs(OKINAWA_RAIL_STATION_PROGRESS[stationId] - transform.pathProgress) < 1e-9);
    }
    const climb = yuiRailTrackPoseAt(0.35);
    assert.ok(Number.isFinite(climb.pitch) && Math.abs(climb.pitch) < Math.PI / 4);
    const reversed = yuiRailTrackPoseAt(0.35, true);
    assert.ok(Math.abs(Math.abs(reversed.heading - climb.heading) - Math.PI) < 1e-9, '反向搭乘車頭必須轉 180°');
  });

  it('軌道樑、朱紅飾帶與兩條走行軌都沿曲線擠出，沒有方塊階梯', () => {
    const run = yuiRailCurveRuns('makishi-dori')[0];
    const geometries = buildYuiRailGuidewayGeometries(run.curve);
    const beamPositions = geometries.beam.getAttribute('position');
    assert.ok(beamPositions.count > YUI_RAIL_GUIDEWAY_STEPS * 4, '樑體必須是連續擠出的曲面');
    let maxY = -Infinity;
    let minY = Infinity;
    for (let index = 0; index < beamPositions.count; index += 1) {
      minY = Math.min(minY, beamPositions.getY(index));
      maxY = Math.max(maxY, beamPositions.getY(index));
    }
    assert.ok(maxY > minY + 0.2, '樑體必須有高度變化（爬坡／降樑）');
    assert.equal(geometries.tracks.length, 2);
    assert.ok(geometries.tracks.every((geometry) => geometry.getAttribute('position').count > YUI_RAIL_GUIDEWAY_STEPS * 4));
    assert.ok(YUI_RAIL_ACCENT_HEIGHT > 0.05 && YUI_RAIL_RUNNING_TRACK_OFFSET > 0);
    assert.ok(YUI_RAIL_PILLAR_SPACING >= 3 && OKINAWA_RAIL_LENGTH > YUI_RAIL_PILLAR_SPACING);
    geometries.beam.dispose();
    geometries.accent.dispose();
    for (const track of geometries.tracks) track.dispose();
  });

  it('擠出分段數落在 120～160，且以 CatmullRomCurve3 建立', () => {
    assert.ok(YUI_RAIL_GUIDEWAY_STEPS >= 120 && YUI_RAIL_GUIDEWAY_STEPS <= 160, `steps = ${YUI_RAIL_GUIDEWAY_STEPS}`);
    const source = stripComments(read('src/components/islands/okinawa/rail/yuiRailTrackCurve.ts'));
    assert.ok(/CatmullRomCurve3/.test(source), '必須使用 THREE.CatmullRomCurve3');
    assert.ok(/ExtrudeGeometry/.test(source), '必須使用 THREE.ExtrudeGeometry');
    assert.ok(/getPointAt/.test(source) && /getTangentAt/.test(source), '列車與橋墩必須查曲線的 getPointAt／getTangentAt');
  });

  it('導軌元件不再以水平方塊拼接軌道梁', () => {
    const guideway = stripComments(read('src/components/islands/okinawa/rail/OkinawaRailGuideway.tsx'));
    assert.equal(/OKINAWA_RAIL_BEAM_WIDTH/.test(guideway), false, '導軌不得再用固定寬度方塊拼樑');
    assert.equal(/\bSEGMENT_STEP\b/.test(guideway), false, '導軌不得再有分段步進');
    assert.ok(/buildYuiRailGuidewayGeometries/.test(guideway));
    assert.ok(/yuiRailPillars/.test(guideway));
    assert.ok(/dispose\(\)/.test(guideway), '動態幾何必須在卸載時釋放');
    assert.ok(OKINAWA_RAIL_BEAM_WIDTH > 0 && OKINAWA_RAIL_BEAM_THICKNESS > 0);
  });

  it('軌道配色符合沖繩單軌：暖灰白樑、朱紅飾帶、深灰走行軌', () => {
    const palette = read('src/components/islands/okinawa/zones/okinawaPalette.ts');
    assert.ok(/#E5E2DC/.test(palette), '樑體必須是暖灰白色 #E5E2DC');
    assert.ok(/#C93B2B/.test(palette), '飾帶必須是朱紅色 #C93B2B');
    assert.ok(/#3A3D40/.test(palette), '走行軌必須是深灰黑 #3A3D40');
    const guideway = read('src/components/islands/okinawa/rail/OkinawaRailGuideway.tsx');
    assert.ok(/M\.railBeam/.test(guideway) && /M\.railAccent/.test(guideway) && /M\.railTrack/.test(guideway));
  });

  it('弧長比例換算在首尾精準回到 0 與 1', () => {
    assert.equal(yuiRailCurveFractionAt(0), 0);
    assert.equal(yuiRailCurveFractionAt(1), 1);
    assert.equal(yuiRailCurveFractionAt(-3), 0);
    assert.equal(yuiRailCurveFractionAt(9), 1);
  });
});
