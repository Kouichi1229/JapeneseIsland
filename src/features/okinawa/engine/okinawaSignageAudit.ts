/**
 * 全島招牌幾何稽核（純計算）。
 *
 * 以 `data/okinawa/signRegistry.ts` 的牌面與支撐柱資料，
 * 加上三座ゆいレール月台由引擎即時換算的站名牌與雨棚立柱，
 * 驗證四張地圖的招牌包圍盒互不重疊、立柱不貫穿牌面、結構柱不插進看板。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import {
  OKINAWA_SIGN_COLUMNS,
  OKINAWA_SIGNS,
  type OkinawaSignColumn,
  type OkinawaSignSpec,
} from '../../../data/okinawa/signRegistry';
import {
  KOKUSAI_AWNING,
  KOKUSAI_SHOP_FRONT_X,
  KOKUSAI_SHOPS,
  KOKUSAI_SODE_KANBAN,
  kokusaiSodeKanbanX,
} from '../../../data/okinawa/kokusaiDori';
import { OKINAWA_SENAGA_SIGNS } from '../../../data/okinawa/signRegistrySenaga';
import {
  OKINAWA_RAIL_STATIONS,
  type OkinawaRailStation,
} from '../../../data/okinawa/railStations';
import { OKINAWA_SCENE_MAPS, type OkinawaSceneMapId } from './okinawaSceneMaps';
import { OKINAWA_RAIL_PLATFORM_Y } from './okinawaYuiRailLayout';
import {
  railStationCanopyPostVs,
  railStationFrame,
  railStationSignU,
  railStationSignWidth,
  railStationWorldPoint,
} from './okinawaYuiRailPlatform';

export interface OkinawaSignBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

const EPSILON = 0.005;

/** 旋轉牌面的世界軸包圍盒（含厚度）。 */
export function okinawaSignBox(sign: OkinawaSignSpec): OkinawaSignBox {
  const cos = Math.abs(Math.cos(sign.yaw));
  const sin = Math.abs(Math.sin(sign.yaw));
  const halfX = (cos * sign.width + sin * sign.thickness) / 2;
  const halfZ = (sin * sign.width + cos * sign.thickness) / 2;
  return {
    minX: sign.x - halfX,
    maxX: sign.x + halfX,
    minY: sign.y - sign.height / 2,
    maxY: sign.y + sign.height / 2,
    minZ: sign.z - halfZ,
    maxZ: sign.z + halfZ,
  };
}

export interface OkinawaAwningBox extends OkinawaSignBox {
  id: string;
  shopId: string;
}

/** 以傾斜角計算旋轉帆布的世界軸包圍盒（含兩條滾邊條紋）。 */
function tiltedBox(
  centerX: number,
  centerY: number,
  centerZ: number,
  sizeX: number,
  sizeY: number,
  sizeZ: number,
): OkinawaSignBox {
  const cos = Math.cos(KOKUSAI_AWNING.tilt);
  const sin = Math.sin(KOKUSAI_AWNING.tilt);
  const halfX = (sizeX * cos + sizeY * sin) / 2;
  const halfY = (sizeY * cos + sizeX * sin) / 2;
  return {
    minX: centerX - halfX,
    maxX: centerX + halfX,
    minY: centerY - halfY,
    maxY: centerY + halfY,
    minZ: centerZ - sizeZ / 2,
    maxZ: centerZ + sizeZ / 2,
  };
}

