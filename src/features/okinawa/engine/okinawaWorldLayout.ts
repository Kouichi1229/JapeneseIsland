/**
 * 沖繩旅行島五大觀光沙盒區的世界座標佈局（純計算）。
 *
 * 這裡只放座標與尺寸：地形高度在 `okinawaWalkSurface.ts`，
 * 可走邊界、建築外牆與欄杆碰撞也都在同一個引擎層完成。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { OkinawaTourZoneId } from '../../../data/okinawa/tourZones';
import { SHURI_YACHIMUN_WORKSHOP } from '../../../data/okinawa/worldProps';
import { SHURI_MINSHUKU, SHURI_MINSHUKU_FRONT_Z } from '../../../data/okinawa/shuriMinshuku';
import {
  OKINAWA_TAKETOMI_BRIDGE,
  OKINAWA_TAKETOMI_ISLET,
} from '../../../data/okinawa/taketomiBridge';

export { OKINAWA_TAKETOMI_BRIDGE, OKINAWA_TAKETOMI_ISLET };

/** 可走沙盒半徑：直徑 45m 的五大連通觀光區。 */
export const OKINAWA_SANDBOX_RADIUS = 22.5;
/** 島面草地（含沙灘與海岸護欄）的視覺半徑，外圈才是海。 */
export const OKINAWA_VISUAL_RADIUS = 23.9;
/** 海面高度，比草地低一階。 */
export const OKINAWA_WATER_Y = -0.42;

/**
 * 狹長觀光區的附加據點。
 * `radius` 有值時只涵蓋據點周邊這一圈，不會把隔壁觀光區的街道一起吞掉；
 * 未給 `radius` 代表無限延伸（舊行為，僅供相容）。
 */
export interface OkinawaZoneAnchor {
  x: number;
  z: number;
  radius?: number;
}

export interface OkinawaZoneLayout {
  id: OkinawaTourZoneId;
  center: { x: number; z: number };
  radius: number;
  /** 狹長觀光區的附加據點；最近觀光區判定會一併比較，活動半徑仍以中心為準。 */
  anchors?: readonly OkinawaZoneAnchor[];
}

/**
 * 五大觀光區的中心與活動半徑。
 * 各區半徑較初版放大約 1.5～2 倍，店家、NPC 與步道不再擠在中央一小圈。
 * 首里區從石疊坡一路延伸到軌道後方的開闊草地，因此加一個西側據點：
 * 搬到軌道後方的やちむん工坊與陶藝職人仍歸在首里，但據點半徑只涵蓋
 * 工坊周邊，不會把國際通西側人行道一起算進首里。
 */
export const OKINAWA_ZONE_LAYOUT: readonly OkinawaZoneLayout[] = [
  { id: 'naha-airport', center: { x: 3.0, z: 15.5 }, radius: 9.4 },
  { id: 'kokusai-dori', center: { x: 0, z: 2.4 }, radius: 11.5 },
  {
    id: 'shuri-street',
    center: { x: 12.0, z: -8.5 },
    radius: 15.0,
    anchors: [
      {
        x: SHURI_YACHIMUN_WORKSHOP.origin.x,
        z: SHURI_YACHIMUN_WORKSHOP.origin.z,
        /** 只涵蓋整座赤瓦工坊（含放大後的拉坯區與陶藝職人），避免把旁邊的国際通り人行道一起算進首里。 */
        radius: 4.0,
      },
      {
        x: SHURI_MINSHUKU.x,
        z: SHURI_MINSHUKU_FRONT_Z,
        /** 赤瓦古民家民宿的緣側與門前庭院（民宿小幫手、主線民宿 NPC 都在這裡）。 */
        radius: 5.0,
      },
    ],
  },
  { id: 'senagajima', center: { x: -14.0, z: 9.0 }, radius: 11.0 },
  { id: 'taketomi-beach', center: { x: 0, z: -32.0 }, radius: 7.2 },
];

export const OKINAWA_ZONE_BY_ID = new Map(OKINAWA_ZONE_LAYOUT.map((zone) => [zone.id, zone]));

/**
 * 首里古街的緩坡丘陵：南側石疊坡道爬升到赤瓦古民家平台，北側再緩降到壺屋陶藝巷。
 * 高度只沿 z 變化，整座丘陵的 x／z 邊界同時是碰撞外牆（一階高度差限制）。
 */
export const OKINAWA_SHURI_HILL = {
  minX: 8.5,
  maxX: 15.5,
  rampUpStartZ: -0.5,
  plateauStartZ: -5.5,
  plateauEndZ: -10.0,
  rampDownEndZ: -14.5,
  topY: 1.0,
} as const;

/** 石疊坡道的視覺階數（3D 場景與高度函式共用同一組邊界）。 */
export const OKINAWA_SHURI_SLOPE_STEPS = 7;

/** 竹富島星砂沙洲與跨海木橋的尺寸集中在 `data/okinawa/taketomiBridge`。 */

/**
 * 瀨長島白色階梯露台在沙盒中的落點與朝向。
 * `rotation = Math.PI` 讓露台正面朝 +z 的西南海岸與海面，玩家從島內側（-z）走上階梯。
 */
export const OKINAWA_TERRACE_ZONE = { x: -14.0, z: 8.0, rotation: Math.PI } as const;

/** 最近的觀光區（超出活動半徑仍回傳最近者，供導覽雷達標記）。 */
export function nearestOkinawaZone(x: number, z: number): OkinawaZoneLayout {
  let nearest = OKINAWA_ZONE_LAYOUT[0];
  let best = Infinity;
  for (const zone of OKINAWA_ZONE_LAYOUT) {
    const anchorDistances = (zone.anchors ?? [])
      .map((anchor) => ({ anchor, distance: Math.hypot(x - anchor.x, z - anchor.z) }))
      .filter(({ anchor, distance }) => anchor.radius === undefined || distance <= anchor.radius)
      .map(({ distance }) => distance);
    const distance = Math.min(Math.hypot(x - zone.center.x, z - zone.center.z), ...anchorDistances);
    if (distance < best) {
      best = distance;
      nearest = zone;
    }
  }
  return nearest;
}
