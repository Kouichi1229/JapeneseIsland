/**
 * 御台場最終造景收尾：前排商場立面的店面／燈箱／女兒牆，以及岸邊水紋與公園家具的推算
 * （純數學，禁 three／React）。
 *
 * 施工單要求「消除前排建築的純色方塊積木感」：
 * ・一樓補齊一整排玻璃櫥窗（含窗台與窗框，逐片內縮 5cm 不與牆面共面）；
 * ・一樓與二樓之間補一條招牌燈箱（發光面板＋上下收邊條）；
 * ・屋頂補一圈有厚度的女兒牆邊框（前緣＋左右兩側，往外凸出 6cm 做出簷口陰影）。
 *
 * 同一個模組也負責岸邊半透明白色水紋與公園木長椅／復古路燈的座標，
 * 幾何片段（`odaibaParkFrontageParts`）與守門測試都讀這一份。
 */
import {
  ODAIBA_PARK_AQUA_CITY as AQUA,
  ODAIBA_PARK_DECKS as DECKS,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_LAWN_SET as LAWN,
  ODAIBA_PARK_MALL_FACADE_DETAIL as DETAIL,
  ODAIBA_PARK_SHORE_FOAM as FOAM,
} from '../../../data/world/odaibaParkFrontage';
import { getOdaibaParkTerrainHeight, odaibaParkShoreZ } from './odaibaParkTerrain';

type Mall = typeof AQUA | typeof DECKS;

const GROUND_Y = ODAIBA_PARK_SURFACE.ground;

/** 兩棟前排商場（白色 AQUA CITY／棕色 DECKS）的識別碼與量體。 */
export function odaibaParkFrontageMalls(): Array<{ id: 'aquaCity' | 'decks'; mall: Mall; floors: number }> {
  return [
    { id: 'aquaCity', mall: AQUA, floors: AQUA.floors },
    { id: 'decks', mall: DECKS, floors: DECKS.floors },
  ];
}

/**
 * 一樓玻璃櫥窗：沿著立面等距排開的店面玻璃與窗台。
 *
 * 每一片都從 `frontZ` 往內縮 `shopfront.inset`，因此玻璃面不會與商場外牆共面；
 * 兩端各留一段實牆，櫥窗不會插進建築轉角。
 */
export function odaibaParkMallShopfronts() {
  const panel = DETAIL.shopfront;
  const step = panel.panelWidth + panel.gap;
  return odaibaParkFrontageMalls().flatMap(({ id, mall }) => {
    const frontZ = mall.z - mall.depth / 2;
    const usable = mall.width - panel.edgeMargin * 2;
    const count = Math.max(1, Math.floor((usable + panel.gap) / step));
    const span = count * panel.panelWidth + (count - 1) * panel.gap;
    const startX = mall.x - span / 2 + panel.panelWidth / 2;
    return Array.from({ length: count }, (_, index) => ({
      id,
      x: startX + index * step,
      z: frontZ - panel.inset,
      centerY: GROUND_Y + panel.sillHeight + panel.height / 2,
      sillY: GROUND_Y + panel.sillHeight - panel.sillThickness / 2,
      width: panel.panelWidth,
      height: panel.height,
    }));
  });
}

/** 一樓招牌燈箱：一整條發光面板（左右各內縮 `fascia.inset`）＋上下收邊條。 */
export function odaibaParkMallFascia() {
  const fascia = DETAIL.fascia;
  return odaibaParkFrontageMalls().map(({ id, mall }) => {
    const frontZ = mall.z - mall.depth / 2;
    return {
      id,
      x: mall.x,
      z: frontZ - fascia.outset,
      y: GROUND_Y + fascia.y + fascia.height / 2,
      width: mall.width - fascia.inset * 2,
      height: fascia.height,
      thickness: fascia.thickness,
    } as const;
  });
}

/** 屋頂女兒牆：沿屋頂前緣與左右兩側的一整圈邊框（三面，背面朝向街區省略）。 */
export function odaibaParkMallRoofParapets() {
  const { height, thickness, overhang } = DETAIL.parapet;
  return odaibaParkFrontageMalls().flatMap(({ id, mall }) => {
    const topY = GROUND_Y + mall.height;
    const halfW = mall.width / 2 + overhang;
    const halfD = mall.depth / 2 + overhang;
    return [
      { id, edge: 'front', x: mall.x, z: mall.z - halfD, y: topY + height / 2, size: [halfW * 2, height, thickness] as const },
      { id, edge: 'left', x: mall.x - halfW, z: mall.z, y: topY + height / 2, size: [thickness, height, halfD * 2] as const },
      { id, edge: 'right', x: mall.x + halfW, z: mall.z, y: topY + height / 2, size: [thickness, height, halfD * 2] as const },
    ];
  });
}