/** 國際通り七間店面的白色遮陽棚包圍盒（帆布＋滾邊條紋取聯集）。 */
export function kokusaiAwningBoxes(): OkinawaAwningBox[] {
  const awning = KOKUSAI_AWNING;
  const stripeWidth = awning.depth + 0.02;
  return KOKUSAI_SHOPS.map((shop) => {
    const centerX = shop.side * (KOKUSAI_SHOP_FRONT_X - awning.inset);
    const canopy = tiltedBox(
      centerX,
      awning.centerY,
      shop.z,
      awning.depth,
      awning.canopyThickness,
      shop.width * awning.widthRatio,
    );
    const stripe = tiltedBox(
      centerX,
      awning.stripeCenterY,
      shop.z,
      stripeWidth,
      awning.stripeThickness,
      shop.width,
    );
    return {
      id: `kokusai-awning-${shop.id}`,
      shopId: shop.id,
      minX: Math.min(canopy.minX, stripe.minX),
      maxX: Math.max(canopy.maxX, stripe.maxX),
      minY: Math.min(canopy.minY, stripe.minY),
      maxY: Math.max(canopy.maxY, stripe.maxY),
      minZ: Math.min(canopy.minZ, stripe.minZ),
      maxZ: Math.max(canopy.maxZ, stripe.maxZ),
    };
  });
}

/** 招牌是否被任何一塊白色遮雨棚切斷（包圍盒相交即視為遮擋）。 */
export function findOkinawaSignsClippedByAwnings(
  signs: readonly OkinawaSignSpec[] = allOkinawaSigns(),
  awnings: readonly OkinawaAwningBox[] = kokusaiAwningBoxes(),
): { signId: string; awningId: string }[] {
  const clipped: { signId: string; awningId: string }[] = [];
  for (const sign of signs) {
    const box = okinawaSignBox(sign);
    for (const awning of awnings) {
      if (boxesOverlap(box, awning)) clipped.push({ signId: sign.id, awningId: awning.id });
    }
  }
  return clipped;
}

export interface OkinawaSodeKanbanArm {
  id: string;
  /** 支架中心的世界座標。 */
  x: number;
  y: number;
  z: number;
  /** 支架沿 x 方向的長度。 */
  length: number;
  radius: number;
}

/** 直式袖看板的兩根短水平金屬支架：從牆柱往外鎖到牌面。 */
export function sodeKanbanArmSpecs(): OkinawaSodeKanbanArm[] {
  return KOKUSAI_SHOPS
    .filter((shop) => shop.signStyle === 'vertical')
    .flatMap((shop) => KOKUSAI_SODE_KANBAN.armYs.map((y, index) => {
      const wallX = shop.side * KOKUSAI_SHOP_FRONT_X;
      const signX = kokusaiSodeKanbanX(shop.side);
      return {
        id: `kokusai-sode-arm-${shop.id}-${index}`,
        x: (wallX + signX) / 2,
        y,
        z: shop.z,
        length: Math.abs(wallX - signX),
        radius: KOKUSAI_SODE_KANBAN.armRadius,
      };
    }));
}

function boxesOverlap(a: OkinawaSignBox, b: OkinawaSignBox): boolean {
  return a.minX < b.maxX - EPSILON && b.minX < a.maxX - EPSILON
    && a.minZ < b.maxZ - EPSILON && b.minZ < a.maxZ - EPSILON
    && a.minY < b.maxY - EPSILON && b.minY < a.maxY - EPSILON;
}

/** 站名牌寬度：夾在雨棚兩側立柱之間，文字完整顯示不被柱子遮擋。 */
export function okinawaRailStationSignSpecs(): OkinawaSignSpec[] {
  return OKINAWA_RAIL_STATIONS.map((station) => {
    const frame = railStationFrame(station.id);
    const centerV = station.platformInset + station.platformWidth / 2;
    const point = railStationWorldPoint(frame, railStationSignU(station), centerV);
    return {
      id: `rail-station-sign-${station.id}`,
      zoneId: station.zone,
      label: station.nameJa,
      mount: 'gate',
      x: point.x,
      y: OKINAWA_RAIL_PLATFORM_Y + 1.62,
      z: point.z,
      width: railStationSignWidth(station),
      height: 0.4,
      thickness: 0.06,
      // 牌面與月台雨棚同向：群組朝向 `frame.heading` 再加月台端的正面旋轉。
      yaw: frame.heading + (station.stairEnd > 0 ? 0 : Math.PI),
      posts: [],
    };
  });
}

