/**
 * 御台場海濱公園＆台場公園沙盒的地形高度與水陸判定（純數學，禁 three／React）。
 *
 * 所有玩家走得到的水平面（木棧道、碼頭棧橋、斜坡、弧形沙灘、連接陸橋、
 * 石垣平台與連續石階）都在 `getTerrainHeight` 註冊，幾何與行走高度讀同一份尺寸表，
 * 因此角色踩在木板上不會陷地、走上高台也不會穿牆。
 * 建築與護欄的碰撞包圍盒另放在 `odaibaParkCollision`，本檔只負責高度與水陸。
 */
import {
  ODAIBA_PARK_BEACH,
  ODAIBA_PARK_BEACH_BACK,
  ODAIBA_PARK_BRIDGE,
  ODAIBA_PARK_CITY_APRON,
  ODAIBA_PARK_DECK,
  ODAIBA_PARK_FORT,
  ODAIBA_PARK_LAND,
  ODAIBA_PARK_PIER,
  ODAIBA_PARK_PLAZA,
  ODAIBA_PARK_PROMENADE,
  ODAIBA_PARK_SHORE_Z,
  ODAIBA_PARK_SURFACE,
} from '../../../data/world/odaibaParkLayout';
import { getOdaibaSkywalkAccessHeight, getOdaibaSkywalkDeckHeight } from './odaibaParkSkywalkPlan';
import { odaibaParkOfficeBalconyHeightAt, odaibaParkOfficeStairHeightAt } from './odaibaParkOfficeStair';
import { odaibaParkMallDoorHeightAt } from './odaibaParkMallDoor';
import { odaibaParkBoardShedFloorHeightAt } from './odaibaParkBoardShedPlan';
import { odaibaParkGangwayHeightAt } from './odaibaParkGangway';
import { odaibaParkBridgeDeckTopAt } from './odaibaParkFortBridgePlan';

/** 玩家碰撞半徑（與觀光場景的 `ACTOR_RADIUS` 相同）。 */
export const ODAIBA_PARK_PLAYER_RADIUS = 0.28;
/** 岸線往陸側的安全內縮：玩家可以踩到淺水邊緣，但不會一腳走進海裡。 */
export const ODAIBA_PARK_WATER_MARGIN = 0.35;

export type ParkRect = { minX: number; maxX: number; minZ: number; maxZ: number };

export const parkInRect = (rect: ParkRect, x: number, z: number) =>
  x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;

/**
 * 弧形沙灘的水際線：海灣中央往海面外凸成一道大弧，兩端回到直線岸壁。
 *
 * `sin` 開根號的平滑曲線讓沙灘在自由女神像正前方（西端）就展開一小段沙面，
 * 到海灣中央最寬（`bulge`），再收回到東北側防波堤；沙面內陸側固定貼齊
 * `ODAIBA_PARK_BEACH.inlandZ`，因此沙灘永遠夾在步道下緣與水際線之間。
 */
export function odaibaParkShoreZ(x: number): number {
  const beach = ODAIBA_PARK_BEACH;
  if (x <= beach.minX || x >= beach.maxX) return ODAIBA_PARK_SHORE_Z;
  const t = (x - beach.minX) / (beach.maxX - beach.minX);
  const wave = Math.sin(Math.PI * t);
  return ODAIBA_PARK_SHORE_Z - beach.bulge * Math.sqrt(Math.max(0, wave));
}

/**
 * 六角星形半島的軸向半徑：三組邊法線的最大投影再換算回外接圓尺度，
 * 與 `CylinderGeometry`（6 段）產生的六角稜柱完全吻合，土壘草坡不會高低差。
 */
export function odaibaParkHexRadius(x: number, z: number): number {
  const fort = ODAIBA_PARK_FORT;
  const dx = x - fort.center[0];
  const dz = z - fort.center[1];
  let reach = 0;
  for (let axis = 0; axis < 3; axis += 1) {
    const angle = fort.rotation + Math.PI / 6 + (axis * Math.PI) / 3;
    reach = Math.max(reach, Math.abs(dx * Math.cos(angle) + dz * Math.sin(angle)));
  }
  return reach / Math.cos(Math.PI / 6);
}

/** 石階方向：從半島中心指向連接陸橋的落點。 */
export function odaibaParkFortStairAxis(): readonly [number, number] {
  const fort = ODAIBA_PARK_FORT;
  const dx = ODAIBA_PARK_BRIDGE.to[0] - fort.center[0];
  const dz = ODAIBA_PARK_BRIDGE.to[1] - fort.center[1];
  const length = Math.hypot(dx, dz);
  return [dx / length, dz / length] as const;
}

