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
  TATEYAMA_TRAILHEAD,
} from '../../data/world/tateyamaLayout';
import { kurobeDamParts } from '../../features/world/engine/tateyamaDamParts';
import { mikurigaikeParts } from '../../features/world/engine/tateyamaLakeParts';
import { tateyamaSnowCorridorParts } from '../../features/world/engine/tateyamaSnowParts';
import { TRAILHEAD_ROOF_BASE, tateyamaTrailheadParts } from '../../features/world/engine/tateyamaTrailheadParts';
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
    // 雪壁上的實體刻度牌也要有 15m／18m 兩塊。
    assert.deepEqual(TATEYAMA_SNOW_CORRIDOR.markers.map((marker) => marker.label), ['15', '18']);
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

  it('② 黑部水壩：中央兩座洩洪門斜射白練、壩下水潭與七彩彩虹光帶', () => {
    const parts = kurobeDamParts();
    const gates = parts.find((group) => group.material.color === KUROBE_DAM.gateColor);
    assert.ok(gates && gates.poses.length === KUROBE_DAM.gates.length, '洩洪閘門數量不符');
    const jets = parts.find((group) => group.material.color === KUROBE_DAM.jetColor);
    assert.ok(jets && jets.poses.length === KUROBE_DAM.gates.length, '白色泡沫水柱數量不符');
    for (const pose of jets!.poses) {
      const rotation = pose.rotation?.[0] ?? 0;
      assert.ok(rotation < -Math.PI / 2, '水柱必須是斜射而下的白練，不是直立水柱');
    }
    const pool = parts.filter((group) => ([KUROBE_DAM.poolColor, KUROBE_DAM.poolDeepColor] as readonly string[]).includes(group.material.color));
    assert.equal(pool.length, 2, '壩下要有深藍綠水潭（深淺兩層）');
    const rainbow = parts.filter((group) => RAINBOW.has(group.material.color.toLowerCase()));
    assert.equal(rainbow.length, KUROBE_DAM.rainbowColors.length, '彩虹要有七彩');
    for (const group of rainbow) {
      assert.equal(group.material.transparent, true, '彩虹必須半透明');
      assert.ok((group.material.opacity ?? 1) < 0.5, '彩虹太不透明，會蓋住壩體');
      assert.equal(group.material.depthWrite, false, '半透明彩虹不可寫入深度');
    }
    // 彩虹落在水霧上方。
    const rainbowY = poseMatrix(rainbow[0].poses[0])[13];
    assert.ok(rainbowY > 0.2, '彩虹必須懸在水霧上方');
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

  it('③ 室堂平：立山連峰環繞島嶼後方，岩壁與殘雪交錯', () => {
    const peaks = MIKURIGAIKE.peaks;
    assert.ok(peaks.length >= 5, '立山連峰至少五座');
    for (const peak of peaks) {
      assert.ok(peak.z < -1.2, '山峰必須退到島嶼後方，不可插在平地中央');
      assert.ok(peak.height >= 1.5, '山峰太矮，稱不上連峰');
    }
    // 中央峰最高，向兩側遞減。
    const centerIndex = peaks.reduce((best, peak, index) => (peak.height > peaks[best].height ? index : best), 0);
    assert.ok(centerIndex > 0 && centerIndex < peaks.length - 1, '最高峰必須在連峰中央');
    const parts = mikurigaikeParts();
    const rock = parts.filter((group) => ([MIKURIGAIKE.peakRockColor, MIKURIGAIKE.peakRockDarkColor] as readonly string[]).includes(group.material.color));
    assert.ok(rock.length >= 2, '山體必須有深灰岩壁分層');
    const snow = parts.filter((group) => group.material.color === MIKURIGAIKE.snowColor);
    assert.ok(snow.length >= 1, '山頂缺少白色殘雪');
    assert.equal(rock.reduce((sum, group) => sum + group.poses.length, 0), peaks.length, '岩峰數量與資料不符');
  });

  it('③ 室堂平：環湖木棧道與觀景平台有實際支撐，雷鳥與偃松點綴湖畔', () => {
    const parts = mikurigaikeParts();
    const planks = parts.find((group) => group.material.color === MIKURIGAIKE.boardwalk.color
      && group.poses.length === MIKURIGAIKE.boardwalk.planks);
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

  it('島心地標改成實心山小屋，不再有白方塊與懸空灰薄板', () => {
    const worldLandmarks = read('src/components/world/scenes/WorldLandmarks.tsx');
    assert.doesNotMatch(worldLandmarks, /case 'snow-corridor': return <group>[\s\S]{0,600}boxGeometry/, '舊的抽象方塊地標必須拆除');
    assert.match(worldLandmarks, /case 'snow-corridor':[\s\S]{0,320}<TateyamaTrailheadLandmark/);
    const parts = tateyamaTrailheadParts();
    // 屋簷下緣比牆頂低 0.15，山小屋屋頂完全封閉。
    const wallTop = 0.1 + TATEYAMA_TRAILHEAD.hut.wallHeight;
    assert.ok(TRAILHEAD_ROOF_BASE <= wallTop - 0.15 + 1e-9, '山小屋屋簷沒有包覆牆頂');
    const gables = parts.filter((group) => group.geometry === 'cylinder|1|1|1|3');
    assert.ok(gables.length > 0, '山小屋缺少實心三角形山牆');
    // 單柱立牌：木柱要夠高才撐得住牌面，且柱頂鎖在牌背。
    assert.ok(TATEYAMA_TRAILHEAD.sign.poleHeight >= 0.5, '站前立牌的木柱太短');
    for (const { group, pose } of collect(parts)) {
      assert.ok(poseBottom(group, pose) >= -0.02, `山小屋量體沉到地面以下（${group.geometry}）`);
    }
  });

  it('新增的 3D 片段檔都在 400 行以內且維持純 TS', () => {
    for (const path of [
      'src/features/world/engine/tateyamaSnowParts.ts',
      'src/features/world/engine/tateyamaDamParts.ts',
      'src/features/world/engine/tateyamaLakeParts.ts',
      'src/features/world/engine/tateyamaTrailheadParts.ts',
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
