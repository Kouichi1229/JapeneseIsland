/**
 * 分區⑤：火薬庫跡「實心覆土綠草土丘」與石砌拱門正面牆的推算（純數學，禁 three／React）。
 *
 * 舊版用三片 0.26m 厚的綠色斜板（左、右、後）硬包在灰色方盒外面：從背面看破出
 * 巨大的三角形空洞、板邊還與牆體交錯。這一版把兩件事一起重做：
 * ① 土丘＝**一顆實心圓潤的壓扁半橢球體**（壓扁的半球），背面與兩側都是完整草坡；
 * ② 石砌拱門正面牆＝一體成型的實心門垛＋過樑（`facade.portalDepth`），
 *    直接接上後方土丘，石砌立面、拱圈與草丘是同一塊連續量體。
 *
 * 尺寸讀 `ODAIBA_PARK_FORT_MAGAZINE`，骨架讀 `odaibaParkMagazinePlan`，
 * 幾何片段在 `odaibaParkFortMagazineParts`。
 */
import { ODAIBA_PARK_RELICS } from '../../../data/world/odaibaParkLayout';
import {
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_FORT_BOARD as BOARD,
  ODAIBA_PARK_FORT_MAGAZINE as MAG,
} from '../../../data/world/odaibaParkFortLayout';
import { odaibaParkHexRadius } from './odaibaParkTerrain';
import {
  PLATEAU_Y,
  magazinePoint,
  odaibaParkMagazineApron,
  odaibaParkMagazineDoorPlanks,
  odaibaParkMagazineFacadeBacking,
  odaibaParkMagazineFacadeBlocks,
  odaibaParkMagazineFrame,
  odaibaParkMagazineVents,
  type MagazineBox,
  type MagazineBounds,
} from './odaibaParkMagazinePlan';

/** 屋簷壓頂石：壓在石砌拱門正面牆頂端的一整條石砌收邊（土丘由它後面長出來）。 */
export function odaibaParkMagazineCoping(): MagazineBox {
  const frame = odaibaParkMagazineFrame();
  const coping = MAG.coping;
  return {
    id: 'coping',
    u: 0,
    w: frame.frontW + MAG.facade.portalDepth / 2,
    y: frame.bodyTop + coping.height / 2,
    size: [frame.halfW * 2 + coping.bite * 2, coping.height, MAG.facade.portalDepth + coping.bite * 2],
  };
}

/**
 * 一體成型的「石砌拱門正面牆」實心量體：左右兩道門垛 ＋ 拱圈上方的過樑。
 *
 * 舊版只有一片 0.14m 厚的石皮貼在灰方盒外面，從側面看就是立在前面的紙板。
 * 現在整面牆往後長出 `facade.portalDepth` 的實心進深，直接接上後方的綠草土丘，
 * 石砌立面、拱圈與土丘三者是同一塊連續量體（門洞以外的部分完全沒有縫）。
 */
export function odaibaParkMagazinePortalBlocks(): MagazineBox[] {
  const frame = odaibaParkMagazineFrame();
  const depth = MAG.facade.portalDepth;
  const pierWidth = frame.halfW - frame.openingHalf;
  const lintelHeight = frame.bodyTop - frame.openingTop;
  const w = frame.frontW + depth / 2;
  return [
    {
      id: 'portal-pier-left',
      u: -frame.openingHalf - pierWidth / 2,
      w,
      y: PLATEAU_Y + MAG.bodyHeight / 2,
      size: [pierWidth, MAG.bodyHeight, depth],
    },
    {
      id: 'portal-pier-right',
      u: frame.openingHalf + pierWidth / 2,
      w,
      y: PLATEAU_Y + MAG.bodyHeight / 2,
      size: [pierWidth, MAG.bodyHeight, depth],
    },
    {
      id: 'portal-lintel',
      u: 0,
      w,
      y: frame.openingTop + lintelHeight / 2,
      size: [frame.openingHalf * 2, lintelHeight, depth],
    },
  ];
}

/**
 * 覆土綠草土丘：一顆**實心圓潤的壓扁半橢球體**（壓扁的半球），
 * 正面完全讓給石砌拱門牆，背面與兩側則是完整圓潤的草坡。
 *
 * 舊版用三片 0.26m 厚的綠色斜板硬包在灰方盒外面（左、右、後各一片），
 * 從背面看破出巨大的三角形空洞、板邊還與牆體交錯；現在只剩一顆實心土丘。
 */
export type MagazineMound = {
  id: 'mound-dome';
  /** 球心的世界座標（`centerW` 已往建築後方偏移）。 */
  center: readonly [number, number];
  centerY: number;
  /** 三個半軸：沿立面寬度（u）、垂直（y）、進深（w）。 */
  radii: readonly [number, number, number];
  topY: number;
  baseY: number;
  yaw: number;
  /** 土丘正面（最靠海一側）與背面的 w 座標（「不蓋住拱門」稽核用）。 */
  frontW: number;
  backW: number;
};

export function odaibaParkMagazineMound(): MagazineMound {
  const frame = odaibaParkMagazineFrame();
  const mound = MAG.mound;
  const centerY = PLATEAU_Y + mound.lift;
  const [x, z] = magazinePoint(0, mound.centerW);
  return {
    id: 'mound-dome',
    center: [x, z] as const,
    centerY,
    radii: [mound.halfU, mound.height, mound.halfW] as const,
    topY: centerY + mound.height,
    baseY: centerY - mound.height,
    yaw: frame.yaw,
    frontW: mound.centerW - mound.halfW,
    backW: mound.centerW + mound.halfW,
  };
}