/**
 * 沙盒的全部實心陸地（左右兩塊陸地鋪面＋沙灘後方的無縫草地多邊形＋城市柏油地基）。
 *
 * ゆりかもめ的橋墩、外環道路與商場後方的街區都必須落在這幾塊實心量體上；
 * 舊版只取 `ODAIBA_PARK_LAND` 的**外接矩形**（z 到 22），
 * 因此中央那一段（x −50～44、z 20～22）明明沒有陸地也照樣過關，
 * 畫面上才會出現「電車蓋在水裡」的水藍色穿幫。
 */
export function odaibaParkLandPieces(): ParkRect[] {
  const pieces: ParkRect[] = ODAIBA_PARK_LAND.map(([minX, maxX, minZ, maxZ]) => ({ minX, maxX, minZ, maxZ }));
  pieces.push({
    minX: ODAIBA_PARK_BEACH_BACK.minX,
    maxX: ODAIBA_PARK_BEACH_BACK.maxX,
    minZ: ODAIBA_PARK_BEACH_BACK.minZ,
    maxZ: ODAIBA_PARK_BEACH_BACK.maxZ,
  });
  pieces.push({
    minX: ODAIBA_PARK_CITY_APRON.minX,
    maxX: ODAIBA_PARK_CITY_APRON.maxX,
    minZ: ODAIBA_PARK_CITY_APRON.minZ,
    maxZ: ODAIBA_PARK_CITY_APRON.maxZ,
  });
  return pieces;
}

/** 這個座標是不是真的踩在實心陸地上（不含沙灘、棧橋與半島）。 */
export function odaibaParkOnLand(x: number, z: number): boolean {
  return odaibaParkLandPieces().some((piece) => parkInRect(piece, x, z));
}

/**
 * 弧形沙灘的幾何分段（cos 取樣：兩端加密、海灣中央放寬）。
 *
 * 水際線在沙灘兩端（x＝−50／44）斜率趨近無限，等距分段在兩端只能描成一條大折線，
 * 沙面外緣因此凸出水面或凹進岸裡。cos 取樣讓兩端的沙段短到只剩幾公分，
 * 水際線照樣貼著弧線，中央則保留夠長的沙段（曲率極小，看不出折線）。
 */
export function odaibaParkBeachSegments(): Array<{ x0: number; x1: number }> {
  const beach = ODAIBA_PARK_BEACH;
  const span = beach.maxX - beach.minX;
  const at = (index: number) => beach.minX + (span * (1 - Math.cos((Math.PI * index) / beach.segments))) / 2;
  return Array.from({ length: beach.segments }, (_, index) => ({ x0: at(index), x1: at(index + 1) }));
}

/**
 * 分區③：整片弧形金沙灘都是可行走面（回傳 null 代表不在沙灘範圍）。
 * 沙面由內陸 Y=0 平緩微降到水際線 Y=-0.04，沒有生硬的水泥斷層或懸空斜板。
 */
export function odaibaParkBeachHeight(x: number, z: number): number | null {
  const beach = ODAIBA_PARK_BEACH;
  if (x < beach.minX || x > beach.maxX) return null;
  const shore = odaibaParkShoreZ(x);
  if (z < shore || z > beach.inlandZ) return null;
  const depth = beach.inlandZ - shore;
  if (depth <= 1e-6) return null;
  const t = (z - shore) / depth;
  return ODAIBA_PARK_SURFACE.beach + (ODAIBA_PARK_SURFACE.ground - ODAIBA_PARK_SURFACE.beach) * t;
}

/** 沙灘在指定 X 的縱深（水際線 → 步道下緣）；外海側沒有沙面時回傳 0。 */
export function odaibaParkBeachDepth(x: number): number {
  const beach = ODAIBA_PARK_BEACH;
  if (x < beach.minX || x > beach.maxX) return 0;
  return Math.max(0, beach.inlandZ - odaibaParkShoreZ(x));
}

