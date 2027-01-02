/**
 * 分區⑤：火薬庫跡（弾薬庫跡）的立面、雙層拱圈門洞與覆土斜坡推算
 * （純數學，禁 three／React）。
 *
 * 舊版只是「一塊光禿禿的灰色長方體頂著一片純綠半圓筒」，看起來像玩具麵包；
 * 這一版把江戸時代的伊豆石砌火藥庫拆成六層可稽核的資料：
 * ① 正面立面的砌石層（逐塊砌石＋砌縫底板，砌縫是真的凹進去的暗線）；
 * ② 深邃內凹的雙層拱圈石門洞（外圈在前、內圈退後，門洞裡是厚重深色木門板與鐵件門環）；
 * ③ 拱圈上方的石製通風口與屋簷壓頂石；
 * ④ 兩側與後方的綠草覆土斜坡（建築自然嵌進土丘，只有正面露出石砌立面）；
 * ⑤ 正面入口前的石砌前庭；
 * ⑥ 解說牌的落點（站在正面入口旁，完全沒有被牆體遮擋）。
 *
 * 幾何片段在 `odaibaParkFortMagazineParts`，解說牌座標由 `odaibaParkMagazineSignSpot()` 提供。
 */
import { ODAIBA_PARK_RELICS, ODAIBA_PARK_SURFACE } from '../../../data/world/odaibaParkLayout';
import { ODAIBA_PARK_FORT, ODAIBA_PARK_FORT_BOARD as BOARD, ODAIBA_PARK_FORT_MAGAZINE as MAG } from '../../../data/world/odaibaParkFortLayout';
import { odaibaParkHexRadius } from './odaibaParkTerrain';

/** 火藥庫某一塊量體：局部座標 `u`（沿立面寬度）、`w`（進深，−w 朝正面）、高度中心 `y`。 */
export type MagazineBox = {
  id: string;
  u: number;
  w: number;
  y: number;
  /** `[u 向長度, 高度, w 向長度]`。 */
  size: readonly [number, number, number];
  /** 額外繞 Y 軸的偏航（預設沿用建築 yaw）與繞本地 X 的側傾（覆土斜坡用）。 */
  yawOffset?: number;
  roll?: number;
};

/** 世界座標的軸向包圍盒（解說牌淨距與幾何稽核共用）。 */
export type MagazineBounds = {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
};

export const PLATEAU_Y = ODAIBA_PARK_SURFACE.plateau;

/** 火藥庫的骨架：立面外緣、門洞、拱圈、木門與前庭的世界座標。 */
export function odaibaParkMagazineFrame() {
  const relic = ODAIBA_PARK_RELICS.magazine;
  const yaw = relic.yaw;
  const halfW = relic.width / 2;
  const halfD = relic.depth / 2;
  const bodyTop = PLATEAU_Y + MAG.bodyHeight;
  const frontW = -halfD - MAG.facade.thickness;
  const springY = PLATEAU_Y + MAG.arch.spring;
  return {
    relic,
    yaw,
    halfW,
    halfD,
    center: [relic.x, relic.z] as const,
    plateauY: PLATEAU_Y,
    bodyTop,
    /** 正面立面（砌石外凸面）的 w 座標：比本體再往外 0.14。 */
    frontW,
    /** 立面中央（門心）的世界座標。 */
    frontCenter: magazinePoint(0, frontW) as readonly [number, number],
    springY,
    /** 門洞淨寬（＝內圈直徑）與門洞頂（起拱點＋內圈半徑）。 */
    openingHalf: MAG.arch.innerRadius,
    openingTop: springY + MAG.arch.innerRadius,
    /** 木門板所在的 w 座標（比立面再往內凹 `recess + thickness`）。 */
    doorW: frontW + MAG.arch.innerRecess + MAG.door.thickness / 2,
  } as const;
}

/** 局部座標 `(u, w)` → 世界座標（局部 +u＝沿立面寬度、+w＝往建築後方）。 */
export function magazinePoint(u: number, w: number): readonly [number, number] {
  const relic = ODAIBA_PARK_RELICS.magazine;
  const cos = Math.cos(relic.yaw);
  const sin = Math.sin(relic.yaw);
  return [relic.x + u * cos + w * sin, relic.z - u * sin + w * cos] as const;
}

/**
 * 正面立面的砌石層：每層由左到右逐塊砌石（交錯砌法），門洞左右各留一道淨邊，
 * 砌石比砌縫底板再外凸 `facade.thickness`，砌縫因此是凹進去的暗線。
 */
export function odaibaParkMagazineFacadeBlocks(): MagazineBox[] {
  const frame = odaibaParkMagazineFrame();
  const facade = MAG.facade;
  const courses = Math.max(1, Math.round(MAG.bodyHeight / facade.courseHeight));
  const blocks: MagazineBox[] = [];
  /** 一道牆上的某一段（`[u0, u1]`）等分切成砌石，砌縫由 `joint` 決定。 */
  const run = (u0: number, u1: number, y: number, course: number) => {
    const span = u1 - u0;
    if (span <= 0.04) return;
    const count = Math.max(1, Math.round(span / facade.blockLength));
    const length = span / count;
    for (let index = 0; index < count; index += 1) {
      blocks.push({
        id: `block-${course}-${index}`,
        u: u0 + length * (index + 0.5),
        w: frame.frontW + facade.thickness / 2 - 0.002,
        y,
        size: [Math.max(0.06, length - facade.joint), facade.courseHeight - facade.joint, facade.thickness],
      });
    }
  };
  for (let course = 0; course < courses; course += 1) {
    const y = PLATEAU_Y + facade.courseHeight * (course + 0.5);
    const top = PLATEAU_Y + facade.courseHeight * (course + 1);
    if (top <= frame.springY + 0.02) {
      // 門洞左右兩段：砌石從立面外緣一路砌到門洞邊。
      run(-frame.halfW, -frame.openingHalf, y, course);
      run(frame.openingHalf, frame.halfW, y, course);
    } else {
      // 門洞上方的過樑層：整條砌滿（拱圈石會壓在門洞兩角上）。
      run(-frame.halfW, frame.halfW, y, course);
    }
  }
  return blocks;
}