/** 岸邊半透明白色水紋：沿水際線鋪一整條連續的浪花帶（每段交疊，不會斷成一格格）。 */
export function odaibaParkShoreFoam() {
  const span = (FOAM.toX - FOAM.fromX) / FOAM.segments;
  return Array.from({ length: FOAM.segments }, (_, index) => {
    const x = FOAM.fromX + span * (index + 0.5);
    return {
      x,
      z: odaibaParkShoreZ(x) + FOAM.offsetZ,
      // 浪花帶橫跨海面（上下都不與水面共面），不會出現一條閃爍的白線。
      y: ODAIBA_PARK_SURFACE.water + 0.02,
      width: span + FOAM.overlap,
      depth: FOAM.depth,
    };
  });
}

/** 公園草地上的木質長椅（座面、靠背、四隻腳與扶手）。 */
export function odaibaParkLawnBenches() {
  const bench = LAWN.bench;
  return LAWN.benches.flatMap((spot) => {
    const cos = Math.cos(spot.yaw);
    const sin = Math.sin(spot.yaw);
    const at = (dx: number, dz: number): readonly [number, number] => [
      spot.x + dx * cos + dz * sin,
      spot.z - dx * sin + dz * cos,
    ];
    // 椅腳踩在該點的地形高度上（公園草地不是一整片平地，長椅不會半截埋進土坡）。
    const baseY = getOdaibaParkTerrainHeight(spot.x, spot.z);
    return [{
      ...spot,
      baseY,
      seat: { ...toPose(at(0, 0), baseY + bench.seatY), size: [bench.width, 0.08, bench.depth - 0.06] as const },
      back: { ...toPose(at(0, bench.depth / 2 - 0.06), baseY + bench.seatY + bench.backHeight / 2), size: [bench.width, bench.backHeight, 0.07] as const },
      legs: [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({
        ...toPose(at(sx * (bench.width / 2 - 0.1), sz * 0.16), baseY + bench.seatY / 2),
        size: [0.08, bench.seatY, 0.08] as const,
      }))),
      arms: [-1, 1].map((sx) => ({
        ...toPose(at(sx * (bench.width / 2 - 0.06), 0), baseY + bench.seatY + 0.16),
        size: [0.06, 0.07, bench.depth - 0.1] as const,
      })),
    }];
  });
}

function toPose([x, z]: readonly [number, number], y: number) {
  return { x, y, z } as const;
}

/** 公園裡的復古路燈：鑄鐵燈桿、底座、暖黃玻璃燈罩與燈頂小帽。 */
export function odaibaParkLawnLamps() {
  const lamp = LAWN.lamp;
  return LAWN.lamps.map((spot) => {
    const baseY = getOdaibaParkTerrainHeight(spot.x, spot.z);
    return {
      ...spot,
      baseY,
      post: { x: spot.x, y: baseY + lamp.postHeight / 2, z: spot.z, size: [lamp.postRadius * 2, lamp.postHeight, lamp.postRadius * 2] as const },
      base: { x: spot.x, y: baseY + 0.09, z: spot.z, size: [lamp.baseRadius * 2, 0.18, lamp.baseRadius * 2] as const },
      globe: { x: spot.x, y: baseY + lamp.postHeight + lamp.globeSize / 2, z: spot.z, size: [lamp.globeSize, lamp.globeSize, lamp.globeSize] as const },
      cap: { x: spot.x, y: baseY + lamp.postHeight + lamp.globeSize + 0.05, z: spot.z, size: [lamp.globeSize * 0.7, 0.1, lamp.globeSize * 0.7] as const },
    };
  });
}