/** 分區⑤：六角半島（石垣平台、草坡土壘、石階、高台）；不在半島上回傳 null。 */
export function odaibaParkFortHeight(x: number, z: number): number | null {
  const fort = ODAIBA_PARK_FORT;
  const radius = odaibaParkHexRadius(x, z);
  if (radius > fort.wallRadius) return null;
  const [axisX, axisZ] = odaibaParkFortStairAxis();
  const along = (x - fort.center[0]) * axisX + (z - fort.center[1]) * axisZ;
  const across = Math.abs((x - fort.center[0]) * axisZ - (z - fort.center[1]) * axisX);
  if (across <= fort.stair.width / 2 && along >= fort.plateauRadius && along <= fort.terraceRadius) {
    // 石階是「鋪在草坡上」的實心石板：每階頂面比草坡再高 0.02，玩家踩在石板上不會陷進草裡。
    const run = (fort.terraceRadius - fort.plateauRadius) / fort.stair.steps;
    const step = Math.min(fort.stair.steps - 1, Math.max(0, Math.floor((along - fort.plateauRadius) / run)));
    const innerRadius = fort.plateauRadius + (step + 1) * run;
    const slope = ODAIBA_PARK_SURFACE.terrace
      + (ODAIBA_PARK_SURFACE.plateau - ODAIBA_PARK_SURFACE.terrace)
      * ((fort.terraceRadius - innerRadius) / (fort.terraceRadius - fort.plateauRadius));
    return slope + 0.02;
  }
  if (radius <= fort.plateauRadius) return ODAIBA_PARK_SURFACE.plateau;
  if (radius <= fort.terraceRadius) {
    const t = (fort.terraceRadius - radius) / (fort.terraceRadius - fort.plateauRadius);
    return ODAIBA_PARK_SURFACE.terrace + (ODAIBA_PARK_SURFACE.plateau - ODAIBA_PARK_SURFACE.terrace) * t;
  }
  return ODAIBA_PARK_SURFACE.terrace;
}

/** 分區⑤：跨海陸橋的走面（從海堤步道爬升到石垣平台；橋頭與石磚大道齊平）。 */
export function odaibaParkBridgeHeight(x: number, z: number): number | null {
  const bridge = ODAIBA_PARK_BRIDGE;
  const dx = bridge.to[0] - bridge.from[0];
  const dz = bridge.to[1] - bridge.from[1];
  const length = Math.hypot(dx, dz);
  const unitX = dx / length;
  const unitZ = dz / length;
  const px = x - bridge.from[0];
  const pz = z - bridge.from[1];
  const along = px * unitX + pz * unitZ;
  const across = Math.abs(px * unitZ - pz * unitX);
  if (across > bridge.width / 2 || along < 0 || along > length) return null;
  // 走面與橋板幾何共用同一份算式：橋頭與海濱大道石磚同高（`bridge.deckTopY`）。
  return odaibaParkBridgeDeckTopAt(along / length);
}

/** 玩家離上層橋面多近才算「站在橋上」；低於這個高度就從橋下穿過去。 */
export const ODAIBA_PARK_UNDERPASS_CLEARANCE = 0.45;

/**
 * 沙盒地表高度：木棧道、碼頭棧橋、弧形沙灘、陸橋、台場公園高台全部註冊。
 * 由高而低依序判定，最高處優先，避免高台被下方的沙灘高度蓋掉。
 *
 * `currentY` 是玩家目前雙腳高度：低於上層橋面時會忽略橋面、從橋下穿過；
 * 站在橋上時則回傳橋面高度，因此上層 Sky Walk 不會把整座公園切成兩半。
 */
export function getOdaibaParkTerrainHeight(x: number, z: number, currentY?: number): number {
  // 商場二樓自動門的連通踏板：只比木甲板高 7mm，先於露台走面判定。
  const mallThreshold = odaibaParkMallDoorHeightAt(x, z);
  if (mallThreshold !== null && (currentY === undefined || mallThreshold <= currentY + ODAIBA_PARK_UNDERPASS_CLEARANCE)) return mallThreshold;
  const upperDeck = getOdaibaSkywalkDeckHeight(x, z);
  if (upperDeck !== null && (currentY === undefined || currentY >= upperDeck - ODAIBA_PARK_UNDERPASS_CLEARANCE)) return upperDeck;
  const access = getOdaibaSkywalkAccessHeight(x, z);
  // 石階／緩坡只從「低處往上」或「高處往下」銜接；從側面鑽進階梯下方時不憑空站上斜坡。
  if (access !== null && (currentY === undefined || access <= currentY + ODAIBA_PARK_UNDERPASS_CLEARANCE)) return access;
  // 管理事務所外梯與 2F 陽台：只有從梯面或陽台走過來才會被抬上去，
  // 從地面走過陽台底下時照樣穿過去（不會憑空站上 2F）。
  const balcony = odaibaParkOfficeBalconyHeightAt(x, z);
  if (balcony !== null && (currentY === undefined || currentY >= balcony - ODAIBA_PARK_UNDERPASS_CLEARANCE)) return balcony;
  const officeStair = odaibaParkOfficeStairHeightAt(x, z);
  if (officeStair !== null && (currentY === undefined || officeStair <= currentY + ODAIBA_PARK_UNDERPASS_CLEARANCE)) return officeStair;
  const fort = odaibaParkFortHeight(x, z);
  if (fort !== null) return fort;
  const bridge = odaibaParkBridgeHeight(x, z);
  if (bridge !== null) return bridge;

  // 東側登船口缺口外的防滑跳板：從碼頭橋面一路抬到船舷。
  const gangway = odaibaParkGangwayHeightAt(x, z);
  if (gangway !== null && (currentY === undefined || gangway <= currentY + ODAIBA_PARK_UNDERPASS_CLEARANCE)) return gangway;

  const pier = ODAIBA_PARK_PIER;
  if (parkInRect(pier, x, z)) return ODAIBA_PARK_SURFACE.pier;
  if (parkInRect(pier.ramp, x, z)) {
    const t = (pier.ramp.maxZ - z) / (pier.ramp.maxZ - pier.ramp.minZ);
    return ODAIBA_PARK_SURFACE.ground
      + (ODAIBA_PARK_SURFACE.pier - ODAIBA_PARK_SURFACE.ground) * Math.min(1, Math.max(0, t));
  }

  const deck = ODAIBA_PARK_DECK;
  if (parkInRect(deck, x, z)) return ODAIBA_PARK_SURFACE.deck;
  if (x >= deck.maxX && x <= deck.rampMaxX && z >= deck.minZ && z <= deck.maxZ) {
    const t = (deck.rampMaxX - x) / (deck.rampMaxX - deck.maxX);
    return ODAIBA_PARK_SURFACE.ground
      + (ODAIBA_PARK_SURFACE.deck - ODAIBA_PARK_SURFACE.ground) * Math.min(1, Math.max(0, t));
  }

  // 敞開式艇庫的室內木地板（比地面高 2cm，走進店內雙腳不會陷進地板）。
  const boardShedFloor = odaibaParkBoardShedFloorHeightAt(x, z);
  if (boardShedFloor !== null) return boardShedFloor;

  const beach = odaibaParkBeachHeight(x, z);
  if (beach !== null) return beach;
  return ODAIBA_PARK_SURFACE.ground;
}