/** 砌縫底板（深色）：鋪滿整個立面，砌石之間露出的就是這道暗線。 */
export function odaibaParkMagazineFacadeBacking(): MagazineBox {
  const frame = odaibaParkMagazineFrame();
  return {
    id: 'facade-backing',
    u: 0,
    w: frame.frontW + MAG.facade.backThickness / 2,
    y: PLATEAU_Y + MAG.bodyHeight / 2,
    size: [frame.halfW * 2, MAG.bodyHeight, MAG.facade.backThickness],
  };
}

/** 兩層拱圈石：外圈貼在立面外緣、內圈退後 0.16m，門洞因此是深邃內凹的雙層拱圈。 */
export function odaibaParkMagazineArchRings() {
  const frame = odaibaParkMagazineFrame();
  const arch = MAG.arch;
  return [
    {
      id: 'arch-outer',
      radius: arch.outerRadius,
      tube: arch.outerTube,
      w: frame.frontW + 0.02,
      y: frame.springY,
    },
    {
      id: 'arch-inner',
      radius: arch.innerRadius,
      tube: arch.innerTube,
      w: frame.frontW + arch.recess,
      y: frame.springY,
    },
  ] as const;
}

/** 拱心石：壓在拱圈正中央（雙層拱圈的收頭）。 */
export function odaibaParkMagazineKeystone(): MagazineBox {
  const frame = odaibaParkMagazineFrame();
  return {
    id: 'keystone',
    u: 0,
    w: frame.frontW + MAG.arch.outerTube - 0.02,
    y: frame.springY + MAG.arch.outerRadius + MAG.arch.outerTube * 0.6,
    size: [0.24, 0.24, 0.16],
  };
}

/** 厚重深色木門板：逐片木板並排（板與板之間留 1.6cm 縫），門心正對拱圈。 */
export function odaibaParkMagazineDoorPlanks(): MagazineBox[] {
  const frame = odaibaParkMagazineFrame();
  const door = MAG.door;
  return Array.from({ length: door.planks }, (_, index) => {
    const width = (door.width - door.gap * (door.planks - 1)) / door.planks;
    const u = -door.width / 2 + width / 2 + index * (width + door.gap);
    return {
      id: `door-plank-${index}`,
      u,
      w: frame.doorW,
      y: PLATEAU_Y + door.height / 2,
      size: [width, door.height, door.thickness] as const,
    };
  });
}

/** 鐵件門環：門板左右各一只（貼在門板外側 2cm，不會陷進木板裡）。 */
export function odaibaParkMagazineDoorRings() {
  const frame = odaibaParkMagazineFrame();
  const door = MAG.door;
  return [-1, 1].map((side) => {
    const [x, z] = magazinePoint(side * door.ringOffset, frame.doorW - door.thickness / 2 - 0.02);
    return { id: `door-ring-${side}`, x, z, y: PLATEAU_Y + door.height * 0.62, radius: door.ringRadius, tube: door.ringTube };
  });
}

/** 石製通風口：拱圈上方左右各一道（石框＋深色內凹）。 */
export function odaibaParkMagazineVents() {
  const frame = odaibaParkMagazineFrame();
  const vents = MAG.vents;
  return [-1, 1].flatMap((side) => {
    const u = side * vents.spacing / 2;
    return [
      {
        id: `vent-frame-${side}`,
        u,
        w: frame.frontW + MAG.facade.thickness / 2,
        y: PLATEAU_Y + vents.y,
        size: [vents.width + vents.frame * 2, vents.height + vents.frame * 2, MAG.facade.thickness] as const,
      },
      {
        id: `vent-hole-${side}`,
        u,
        w: frame.frontW + MAG.facade.thickness + 0.01,
        y: PLATEAU_Y + vents.y,
        size: [vents.width, vents.height, vents.depth] as const,
      },
    ];
  });
}

/** 正面入口前的石砌前庭（踏面＋門檻石）。 */
export function odaibaParkMagazineApron(): MagazineBox[] {
  const frame = odaibaParkMagazineFrame();
  const apron = MAG.apron;
  return [
    {
      id: 'apron',
      u: 0,
      w: frame.frontW - apron.depth / 2,
      y: PLATEAU_Y + apron.lift / 2,
      size: [frame.halfW * 2 * 0.92, apron.lift, apron.depth],
    },
    {
      id: 'apron-threshold',
      u: 0,
      w: frame.frontW - 0.13,
      y: PLATEAU_Y + 0.045,
      size: [MAG.door.width + 0.12, 0.09, 0.26],
    },
  ];
}