/** 土丘 → 軸向包圍盒（解說牌淨距、稽核與 `odaibaParkMagazineBoxes` 共用）。 */
export function magazineMoundBox(): MagazineBox {
  const mound = odaibaParkMagazineMound();
  return {
    id: mound.id,
    u: 0,
    w: MAG.mound.centerW,
    y: mound.centerY,
    size: [mound.radii[0] * 2, mound.radii[1] * 2, mound.radii[2] * 2],
  };
}

/** 火藥庫全部量體（含實心覆土土丘）的局部座標清單。 */
export function odaibaParkMagazineBoxes(): MagazineBox[] {
  const frame = odaibaParkMagazineFrame();
  return [
    ...odaibaParkMagazinePortalBlocks(),
    ...odaibaParkMagazineFacadeBlocks(),
    odaibaParkMagazineFacadeBacking(),
    odaibaParkMagazineCoping(),
    ...odaibaParkMagazineVents(),
    ...odaibaParkMagazineDoorPlanks(),
    ...odaibaParkMagazineApron(),
    magazineMoundBox(),
  ];
}

/** 單一量體 → 世界座標的軸向包圍盒（含 roll 與 yawOffset）。 */
export function magazineBoxBounds(box: MagazineBox): MagazineBounds {
  const relic = ODAIBA_PARK_RELICS.magazine;
  const yaw = relic.yaw + (box.yawOffset ?? 0);
  const [halfU, halfY, halfW] = [box.size[0] / 2, box.size[1] / 2, box.size[2] / 2];
  const roll = box.roll ?? 0;
  const cosRoll = Math.cos(roll);
  const sinRoll = Math.sin(roll);
  const axes = [
    // 本地 +X（沿 u，含側傾）
    [cosRoll * Math.cos(yaw), sinRoll, -cosRoll * Math.sin(yaw)],
    // 本地 +Y（世界 Y 經側傾後）
    [-sinRoll * Math.cos(yaw), cosRoll, sinRoll * Math.sin(yaw)],
    // 本地 +Z（沿 w）
    [Math.sin(yaw), 0, Math.cos(yaw)],
  ];
  const [px, pz] = magazinePoint(box.u, box.w);
  const reach = (index: number) => Math.abs(axes[0][index]) * halfU + Math.abs(axes[1][index]) * halfY + Math.abs(axes[2][index]) * halfW;
  return {
    id: box.id,
    minX: px - reach(0),
    maxX: px + reach(0),
    minY: box.y - reach(1),
    maxY: box.y + reach(1),
    minZ: pz - reach(2),
    maxZ: pz + reach(2),
  };
}

/** 火藥庫所有量體的世界座標包圍盒（解說牌淨距／遮擋稽核共用）。 */
export function odaibaParkMagazineBounds(): MagazineBounds[] {
  return odaibaParkMagazineBoxes().map(magazineBoxBounds);
}

/**
 * 火藥庫跡解說牌的落點：站在正面入口旁的草坪、避開石砌前庭，
 * 文字面朝立面正前方（遊客從正面走近就看得到，牌面不會被牆體吃掉一半）。
 */
export function odaibaParkMagazineSignSpot() {
  const frame = odaibaParkMagazineFrame();
  const boardHalf = Math.max(BOARD.boardWidth, BOARD.postSpan) / 2;
  const bounds = odaibaParkMagazineBounds().filter((box) => box.maxY > PLATEAU_Y + 0.2);
  // 文字面法線＝立面正前方（−w 方向的相反側）。
  const facing = [-Math.sin(frame.yaw), -Math.cos(frame.yaw)] as const;
  const yaw = Math.atan2(facing[0], facing[1]);
  for (const forward of [0.35, 0.5, 0.7, 0.9, 1.15]) {
    for (const lateral of [MAG.sign.lateral, -MAG.sign.lateral, MAG.sign.lateral + 0.25, -MAG.sign.lateral - 0.25]) {
      // 牌面（含雙柱）離立面外緣至少 `BOARD.clearance`，同時避開前庭踏面。
      const w = frame.frontW - MAG.apron.depth - forward - boardHalf;
      const [x, z] = magazinePoint(lateral, w);
      const clear = bounds.every((box) => Math.hypot(
        Math.max(0, Math.max(x - boardHalf, box.minX) - Math.min(x + boardHalf, box.maxX)),
        Math.max(0, Math.max(z - boardHalf, box.minZ) - Math.min(z + boardHalf, box.maxZ)),
      ) >= BOARD.clearance);
      if (!clear) continue;
      const radius = Math.hypot(x - ODAIBA_PARK_FORT.center[0], z - ODAIBA_PARK_FORT.center[1]);
      if (odaibaParkHexRadius(x, z) > ODAIBA_PARK_FORT.plateauRadius - 0.3) continue;
      return {
        x,
        z,
        yaw,
        facing,
        radius,
        /** 牌框到立面外緣的實際淨距。 */
        clearance: frame.frontW - (w + boardHalf),
      };
    }
  }
  return null;
}