/** 三座車站雨棚立柱的實際世界座標：牌面左右兩端外側。 */
export function okinawaRailCanopyColumns(): OkinawaSignColumn[] {
  return OKINAWA_RAIL_STATIONS.flatMap((station: OkinawaRailStation) => {
    const frame = railStationFrame(station.id);
    const halfLength = station.platformLength / 2;
    return [-1, 1].flatMap((uSide) => railStationCanopyPostVs(station).map((v) => {
      const point = railStationWorldPoint(frame, uSide * (halfLength - 0.16), v);
      return {
        id: `rail-canopy-column-${station.id}-${uSide}-${v.toFixed(2)}`,
        x: point.x,
        z: point.z,
        radius: 0.04,
        topY: OKINAWA_RAIL_PLATFORM_Y + 1.9,
      };
    }));
  });
}

/** 全島所有招牌（含三座車站站名牌）。 */
export function allOkinawaSigns(): readonly OkinawaSignSpec[] {
  return [...OKINAWA_SIGNS, ...OKINAWA_SENAGA_SIGNS, ...okinawaRailStationSignSpecs()];
}

/** 全島所有結構立柱（含車站雨棚立柱）。 */
export function allOkinawaSignColumns(): readonly OkinawaSignColumn[] {
  return [...OKINAWA_SIGN_COLUMNS, ...okinawaRailCanopyColumns()];
}

/** 依分區地圖過濾招牌。 */
export function okinawaSignsForSceneMap(mapId: OkinawaSceneMapId): OkinawaSignSpec[] {
  const zoneIds = OKINAWA_SCENE_MAPS.find((map) => map.id === mapId)?.zoneIds ?? [];
  return allOkinawaSigns().filter((sign) => (zoneIds as readonly string[]).includes(sign.zoneId));
}

/** 任意兩塊招牌的包圍盒是否重疊。 */
export function findOkinawaSignOverlaps(
  signs: readonly OkinawaSignSpec[] = allOkinawaSigns(),
): [string, string][] {
  const overlaps: [string, string][] = [];
  for (let a = 0; a < signs.length; a += 1) {
    for (let b = a + 1; b < signs.length; b += 1) {
      if (boxesOverlap(okinawaSignBox(signs[a]), okinawaSignBox(signs[b]))) {
        overlaps.push([signs[a].id, signs[b].id]);
      }
    }
  }
  return overlaps;
}

/** 支撐柱是否貫穿牌面：柱心落在牌面內且柱頂高於牌面下緣。 */
export function findOkinawaSignPostPierces(
  signs: readonly OkinawaSignSpec[] = allOkinawaSigns(),
): { signId: string; postId: string }[] {
  const pierces: { signId: string; postId: string }[] = [];
  for (const sign of signs) {
    const box = okinawaSignBox(sign);
    for (const post of sign.posts) {
      const insideFootprint = post.x > box.minX - EPSILON && post.x < box.maxX + EPSILON
        && post.z > box.minZ - EPSILON && post.z < box.maxZ + EPSILON;
      if (insideFootprint && post.topY > box.minY + EPSILON) {
        pierces.push({ signId: sign.id, postId: post.id });
      }
    }
  }
  return pierces;
}

/** 結構立柱是否穿進牌面（柱心落在牌面內且柱高與牌面高度重疊）。 */
export function findOkinawaSignColumnHits(
  signs: readonly OkinawaSignSpec[] = allOkinawaSigns(),
  columns: readonly OkinawaSignColumn[] = allOkinawaSignColumns(),
): { signId: string; columnId: string }[] {
  const hits: { signId: string; columnId: string }[] = [];
  for (const sign of signs) {
    const box = okinawaSignBox(sign);
    for (const column of columns) {
      const insideFootprint = column.x > box.minX - EPSILON && column.x < box.maxX + EPSILON
        && column.z > box.minZ - EPSILON && column.z < box.maxZ + EPSILON;
      const heightOverlap = column.topY > box.minY + EPSILON && box.maxY > EPSILON;
      if (insideFootprint && heightOverlap) {
        hits.push({ signId: sign.id, columnId: column.id });
      }
    }
  }
  return hits;
}