/** 施工單指定的查詢名稱：所有可行走面都註冊在這個函式裡。 */
export { getOdaibaParkTerrainHeight as getTerrainHeight };

/** 這個座標是不是海面（陸地、棧橋、陸橋、半島以外的低處）。 */
export function isOdaibaParkWater(x: number, z: number): boolean {
  if (z >= odaibaParkShoreZ(x) + ODAIBA_PARK_WATER_MARGIN) return false;
  const deck = ODAIBA_PARK_DECK;
  if (parkInRect(deck, x, z)) return false;
  const pier = ODAIBA_PARK_PIER;
  if (parkInRect(pier, x, z) || parkInRect(pier.ramp, x, z)) return false;
  if (odaibaParkGangwayHeightAt(x, z) !== null) return false;
  if (odaibaParkBridgeHeight(x, z) !== null) return false;
  if (odaibaParkHexRadius(x, z) <= ODAIBA_PARK_FORT.wallRadius) return false;
  return true;
}

/** 五大分區識別碼（HUD 提示與守門測試共用）。 */
export type OdaibaParkDistrict = 'west' | 'pier' | 'beach' | 'south' | 'fort';

/** 中段碼頭區（分區②）的陸域東界：再往東就是おだいばビーチ。 */
const PIER_LAND_END_X = 8;

/** 目前所在分區（HUD 提示用）。 */
export function odaibaParkDistrictAt(x: number, z: number): OdaibaParkDistrict {
  if (odaibaParkHexRadius(x, z) <= ODAIBA_PARK_FORT.wallRadius + 0.6) return 'fort';
  const pier = ODAIBA_PARK_PIER;
  if (parkInRect(pier, x, z) || parkInRect(pier.ramp, x, z)) return 'pier';
  const plaza = ODAIBA_PARK_PLAZA;
  const inPlaza = x >= plaza.x - plaza.width / 2 && x <= plaza.x + plaza.width / 2
    && z >= plaza.z - plaza.depth / 2 && z <= plaza.z + plaza.depth / 2;
  if (z >= ODAIBA_PARK_PROMENADE.minZ || inPlaza) return 'south';
  // 親水木棧道（含東側短斜坡）永遠算西側海濱，即使金色沙灘已經鋪到它底下。
  const deck = ODAIBA_PARK_DECK;
  if (parkInRect(deck, x, z) || (x >= deck.maxX && x <= deck.rampMaxX && z >= deck.minZ && z <= deck.maxZ)) return 'west';
  // 真的踩在沙面上才算沙灘分區（沙灘已從女神像正前方一路延伸到防波堤）。
  if (odaibaParkBeachHeight(x, z) !== null) return 'beach';
  if (x <= deck.rampMaxX) return 'west';
  // 中段碼頭區的陸域（候船室、管理事務所、海上巴士）在沙灘東界以西。
  if (x < PIER_LAND_END_X) return 'pier';
  return 'beach';
}
