import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KINJO_STONE_PATH } from '@/data/okinawa/kinjoStonePath';
import {
  KINJO_STONE_PATH_LAYOUT,
  KINJO_STONE_PATH_TURN_FILL_SLABS,
  distanceToKinjoStonePath,
} from '@/features/okinawa/engine/kinjoStonePath';
import {
  KINJO_STONE_PATH_END,
  KINJO_STONE_PATH_LANDINGS,
  KINJO_STONE_PATH_LENGTH,
  KINJO_STONE_PATH_RUN_FRAMES,
  KINJO_STONE_PATH_START,
  KINJO_STONE_PATH_TURN_S,
  kinjoStonePathHeightAt,
  kinjoStonePathPointAtS,
  kinjoStonePathProfileAtS,
  kinjoStonePathSurfaceAtS,
  projectOntoKinjoStonePath,
} from '@/features/okinawa/engine/kinjoStonePathProfile';
import { SHURI_STREET_PROPS, SHURI_YACHIMUN_WORKSHOP } from '@/data/okinawa/worldProps';
import { SHURI_MINSHUKU_OBSTACLE } from '@/data/okinawa/shuriMinshuku';
import { SHURI_CASTLE } from '@/data/okinawa/shuriCastle';
import { okinawaSceneHeightAt } from '@/features/okinawa/engine/okinawaSceneMaps';
import { shuriHillHeightAt } from '@/features/okinawa/engine/okinawaWalkSurface';

const read = (path: string) => readFileSync(path, 'utf8');
const stripComments = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/.*$/gm, '$1');

const GATE_POST_BOXES = [
  { minX: SHURI_CASTLE.gate.x - SHURI_CASTLE.gate.halfWidth, maxX: SHURI_CASTLE.gate.x - SHURI_CASTLE.gate.postInset + 0.2, minZ: SHURI_CASTLE.gate.z - 0.2, maxZ: SHURI_CASTLE.gate.z + 0.2 },
  { minX: SHURI_CASTLE.gate.x + SHURI_CASTLE.gate.postInset - 0.2, maxX: SHURI_CASTLE.gate.x + SHURI_CASTLE.gate.halfWidth, minZ: SHURI_CASTLE.gate.z - 0.2, maxZ: SHURI_CASTLE.gate.z + 0.2 },
];

function overlaps(
  a: { minX: number; maxX: number; minZ: number; maxZ: number },
  b: { minX: number; maxX: number; minZ: number; maxZ: number },
) {
  return !(a.maxX < b.minX || a.minX > b.maxX || a.maxZ < b.minZ || a.minZ > b.maxZ);
}

function runVector(run: readonly { x: number; z: number }[]) {
  const from = run[0];
  const to = run[run.length - 1];
  return { x: to.x - from.x, z: to.z - from.z, length: Math.hypot(to.x - from.x, to.z - from.z) };
}

function slabLateral(slab: { x: number; z: number }) {
  const projection = projectOntoKinjoStonePath(slab.x, slab.z);
  const point = kinjoStonePathPointAtS(projection.s);
  const rightX = Math.cos(point.yaw);
  const rightZ = -Math.sin(point.yaw);
  return {
    s: projection.s,
    offset: (slab.x - point.x) * rightX + (slab.z - point.z) * rightZ,
  };
}


function frameOffset(runIndex: number, slab: { x: number; z: number }) {
  const frame = KINJO_STONE_PATH_RUN_FRAMES[runIndex];
  const dx = frame.toX - frame.fromX;
  const dz = frame.toZ - frame.fromZ;
  const lengthSquared = dx * dx + dz * dz;
  const t = Math.min(1, Math.max(0, ((slab.x - frame.fromX) * dx + (slab.z - frame.fromZ) * dz) / lengthSquared));
  const px = frame.fromX + dx * t;
  const pz = frame.fromZ + dz * t;
  const rightX = Math.cos(frame.yaw);
  const rightZ = -Math.sin(frame.yaw);
  return {
    s: frame.startS + frame.length * t,
    offset: (slab.x - px) * rightX + (slab.z - pz) * rightZ,
  };
}