/** 前排立面、岸邊水紋與公園家具的幾何稽核（守門測試要求空陣列）。 */
export function odaibaParkFrontageAudit(): string[] {
  const problems: string[] = [];
  const shopfronts = odaibaParkMallShopfronts();
  for (const { id, mall, floors } of odaibaParkFrontageMalls()) {
    const mine = shopfronts.filter((panel) => panel.id === id);
    if (mine.length < 4) problems.push(`${id} 的一樓玻璃店面只有 ${mine.length} 片（立面還是純色方塊）`);
    const frontZ = mall.z - mall.depth / 2;
    for (const panel of mine) {
      if (Math.abs(panel.z - frontZ) < DETAIL.shopfront.inset - 1e-9) problems.push(`${id} 的櫥窗玻璃與外牆共面（會 Z-Fighting）`);
      if (panel.x - panel.width / 2 < mall.x - mall.width / 2 || panel.x + panel.width / 2 > mall.x + mall.width / 2) {
        problems.push(`${id} 的櫥窗超出建築左右邊界`);
      }
      if (panel.sillY - DETAIL.shopfront.sillThickness / 2 < GROUND_Y - 1e-9) problems.push(`${id} 的窗台埋進地面`);
      if (panel.centerY + panel.height / 2 > GROUND_Y + mall.height / floors) problems.push(`${id} 的櫥窗冒出二樓樓板`);
    }
    const fascia = odaibaParkMallFascia().find((entry) => entry.id === id)!;
    if (fascia.y - fascia.height / 2 < mine[0].centerY + mine[0].height / 2 - 1e-9) problems.push(`${id} 的招牌燈箱壓在櫥窗上`);
    if (fascia.y + fascia.height / 2 > GROUND_Y + mall.height / floors + 1e-9) problems.push(`${id} 的招牌燈箱冒出二樓樓板`);
    if (fascia.z > frontZ) problems.push(`${id} 的招牌燈箱縮進建築內部`);
    const parapets = odaibaParkMallRoofParapets().filter((entry) => entry.id === id);
    if (parapets.length !== 3) problems.push(`${id} 的屋頂女兒牆不是前緣＋左右三面`);
    for (const edge of parapets) {
      if (edge.y - edge.size[1] / 2 < GROUND_Y + mall.height - 1e-9) problems.push(`${id} 的女兒牆沉進屋頂`);
      if (edge.size[1] < 0.12) problems.push(`${id} 的女兒牆太薄（看起來像一片屋頂板）`);
    }
  }
  // 岸邊水紋：必須沿著水際線、段段交疊、浮在沙面上又貼著水面。
  const foam = odaibaParkShoreFoam();
  if (foam.length < 20) problems.push(`岸邊水紋只有 ${foam.length} 段，太稀疏`);
  for (let index = 1; index < foam.length; index += 1) {
    const gap = Math.abs(foam[index].x - foam[index - 1].x) - (foam[index].width + foam[index - 1].width) / 2;
    if (gap > 1e-9) problems.push('岸邊水紋斷成一格一格（相鄰浪花沒有交疊）');
  }
  for (const segment of foam) {
    if (Math.abs(segment.z - (odaibaParkShoreZ(segment.x) + FOAM.offsetZ)) > 1e-9) problems.push('岸邊水紋沒有沿著水際線');
    if (segment.y <= ODAIBA_PARK_SURFACE.water) problems.push('岸邊水紋沉到海面下');
    if (Math.abs(segment.y - FOAM.thickness / 2 - ODAIBA_PARK_SURFACE.water) < 1e-9) {
      problems.push('岸邊水紋的底面與海面共面（會閃爍）');
    }
  }
  // 公園家具：木長椅與復古路燈都要落地、數量足。
  if (odaibaParkLawnBenches().length < 2) problems.push('公園草地上的木長椅不足');
  if (odaibaParkLawnLamps().length < 2) problems.push('公園草地上的復古路燈不足');
  for (const bench of odaibaParkLawnBenches()) {
    if (bench.legs.some((leg) => Math.abs(leg.size[1] - LAWN.bench.seatY) > 1e-9)) problems.push('木長椅的椅腳高度不對（座面會歪）');
    if (bench.seat.y - bench.seat.size[1] / 2 <= bench.baseY) problems.push('木長椅的座面埋進地面');
  }
  for (const lamp of odaibaParkLawnLamps()) {
    if (Math.abs(lamp.post.y - lamp.post.size[1] / 2 - lamp.baseY) > 1e-9) problems.push('復古路燈的燈桿沒有落地');
    if (lamp.globe.y - lamp.globe.size[1] / 2 < lamp.post.y + lamp.post.size[1] / 2 - 1e-9) problems.push('路燈燈罩陷進燈桿');
  }
  return problems;
}