/** 世界座標是否落在某段步道 3m 寬的石板矩形內（含頭尾）。 */
function insideRunRect(runIndex: number, x: number, z: number, halfWidth = KINJO_STONE_PATH.width / 2) {
  const frame = KINJO_STONE_PATH_RUN_FRAMES[runIndex];
  const dx = frame.toX - frame.fromX;
  const dz = frame.toZ - frame.fromZ;
  const lengthSquared = dx * dx + dz * dz;
  const t = ((x - frame.fromX) * dx + (z - frame.fromZ) * dz) / lengthSquared;
  if (t < 0 || t > 1) return false;
  const px = frame.fromX + dx * t;
  const pz = frame.fromZ + dz * t;
  return Math.hypot(x - px, z - pz) <= halfWidth;
}

function luminance(hex: string) {
  const channels = hex.slice(1).match(/../g)!.map((value) => parseInt(value, 16) / 255);
  const linear = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

describe('金城町石疊道：連續不規則石板斜坡道', () => {
  const { slabs, bases, rocks, lanterns } = KINJO_STONE_PATH_LAYOUT;
  const [firstRun, secondRun] = KINJO_STONE_PATH.runs;
  const sign = SHURI_STREET_PROPS.signs.find((entry) => entry.text === KINJO_STONE_PATH.signText)!;
  const bounds = slabs.reduce((box, slab) => {
    const halfX = Math.abs(Math.cos(slab.yaw)) * slab.width / 2 + Math.abs(Math.sin(slab.yaw)) * slab.depth / 2;
    const halfZ = Math.abs(Math.sin(slab.yaw)) * slab.width / 2 + Math.abs(Math.cos(slab.yaw)) * slab.depth / 2;
    return {
      minX: Math.min(box.minX, slab.x - halfX),
      maxX: Math.max(box.maxX, slab.x + halfX),
      minZ: Math.min(box.minZ, slab.z - halfZ),
      maxZ: Math.max(box.maxZ, slab.z + halfZ),
    };
  }, { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity });

  it('木牌只有一塊，而且就立在步道起點旁的草地上（沒有壓在石板上）', () => {
    const signs = SHURI_STREET_PROPS.signs.filter((entry) => entry.text === KINJO_STONE_PATH.signText);
    assert.equal(signs.length, 1);
    assert.ok(sign, '找不到金城町石疊道木牌');
    const distance = distanceToKinjoStonePath(sign.x, sign.z);
    assert.ok(distance <= 2.2, `木牌離步道 ${distance.toFixed(2)}m，不算在步道口旁`);
    assert.ok(distance > KINJO_STONE_PATH.width / 2, '木牌插在石板中央');
    const startDistance = Math.hypot(KINJO_STONE_PATH_START.x - sign.x, KINJO_STONE_PATH_START.z - sign.z);
    assert.ok(startDistance <= 3.2, `步道起點離木牌 ${startDistance.toFixed(2)}m`);
  });

  it('L 型結構：兩段直角相接，第二段長 6m～8m、等寬 3.0m', () => {
    assert.equal(KINJO_STONE_PATH.runs.length, 2, '步道必須由兩段組成 L 型');
    assert.equal(firstRun.length, 2);
    assert.equal(secondRun.length, 2);
    assert.deepEqual(secondRun[0], firstRun[firstRun.length - 1], '兩段沒有在轉角相接');
    const a = runVector(firstRun);
    const b = runVector(secondRun);
    const dot = (a.x * b.x + a.z * b.z) / (a.length * b.length);
    assert.ok(Math.abs(dot) < 0.02, `轉角不是直角（dot=${dot.toFixed(3)}）`);
    assert.ok(b.length >= 6 && b.length <= 8, `第二段長 ${b.length.toFixed(2)}m，不在 6～8m`);
    assert.ok(KINJO_STONE_PATH_LENGTH >= 14 && KINJO_STONE_PATH_LENGTH <= 16, `總長 ${KINJO_STONE_PATH_LENGTH.toFixed(2)}m`);
    assert.equal(KINJO_STONE_PATH.width, 3.0);
    assert.ok(secondRun[1].x < secondRun[0].x, '第二段沒有往西側草地轉彎');
    assert.ok(KINJO_STONE_PATH_END.z > secondRun[0].z, '第二段沒有往內陸草地延伸');
  });

  it('整條步道連續可走：中心線與整個 3.0m 寬度都有板面高度，沒有缺角破洞', () => {
    for (let s = 0; s <= KINJO_STONE_PATH_LENGTH; s += 0.05) {
      const point = kinjoStonePathPointAtS(s);
      assert.ok(
        Math.abs(kinjoStonePathHeightAt(point.x, point.z) - kinjoStonePathSurfaceAtS(s)) < 1e-9,
        `弧長 ${s.toFixed(2)}m 的中心線高度不連續`,
      );
      for (let offset = -1.45; offset <= 1.45; offset += 0.1) {
        const x = point.x + Math.cos(point.yaw) * offset;
        const z = point.z - Math.sin(point.yaw) * offset;
        assert.ok(
          Math.abs(kinjoStonePathHeightAt(x, z) - kinjoStonePathSurfaceAtS(s)) < 1e-9,
          `弧長 ${s.toFixed(2)}m、橫向 ${offset.toFixed(2)}m 出現破洞`,
        );
      }
    }
  });

  it('斜坡平順爬升再緩降：沒有突然的階差，轉角石台最高', () => {
    let previous = kinjoStonePathProfileAtS(0);
    for (let s = 0.05; s <= KINJO_STONE_PATH_LENGTH; s += 0.05) {
      const height = kinjoStonePathProfileAtS(s);
      assert.ok(Math.abs(height - previous) < 0.01, `弧長 ${s.toFixed(2)}m 出現 ${(height - previous).toFixed(3)}m 階差`);
      previous = height;
    }
    const turnHeight = kinjoStonePathProfileAtS(KINJO_STONE_PATH_TURN_S);
    assert.ok(Math.abs(turnHeight - KINJO_STONE_PATH.rise) < 1e-9);
    assert.ok(Math.abs(kinjoStonePathProfileAtS(0)) < 1e-9);
    assert.ok(Math.abs(kinjoStonePathProfileAtS(KINJO_STONE_PATH_LENGTH)) < 1e-9);
    assert.ok(turnHeight + KINJO_STONE_PATH.topLift > 0.3, '轉角石台太低，看不出斜坡');
  });

  it('行走高度真的接到首里地圖：板面高度沿斜坡抬升，兩端回到草地', () => {
    for (const s of [0, 1, 3, KINJO_STONE_PATH_TURN_S, 10, 13, KINJO_STONE_PATH_LENGTH]) {
      const point = kinjoStonePathPointAtS(s);
      const base = shuriHillHeightAt(point.x, point.z);
      const surface = kinjoStonePathSurfaceAtS(s);
      assert.ok(Math.abs(okinawaSceneHeightAt('shuri-oldtown', point.x, point.z) - Math.max(base, surface)) < 1e-9);
    }
    assert.ok(Math.abs(kinjoStonePathSurfaceAtS(KINJO_STONE_PATH_TURN_S) - 0.4) < 1e-9);
    assert.ok(Math.abs(kinjoStonePathSurfaceAtS(0) - KINJO_STONE_PATH.topLift) < 1e-9);
  });

  it('石板排列不規則：每列 3～4 塊不等寬，列與列重疊、左右完整收邊', () => {
    assert.ok(slabs.length >= 80, `石板數量 ${slabs.length} 太少，鋪不出 15m 古道`);
    const rows = new Map<string, typeof slabs>();
    for (const slab of slabs) {
      const match = slab.id.match(/^kinjo-slab-(\d+)-(\d+)-/);
      assert.ok(match, `石板 ID ${slab.id} 無法辨識列號`);
      const key = `${match[1]}-${match[2]}`;
      const row = rows.get(key) ?? [];
      row.push(slab);
      rows.set(key, row);
    }
    const counts = new Set<number>();
    const widths = new Set<string>();
    const rowRun = new Map<string, number>();
    for (const [key, row] of rows) {
      const runIndex = Number(key.split('-')[0]);
      rowRun.set(key, runIndex);
      counts.add(row.length);
      const entries = row
        .map((slab) => ({ ...frameOffset(runIndex, slab), width: slab.width }))
        .sort((a, b) => a.offset - b.offset);
      assert.ok(entries[0].offset - entries[0].width / 2 <= -KINJO_STONE_PATH.width / 2 + 0.02, '步道左緣沒有收乾淨');
      const last = entries[entries.length - 1];
      assert.ok(last.offset + last.width / 2 >= KINJO_STONE_PATH.width / 2 - 0.02, '步道右緣沒有收乾淨');
      for (let index = 1; index < entries.length; index += 1) {
        const gap = entries[index].offset - entries[index].width / 2 - (entries[index - 1].offset + entries[index - 1].width / 2);
        assert.ok(gap <= 0.04 && gap >= -0.02, `第 ${index} 塊石板接縫 ${gap.toFixed(3)}m 過大`);
      }
      for (const entry of entries) widths.add(entry.width.toFixed(3));
    }
    assert.deepEqual([...counts].sort(), [3, 4], '每列不是 3～4 塊石板交錯');
    assert.ok(widths.size >= 8, '石板寬度太單一，看起來像棋盤格');
    const outlines = new Set(slabs.map((slab) => JSON.stringify(slab.outline)));
    assert.equal(outlines.size, slabs.length, '石板輪廓重複，仍會排成棋盤格');
    for (const slab of slabs) {
      assert.ok(slab.sides >= 5 && slab.sides <= 7, `石板 ${slab.id} 不是 5～7 邊的低多邊形`);
      assert.equal(slab.outline.length, slab.sides, `石板 ${slab.id} 的邊數與輪廓不一致`);
      for (const point of slab.outline) {
        assert.ok(Math.abs(point.x) <= slab.width / 2 + 0.06, `石板 ${slab.id} 橫向超出`);
        assert.ok(Math.abs(point.z) <= slab.depth / 2 + 0.06, `石板 ${slab.id} 縱向超出`);
      }
    }

    for (let runIndex = 0; runIndex < KINJO_STONE_PATH_RUN_FRAMES.length; runIndex += 1) {
      const frame = KINJO_STONE_PATH_RUN_FRAMES[runIndex];
      const runRows = [...rows.entries()].filter(([key]) => rowRun.get(key) === runIndex);
      const rowCenters = runRows
        .map(([, row]) => row.reduce((sum, slab) => sum + frameOffset(runIndex, slab).s, 0) / row.length)
        .sort((a, b) => a - b);
      const maxSpacing = Math.max(...rowCenters.slice(1).map((s, index) => s - rowCenters[index]));
      assert.ok(rowCenters[0] <= frame.startS + 0.4, '步道起點沒有鋪到');
      assert.ok(rowCenters[rowCenters.length - 1] >= frame.startS + frame.length - 0.4, '步道終點沒有鋪到');
      for (const [, row] of runRows) {
        assert.ok(Math.min(...row.map((slab) => slab.depth)) >= maxSpacing - 0.005, '列與列之間出現縫隙');
      }
    }
  });

  it('暖米灰／風化淺褐灰／淡青灰三色交錯，不形成棋盤格', () => {
    const tones = new Set(slabs.map((slab) => slab.tone));
    assert.ok(tones.size >= 3, '石材色階少於三種');
    for (const tone of tones) assert.ok(tone >= 0 && tone < KINJO_STONE_PATH.tones);
    assert.deepEqual(
      [...KINJO_STONE_PATH.stoneColors],
      ['#C8C2B6', '#B5ADA0', '#A6A9A2'],
      '石板色票必須是暖米灰、風化淺褐灰與淡青灰',
    );
    const levels = KINJO_STONE_PATH.stoneColors.map(luminance);
    assert.ok(Math.max(...levels) - Math.min(...levels) < 0.16, '石材色階對比過高，看起來不像天然石灰岩');

    const signatures = new Map<string, string>();
    for (const slab of slabs) {
      const match = slab.id.match(/^kinjo-slab-(\d+)-(\d+)-/);
      if (!match) continue;
      const key = `${match[1]}-${match[2]}`;
      signatures.set(key, (signatures.get(key) ?? '') + slab.tone);
    }
    assert.ok(new Set(signatures.values()).size >= Math.ceil(signatures.size * 0.6), '石板色階重複成規則棋盤格');
    assert.ok(new Set(signatures.values()).size > 2, '石板色階只有兩三種排列，太像棋盤格');
  });

  it('石板扁平淡化：厚度只有 0.04～0.08，頂面貼著行走高度', () => {
    for (const slab of slabs) {
      assert.ok(
        slab.thickness >= KINJO_STONE_PATH.minStoneThickness - 1e-9
        && slab.thickness <= KINJO_STONE_PATH.maxStoneThickness + 1e-9,
        `石板 ${slab.id} 厚度 ${slab.thickness.toFixed(3)} 不是扁平石板`,
      );
      assert.ok(slab.thickness <= 0.08, `石板 ${slab.id} 太厚，會像直立的墓碑`);
    }
    assert.ok(Math.max(...slabs.map((slab) => slab.thickness)) - Math.min(...slabs.map((slab) => slab.thickness)) > 0.01);
  });

  it('石板貼著斜坡與連續石基座，不會浮空', () => {
    assert.ok(bases.length >= 30, '石基座太少，無法撐住整條步道');
    const baseSamples = bases.map((base) => ({ ...slabLateral(base), topY: base.topY }));
    for (const slab of slabs) {
      const { s } = slabLateral(slab);
      assert.ok(Math.abs(slab.topY - kinjoStonePathSurfaceAtS(s)) < 1e-9, '石板沒有貼著斜坡頂面');
      const nearby = baseSamples.filter((base) => Math.abs(base.s - s) <= 0.55);
      assert.ok(nearby.length > 0, '石板底下沒有石基座');
      const baseTop = Math.max(...nearby.map((base) => base.topY));
      assert.ok(baseTop >= slab.topY - slab.thickness - 1e-9, '石板下緣浮在石基座上方');
    }
    for (const base of bases) assert.ok(base.topY > -0.1 && base.topY < KINJO_STONE_PATH.rise, '石基座高度超出步道');
  });

  it('起點、轉角與終點都有完整圓形石台，邊緣沒有缺角', () => {
    assert.deepEqual(KINJO_STONE_PATH_LANDINGS.map((landing) => landing.id), ['start', 'turn', 'end']);
    for (const landing of KINJO_STONE_PATH_LANDINGS) {
      assert.ok(Math.abs(landing.radius - KINJO_STONE_PATH.turnRadius) < 1e-9);
      assert.ok(Math.abs(landing.y - kinjoStonePathSurfaceAtS(
        landing.id === 'start' ? 0 : landing.id === 'turn' ? KINJO_STONE_PATH_TURN_S : KINJO_STONE_PATH_LENGTH,
      )) < 1e-9);
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
        const x = landing.x + Math.cos(angle) * (landing.radius - 0.1);
        const z = landing.z + Math.sin(angle) * (landing.radius - 0.1);
        if (projectOntoKinjoStonePath(x, z).distance <= KINJO_STONE_PATH.width / 2) continue;
        assert.ok(Math.abs(kinjoStonePathHeightAt(x, z) - landing.y) < 1e-9, `${landing.id} 石台邊緣有缺角`);
      }
    }
  });

  it('石燈籠分開完整：四座、彼此不黏連、不擋在路中央', () => {
    assert.equal(lanterns.length, 4, '兩段各需兩座石燈籠');
    for (let index = 0; index < lanterns.length; index += 1) {
      const lantern = lanterns[index];
      assert.ok(distanceToKinjoStonePath(lantern.x, lantern.z) >= KINJO_STONE_PATH.width / 2 + 0.5, '石燈籠擋在步道中央');
      assert.ok(Math.hypot(lantern.x, lantern.z) <= 22, '石燈籠立到海岸線外');
      assert.ok(Math.hypot(lantern.x - sign.x, lantern.z - sign.z) >= 1.2, '石燈籠撞到木牌');
      for (let other = index + 1; other < lanterns.length; other += 1) {
        const distance = Math.hypot(lantern.x - lanterns[other].x, lantern.z - lanterns[other].z);
        assert.ok(distance >= KINJO_STONE_PATH.lanterns.minSeparation, `石燈籠 ${index} 與 ${other} 只隔 ${distance.toFixed(2)}m`);
      }
    }
  });

  it('天然小石塊站在步道外側草地上，不壓到石板', () => {
    assert.ok(rocks.length >= 6, '石疊道兩側的小石塊太少');
    for (const rock of rocks) {
      assert.ok(rock.scale >= 0.12 && rock.scale <= 0.34, `小石塊尺寸 ${rock.scale} 不合理`);
      assert.ok(
        distanceToKinjoStonePath(rock.x, rock.z) >= KINJO_STONE_PATH.width / 2 + rock.scale,
        '小石塊壓在石板上',
      );
      assert.equal(shuriHillHeightAt(rock.x, rock.z), 0, '小石塊掉到坡面外');
      assert.ok(Math.hypot(rock.x - sign.x, rock.z - sign.z) >= 0.7, '小石塊撞到木牌');
    }
  });

  it('包圍盒不碰守禮門門柱與民宿，也不和陶藝工坊穿模', () => {
    const workshop = SHURI_YACHIMUN_WORKSHOP.origin;
    const nearest = Math.min(...slabs.map((slab) => Math.hypot(slab.x - workshop.x, slab.z - workshop.z)));
    assert.ok(nearest >= 4.8, `步道離工坊只有 ${nearest.toFixed(2)}m`);
    const cosW = Math.cos(SHURI_YACHIMUN_WORKSHOP.rotation);
    const sinW = Math.sin(SHURI_YACHIMUN_WORKSHOP.rotation);
    const workshopCorner = (lx: number, lz: number) => ({
      x: workshop.x + SHURI_YACHIMUN_WORKSHOP.scale * (lx * cosW + lz * sinW),
      z: workshop.z + SHURI_YACHIMUN_WORKSHOP.scale * (-lx * sinW + lz * cosW),
    });
    for (const [lx, lz] of [[-1.35, -1.0], [1.65, -1.0], [-1.35, 3.05], [1.65, 3.05]] as const) {
      const corner = workshopCorner(lx, lz);
      assert.ok(distanceToKinjoStonePath(corner.x, corner.z) >= 3.5, '工坊外框貼到石疊道');
    }
    for (const post of GATE_POST_BOXES) {
      assert.equal(overlaps(bounds, post), false, '步道壓進守禮門門柱');
    }
    assert.equal(overlaps(bounds, SHURI_MINSHUKU_OBSTACLE), false, '步道壓進民宿');
  });

  it('花草與棕櫚都讓開石板步道，不會從石板中間長出來', () => {
    const props = [
      ...SHURI_STREET_PROPS.hibiscus.map((prop) => ({ ...prop, kind: 'hibiscus' })),
      ...SHURI_STREET_PROPS.palms.map((prop) => ({ ...prop, kind: 'palm' })),
    ];
    for (const prop of props) {
      const nearest = Math.min(...slabs.map((slab) => {
        const halfX = Math.abs(Math.cos(slab.yaw)) * slab.width / 2 + Math.abs(Math.sin(slab.yaw)) * slab.depth / 2;
        const halfZ = Math.abs(Math.sin(slab.yaw)) * slab.width / 2 + Math.abs(Math.cos(slab.yaw)) * slab.depth / 2;
        const dx = Math.max(Math.abs(prop.x - slab.x) - halfX, 0);
        const dz = Math.max(Math.abs(prop.z - slab.z) - halfZ, 0);
        return Math.hypot(dx, dz);
      }));
      assert.ok(nearest >= 0.2, `${prop.kind}（${prop.x}, ${prop.z}）長在石板步道上`);
    }
  });

  it('3D 場景鋪出扁平不規則石板、苔綠底板、夾道與入口立牌，沒有直立擠出與水泥長牆', () => {
    const zone = stripComments(read('src/components/islands/okinawa/zones/ShuriStreetZone.tsx'));
    assert.match(zone, /<KinjoStonePath \/>/);
    const kinjoDir = 'src/components/islands/okinawa/zones/shuri/kinjo';
    const source = [
      'src/components/islands/okinawa/zones/shuri/KinjoStonePath.tsx',
      `${kinjoDir}/kinjoPaving.tsx`,
      `${kinjoDir}/kinjoProps.tsx`,
      `${kinjoDir}/kinjoLane.tsx`,
      `${kinjoDir}/kinjoEntranceSign.tsx`,
      `${kinjoDir}/kinjoStoneMark.tsx`,
      `${kinjoDir}/kinjoInstancing.tsx`,
      `${kinjoDir}/kinjoMaterials.ts`,
    ].map((path) => stripComments(read(path))).join('\n');
    assert.match(source, /KINJO_STONE_PATH_LAYOUT/);
    assert.match(source, /slabGeometries|KINJO_STONE_PATH_LAYOUT\.slabs/);
    assert.match(source, /KINJO_STONE_PATH_LAYOUT\.curbs/);
    assert.match(source, /lanterns\.map/);
    assert.match(source, /CylinderGeometry/);
    assert.match(source, /instancedMesh/);
    assert.equal(/ExtrudeGeometry|KinjoSlab/.test(source), false, '石板仍是直立的擠出方塊');
    assert.equal(/kinjo-wall/.test(source.replace(/kinjo-wall-/g, '')), false, '3D 場景還留著水泥長牆 mesh');
    assert.match(source, /IshigantoStone/, '缺少石敢當石碑');
    assert.match(source, /LANE\.ishiganto\.text/, '石敢當必須直排「石敢當」三個字');
    assert.match(source, /createVerticalTextTexture/, '立牌與石敢當必須用 CanvasTexture 直排文字');
  });

  it('轉彎內側的路緣石不再橫跨石板路面，前後兩段鋪面無縫連通', () => {
    for (const curb of KINJO_STONE_PATH_LAYOUT.curbs) {
      const crossesPavement = insideRunRect(0, curb.x, curb.z) || insideRunRect(1, curb.x, curb.z);
      assert.equal(
        crossesPavement,
        false,
        `路緣石 (${curb.x.toFixed(2)}, ${curb.z.toFixed(2)}) 橫跨在石板路面上`,
      );
    }
  });

  it('轉彎外側深綠色圓弧補上連續路緣石護邊，左右外框完整閉合', () => {
    const center = kinjoStonePathPointAtS(KINJO_STONE_PATH_TURN_S);
    const radius = KINJO_STONE_PATH.width / 2 + KINJO_STONE_PATH.curb.offset;
    const curbs = KINJO_STONE_PATH_LAYOUT.curbs;
    for (let deg = -150; deg <= -60; deg += 5) {
      const angle = (deg * Math.PI) / 180;
      const x = center.x + Math.cos(angle) * radius;
      const z = center.z + Math.sin(angle) * radius;
      const nearest = Math.min(...curbs.map((curb) => Math.hypot(curb.x - x, curb.z - z)));
      assert.ok(nearest < 0.3, `外側圓弧 ${deg}° 缺少路緣石收邊（最近 ${nearest.toFixed(2)}m）`);
    }
  });

  it('轉角空曠底板補鋪不規則石灰岩板，全部落在圓台內且不壓到主步道', () => {
    assert.ok(KINJO_STONE_PATH_TURN_FILL_SLABS.length >= 4, '轉角補鋪石板太少');
    const center = kinjoStonePathPointAtS(KINJO_STONE_PATH_TURN_S);
    const surface = kinjoStonePathSurfaceAtS(KINJO_STONE_PATH_TURN_S);
    for (const slab of KINJO_STONE_PATH_TURN_FILL_SLABS) {
      assert.ok(slab.sides >= 5 && slab.sides <= 7, `${slab.id} 不是 5～7 邊的低多邊形`);
      assert.ok(slab.thickness >= 0.04 && slab.thickness <= 0.08, `${slab.id} 厚度不對`);
      assert.ok(Math.abs(slab.topY - surface) < 0.02, `${slab.id} 沒有貼齊轉角台面`);
      const radius = Math.hypot(slab.x - center.x, slab.z - center.z);
      assert.ok(radius > 0.4 && radius < KINJO_STONE_PATH.turnRadius, `${slab.id} 跑到圓台外`);
      const angle = (Math.atan2(slab.z - center.z, slab.x - center.x) * 180) / Math.PI;
      assert.ok(angle <= -60 && angle >= -150, `${slab.id} 不在轉角外側圓弧`);
      assert.equal(
        insideRunRect(0, slab.x, slab.z) || insideRunRect(1, slab.x, slab.z),
        false,
        `${slab.id} 壓在兩段主步道的石板上`,
      );
    }
    const tones = new Set(KINJO_STONE_PATH_TURN_FILL_SLABS.map((slab) => slab.tone));
    assert.ok(tones.size >= 2, '補鋪石板顏色太單一');
  });
});
