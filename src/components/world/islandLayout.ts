import type { Island, IslandSeason, IslandSpot } from '../../types';
import { okinawaWalkTerraceHeightAt } from '../../features/okinawa/engine/okinawaWalkSurface';
import { OKINAWA_WALK_TERRACE_RAIL_OBSTACLES } from '../../features/okinawa/engine/okinawaWalkTerraceRails';
import {
  resolveTempleJoyaWalk,
  templeJoyaWalkHeightAt,
} from '../../features/world/engine/templeJoyaWalk';
import {
  himejiCastleObstacles,
  himejiTerrainHeightAt,
  resolveHimejiMoat,
} from '../../features/world/engine/himejiMoat';
import { kokoGardenObstacles } from '../../features/world/engine/kokoGarden';
import {
  FURANO_GUIDE_POSITION,
  FURANO_SHOP_POSITION,
  FURANO_SPOT_OFFSETS,
  furanoIslandObstacles,
  furanoSpotGroundY,
  furanoTerrainHeight,
} from '../../features/world/engine/furanoLayout';
import { engyojiObstacles } from '../../features/world/engine/engyojiTemple';
import { FUJI_TV, ODAIBA_LIBERTY } from '../../data/world/odaibaLayout';
import { isOkinawaIslandId } from '../../utils/okinawaIsland';
import {
  KNOWLEDGE_NPC_POSITION,
  KNOWLEDGE_SPOT_OFFSETS,
  getKnowledgeTerrainHeight,
  knowledgeIslandObstacles,
} from './knowledgeIslandLayout';

export {
  KNOWLEDGE_BRIDGE,
  KNOWLEDGE_EMA_RACKS,
  KNOWLEDGE_GATE,
  KNOWLEDGE_HALL,
  KNOWLEDGE_NPC_POSITION,
  KNOWLEDGE_OX,
  KNOWLEDGE_PLUM_TREES,
  KNOWLEDGE_POND,
  KNOWLEDGE_SHELF_SPOTS,
  KNOWLEDGE_SPOT_OFFSETS,
  KNOWLEDGE_SURFACE_Y,
  KNOWLEDGE_WISTERIA,
  getKnowledgeTerrainHeight,
  knowledgeBridgeDeckY,
} from './knowledgeIslandLayout';

export const SEASON_STYLE = {
  spring: { grass: '#9bbf83', rim: '#d7b3b4', flower: '#edacc0', icon: '🌸', label: '春' },
  summer: { grass: '#69a95d', rim: '#79c0bd', flower: '#f3d35d', icon: '🌿', label: '夏' },
  autumn: { grass: '#bd9b55', rim: '#d28b50', flower: '#d95f38', icon: '🍁', label: '秋' },
  winter: { grass: '#e7eff0', rim: '#a8c5d6', flower: '#f9fcff', icon: '❄️', label: '冬' },
} as const satisfies Record<IslandSeason, { grass: string; rim: string; flower: string; icon: string; label: string }>;

export const ACTOR_RADIUS = 0.28;

/** 島嶼草地表面高度（島嶼本地座標）。 */
export const ISLAND_SURFACE_Y = 0.56;
/** 地理島全像投影在觀光模式中的懸浮高度（島嶼區域座標）。 */
export const GEOGRAPHY_HOLOGRAM_FLOAT_HEIGHT = 3.0;

/** 神社島山頂平台與石階參道的共用幾何常數（場景與碰撞高度共用）。 */
export const SHRINE_PLATEAU_Y = 2.0;
export const SHRINE_MOUND_Z = -3.6;
export const SHRINE_PLATEAU_RADIUS = 4.4;
export const SHRINE_TERRACE_1_Y = 1.06;
export const SHRINE_TERRACE_1_RADIUS = 5.0;
export const SHRINE_TERRACE_2_Y = 1.56;
export const SHRINE_TERRACE_2_RADIUS = 4.7;
export const SHRINE_STAIR_START_Z = 3.8;
export const SHRINE_STAIR_END_Z = 0.8;
export const SHRINE_STAIR_HALF_WIDTH = 1.9;

/** 山丘三層台地的共用資料：高度函式與實際圓柱幾何都由此產生，避免樹木／石燈籠浮空。 */
export const SHRINE_TERRACES = [
  { bottomRadius: 5.6, topRadius: SHRINE_TERRACE_1_RADIUS, bottomY: ISLAND_SURFACE_Y, topY: SHRINE_TERRACE_1_Y, color: '#5b7a4e' },
  { bottomRadius: SHRINE_TERRACE_1_RADIUS, topRadius: SHRINE_TERRACE_2_RADIUS, bottomY: SHRINE_TERRACE_1_Y, topY: SHRINE_TERRACE_2_Y, color: '#648a55' },
  { bottomRadius: SHRINE_TERRACE_2_RADIUS, topRadius: SHRINE_PLATEAU_RADIUS, bottomY: SHRINE_TERRACE_2_Y, topY: SHRINE_PLATEAU_Y, color: '#6f9860' },
] as const;

/** 外部 3D 神社島的繪馬掛所與籤詩亭位置（島嶼本地座標）。 */
export const SHRINE_EMA_RACK_POSITION: [number, number] = [5.9, 0.6];
export const SHRINE_OMIKUJI_POSITION: [number, number] = [-5.9, 0.6];
export const SHRINE_SHAMUSHO_POSITION: [number, number] = [6, 4.35];

/** 神社島階梯山丘高度：中央石階為連續斜坡，兩側為三層低面數台地。 */
export function getShrineTerrainHeight(x: number, z: number): number {
  if (Math.abs(x) <= SHRINE_STAIR_HALF_WIDTH && z >= SHRINE_STAIR_END_Z && z <= SHRINE_STAIR_START_Z) {
    const t = (SHRINE_STAIR_START_Z - z) / (SHRINE_STAIR_START_Z - SHRINE_STAIR_END_Z);
    return ISLAND_SURFACE_Y + (SHRINE_PLATEAU_Y - ISLAND_SURFACE_Y) * Math.min(1, Math.max(0, t));
  }
  const radius = Math.hypot(x, z - SHRINE_MOUND_Z);
  if (radius <= SHRINE_PLATEAU_RADIUS) return SHRINE_PLATEAU_Y;
  if (radius <= SHRINE_TERRACE_2_RADIUS) return SHRINE_TERRACE_2_Y;
  if (radius <= SHRINE_TERRACE_1_RADIUS) return SHRINE_TERRACE_1_Y;
  return ISLAND_SURFACE_Y;
}

/** 舊名稱保留給既有呼叫端；新程式碼請使用 getShrineTerrainHeight。 */
export const shrineTerrainHeight = getShrineTerrainHeight;

/** 職人島三棟工坊各自獨立石砌庭園平台與前方石階的幾何常數（場景與碰撞高度共用）。 */
export const CRAFTS_PLATFORM_Y = ISLAND_SURFACE_Y + 0.7;
export const CRAFTS_PLATFORM_STAIR_LENGTH = 1.9;
export const CRAFTS_PLATFORM_STAIR_HALF_WIDTH = 1.15;
export const CRAFTS_PLATFORM_STAIR_STEPS = 7;

export type CraftsPlatform = {
  craftId: 'matcha' | 'indigo' | 'wagashi';
  x: number;
  z: number;
  halfWidth: number;
  halfDepth: number;
};

/**
 * 左、中、右三座獨立平台：茶室在左、染坊置中後退、菓子屋在右，
 * 彼此保留充足間距，讓竹林、暖簾與曬布架都不會被鄰棟遮擋。
 */
export const CRAFTS_PLATFORMS: readonly CraftsPlatform[] = [
  { craftId: 'matcha', x: -6.1, z: 1.9, halfWidth: 2.35, halfDepth: 2.05 },
  { craftId: 'indigo', x: 0, z: -4.7, halfWidth: 2.55, halfDepth: 2.25 },
  { craftId: 'wagashi', x: 6.1, z: 1.9, halfWidth: 2.35, halfDepth: 2.05 },
] as const;

export function craftsPlatformStair(p: CraftsPlatform) {
  const end = p.z + p.halfDepth;
  return { start: end + CRAFTS_PLATFORM_STAIR_LENGTH, end };
}

/** 三棟工坊本體（不可穿越）；半徑收在牆面，讓角色能站到店門口。 */
export const CRAFTS_WORKSHOP_OBSTACLES = CRAFTS_PLATFORMS.map((platform) => ({
  x: platform.x,
  z: platform.z,
  radius: platform.craftId === 'indigo' ? 1.55 : 1.35,
}));

/**
 * 職人島地形高度：每座平台前方各有獨立石階，角色沿石階走上平台時
 * Y 座標逐階抬升。高度直接對齊 CraftGardenPlatform 畫出的階梯方塊頂面
 * （第 i 階頂面 = 島面 + (i + 1) × 每階高），角色因此不會浮空或陷進石階。
 */
export function getCraftsTerrainHeight(x: number, z: number): number {
  for (const platform of CRAFTS_PLATFORMS) {
    const stair = craftsPlatformStair(platform);
    if (Math.abs(x - platform.x) <= CRAFTS_PLATFORM_STAIR_HALF_WIDTH && z >= stair.end && z <= stair.start) {
      const t = (stair.start - z) / (stair.start - stair.end);
      const step = Math.min(
        CRAFTS_PLATFORM_STAIR_STEPS - 1,
        Math.max(0, Math.floor(t * CRAFTS_PLATFORM_STAIR_STEPS)),
      );
      return ISLAND_SURFACE_Y + ((step + 1) / CRAFTS_PLATFORM_STAIR_STEPS) * (CRAFTS_PLATFORM_Y - ISLAND_SURFACE_Y);
    }
    if (Math.abs(x - platform.x) <= platform.halfWidth && z >= platform.z - platform.halfDepth && z <= platform.z + platform.halfDepth) {
      return CRAFTS_PLATFORM_Y;
    }
  }
  return ISLAND_SURFACE_Y;
}

/* ------------------------------------------------------------------ *
 * 石川・金澤（敬語與正式書面島）：四大名景分據島嶼四方，中央留出開闊雪白步道。
 * 入口正前方是鼓門、左後方是兼六園、右前方是東茶屋街、右後方是 21 世紀美術館；
 * 場景幾何（WorldScene）與站立高度、碰撞箱共用此區常數。
 * ------------------------------------------------------------------ */

/** 金澤車站鼓門：兩側交織木柱撐起寬大微彎的木格柵屋頂，中央通道全程淨空。 */
export const KANAZAWA_TSUZUMI_GATE = {
  x: 0,
  /** 立於入口廣場內側，玩家登島後第一個穿過的迎賓大門。 */
  z: 5.15,
  /** 左右柱群中心與島嶼中線的距離：中央淨寬 2.3，約角色肩寬的 4 倍。 */
  halfWidth: 1.95,
  columnRadius: 0.34,
  /** 柱群總高（屋頂底面高度）。 */
  height: 3.5,
  roofHalfWidth: 2.8,
  roofHalfDepth: 0.8,
} as const;

/** 左前方（西側中部）兼六園：霞ヶ池與内橋亭置中，徽軫燈籠、唐崎松雪吊各自退開一段距離。 */
export const KANAZAWA_KENROKUEN = {
  x: -5.6,
  z: 1.2,
  pondRadius: 2.25,
  lantern: [-3.35, 2.85] as [number, number],
  pine: [-7.5, -0.9] as [number, number],
} as const;

/** 右後方（東北側邊緣）東茶屋街：三棟雙層木格柵町家排成一列，門前垂枝櫻與紅白燈籠步道。 */
export const KANAZAWA_HIGASHI_CHAYA = {
  houses: [
    { x: 3.9, z: 0.8 },
    { x: 5.7, z: 0.65 },
    { x: 7.5, z: 0.5 },
  ],
  halfWidth: 0.82,
  halfDepth: 0.78,
  height: 2.35,
  cherries: [
    { x: 2.7, z: 3.2, scale: 0.85 },
    { x: 8.5, z: 2.0, scale: 0.8 },
  ],
  lanterns: [
    { x: 4.1, z: 1.9 },
    { x: 4.9, z: 1.6 },
    { x: 5.7, z: 1.3 },
  ],
} as const;

/** 左後方（北側偏西）金澤 21 世紀美術館：純白幾何方塊與三原色玻璃環《Colour Activity House》。 */
export const KANAZAWA_21C = {
  x: -5.6,
  z: -5.6,
  halfWidth: 1.7,
  halfDepth: 1.15,
  height: 1.0,
  wing: { x: -4.6, z: -3.9, halfWidth: 0.85, halfDepth: 0.75, height: 0.72 },
  colourHouse: {
    x: -1.6,
    z: -2.5,
    height: 1.9,
    /** 由內而外三段彩色玻璃弧牆；整組隨美術館搬到島嶼左後方，開口同步轉向島心。 */
    rings: [
      { radius: 0.85, start: Math.PI, span: 3.4, color: '#f2c53d' },
      { radius: 1.3, start: Math.PI + 1.1, span: 3.5, color: '#35c1e0' },
      { radius: 1.75, start: Math.PI + 2.2, span: 3.2, color: '#e0408f' },
    ],
  },
} as const;

/** 特產店改站入口廣場左前方（鼓門左側外側草地），導覽巫女站到鼓門右側，兩側對稱迎賓。 */
export const KANAZAWA_SHOP_POSITION: [number, number] = [-3.6, 6.4];
export const KANAZAWA_GUIDE_POSITION: [number, number] = [3.3, 4.5];

/** 東茶屋街中央町家前的茶屋街實境體驗傳送點（燈籠＋「茶街へ」標牌）。 */
export const KANAZAWA_TEA_STREET_PORTAL: [number, number] = [5.7, 2.35];

/** 彩色玻璃環的碰撞取樣點：與場景中的三段玻璃弧牆共用同一組角度與半徑。 */
export function kanazawaColourHouseWalls(): IslandObstacle[] {
  const { x, z, rings } = KANAZAWA_21C.colourHouse;
  const walls: IslandObstacle[] = [];
  for (const ring of rings) {
    const steps = Math.max(2, Math.ceil((ring.radius * ring.span) / 0.4));
    for (let i = 0; i <= steps; i += 1) {
      const theta = ring.start + (ring.span * i) / steps;
      walls.push({ x: x + Math.sin(theta) * ring.radius, z: z + Math.cos(theta) * ring.radius, radius: 0.14 });
    }
  }
  return walls;
}

/**
 * 金澤碰撞：鼓門兩側柱群、霞ヶ池、徽軫燈籠、雪吊松、東茶屋街町家牆面、
 * 垂枝櫻與燈籠，以及 21 世紀美術館的白色方塊與彩色玻璃弧牆。
 */
function kanazawaObstacles(): IslandObstacle[] {
  const obstacles: IslandObstacle[] = [];
  const gate = KANAZAWA_TSUZUMI_GATE;
  for (const side of [-1, 1]) obstacles.push({ x: gate.x + side * gate.halfWidth, z: gate.z, radius: 0.5 });

  obstacles.push({ x: KANAZAWA_KENROKUEN.x, z: KANAZAWA_KENROKUEN.z, radius: KANAZAWA_KENROKUEN.pondRadius + 0.08 });
  obstacles.push({ x: KANAZAWA_KENROKUEN.lantern[0], z: KANAZAWA_KENROKUEN.lantern[1], radius: 0.32 });
  obstacles.push({ x: KANAZAWA_KENROKUEN.pine[0], z: KANAZAWA_KENROKUEN.pine[1], radius: 0.45 });

  const chaya = KANAZAWA_HIGASHI_CHAYA;
  for (const house of chaya.houses) {
    for (const offset of [-0.42, 0.42]) obstacles.push({ x: house.x + offset, z: house.z, radius: chaya.halfDepth + 0.05 });
  }
  for (const cherry of chaya.cherries) obstacles.push({ x: cherry.x, z: cherry.z, radius: 0.3 });
  for (const lantern of chaya.lanterns) obstacles.push({ x: lantern.x, z: lantern.z, radius: 0.18 });

  const museum = KANAZAWA_21C;
  for (const offset of [-0.85, 0, 0.85]) obstacles.push({ x: museum.x + offset, z: museum.z, radius: 1.05 });
  obstacles.push({ x: museum.wing.x, z: museum.wing.z, radius: 0.95 });
  obstacles.push(...kanazawaColourHouseWalls());
  return obstacles;
}

/* ------------------------------------------------------------------ *
 * 福井・勝山恐龍島（原因與理由島）：三大地標拉開成三角形佈局。
 * 博物館（銀色巨蛋＋玻璃長廊）退到島嶼正後方，東尋坊在左前方海崖，
 * 永平寺在右後方；場景幾何（WorldScene）與站立高度、碰撞箱共用此區常數。
 * ------------------------------------------------------------------ */
/** 博物館巨蛋中心退到島嶼正後方（+Z 為入口廣場方向）。 */
const FUKUI_MUSEUM_Z = -5.2;

export const FUKUI_MUSEUM = {
  x: 0,
  z: FUKUI_MUSEUM_Z,
  /** 博物館基座半徑：比巨蛋底面再大一圈，四周留出可站立的平台。 */
  radius: 2.95,
  /** 銀色巨蛋水平半徑（X 向）＝原本 1.35 的 1.6 倍；穹頂淨高 2.0，總高約為原本的 2.1 倍。 */
  domeRadius: 2.16,
  domeHeight: 2,
  /** 巨蛋前後略扁的橢圓比例（Z 向半徑）。 */
  domeDepthRatio: 0.78,
  /** 巨蛋底部的金屬裙板高度（貼齊平台）。 */
  drumHeight: 0.12,
  platformY: ISLAND_SURFACE_Y + 0.46,
  /** 入口長廊半寬、斜坡起訖（以巨蛋中心往 +Z 延伸，出口正對中央廣場）與玻璃頂高度。 */
  stairHalfWidth: 1.15,
  stairStartZ: FUKUI_MUSEUM_Z + 5.25,
  stairEndZ: FUKUI_MUSEUM_Z + 2.6,
  corridorHeight: 1.05,
  /** 「DINOSAUR MUSEUM」招牌門面的立柱高度與看板中心高度（看板下緣高於角色身高）。 */
  signPostHeight: 2.5,
  signBoardY: 2.15,
} as const;

/** 博物館打卡點：巨蛋入口左側的化石挖掘廣場，與 reason-spot-1 的化石坑模型共用座標。 */
export const FUKUI_MUSEUM_SPOT: [number, number] = [-3.4, 1.6];

/** 博物館右側（島嶼右後方）的巨獸暴龍：模型本體高 1.57，放大 3 倍後約 4.7，為角色身高（約 1.45）的 3.2 倍。 */
export const FUKUI_TREX_POSITION: [number, number] = [4.3, -3.4];
export const FUKUI_TREX_SCALE = 3;
/** 暴龍碰撞圓：涵蓋放大後的軀幹，尾部在頭頂高度不影響行走。 */
export const FUKUI_TREX_RADIUS = 1.5;

/** 左前方臨海的東尋坊：與 reason-spot-2 打卡點共用同一座標，與博物館長廊隔著整片中央廣場。 */
export const FUKUI_TOJINBO_POSITION: [number, number] = [-7.4, 2.4];

/** 右後方杉木環抱的大本山永平寺：與 reason-spot-3 打卡點共用同一座標。 */
export const FUKUI_EIHEIJI_POSITION: [number, number] = [6.4, -0.6];

/** 特產店與導覽 NPC：改站在入口廣場兩側，讓中央軸線與博物館動線保持淨空。 */
export const FUKUI_SHOP_POSITION: [number, number] = [6.6, 4.4];
export const FUKUI_GUIDE_POSITION: [number, number] = [-2.0, 5.2];

/** 東尋坊柱狀節理岩場的碰撞圓（相對岩場中心，與場景中的六角岩柱位置一致）。 */
export const FUKUI_TOJINBO_ROCKS: { x: number; z: number; radius: number }[] = [
  { x: FUKUI_TOJINBO_POSITION[0], z: FUKUI_TOJINBO_POSITION[1], radius: 0.8 },
  { x: FUKUI_TOJINBO_POSITION[0] - 0.85, z: FUKUI_TOJINBO_POSITION[1] + 0.7, radius: 0.6 },
  { x: FUKUI_TOJINBO_POSITION[0] + 0.8, z: FUKUI_TOJINBO_POSITION[1] - 0.75, radius: 0.55 },
];

/**
 * 銀色巨蛋的碰撞圓：以三顆圓近似「金屬裙板外緣再外擴角色半徑」的橢圓，
 * 讓角色能站到巨蛋正門前的門廊，又不會踩進裙板或穿過穹頂。
 */
function fukuiDomeObstacles(): { x: number; z: number; radius: number }[] {
  const { x, z, domeRadius } = FUKUI_MUSEUM;
  const halfWidth = domeRadius * 1.075 + ACTOR_RADIUS;
  const radius = halfWidth * 0.807;
  const offset = halfWidth - radius;
  return [-offset, 0, offset].map((dx) => ({ x: x + dx, z, radius }));
}

/** 入口長廊兩側鋼柱與招牌門柱的碰撞圓：沿斜坡取樣，廊道中央保持通行。 */
function fukuiCorridorObstacles(): { x: number; z: number; radius: number }[] {
  const { x, stairHalfWidth, stairStartZ, stairEndZ } = FUKUI_MUSEUM;
  const obstacles: { x: number; z: number; radius: number }[] = [];
  for (const t of [0.25, 0.5, 0.75]) {
    const z = stairStartZ + (stairEndZ - stairStartZ) * t;
    for (const side of [-1, 1]) obstacles.push({ x: x + side * stairHalfWidth, z, radius: 0.1 });
  }
  for (const side of [-1, 1]) obstacles.push({ x: x + side * (stairHalfWidth + 0.3), z: stairStartZ + 0.22, radius: 0.16 });
  return obstacles;
}

export const FUKUI_OBSTACLES = [
  ...fukuiDomeObstacles(),
  ...fukuiCorridorObstacles(),
  { x: FUKUI_TREX_POSITION[0], z: FUKUI_TREX_POSITION[1], radius: FUKUI_TREX_RADIUS },
  ...FUKUI_TOJINBO_ROCKS,
];

/** 恐龍島站立高度：博物館平台為平面，正面的藍色玻璃長廊斜坡與場景幾何完全同源。 */
export function getFukuiTerrainHeight(x: number, z: number): number {
  const { x: cx, z: cz, radius, platformY, stairHalfWidth, stairStartZ, stairEndZ } = FUKUI_MUSEUM;
  if (Math.abs(x - cx) <= stairHalfWidth && z >= stairEndZ && z <= stairStartZ) {
    const t = (stairStartZ - z) / (stairStartZ - stairEndZ);
    return ISLAND_SURFACE_Y + (platformY - ISLAND_SURFACE_Y) * Math.min(1, Math.max(0, t));
  }
  if (Math.hypot(x - cx, z - cz) <= radius) return platformY;
  return ISLAND_SURFACE_Y;
}

/* ------------------------------------------------------------------ *
 * 大分・別府地獄溫泉島（授受與使役被動島）：
 * 入口紅鳥居（+Z）、別府海地獄（西北）、湯布院金鱗湖（西）與九重夢大吊橋（東北）
 * 分據島嶼四方；湖面、泉池、吊橋橋面與兩端緩坡山丘的高度與碰撞箱共用此區常數。
 * ------------------------------------------------------------------ */
export const BEPPU_TORII = { x: 0, z: 5.0 } as const;

/** 湯布院・金鱗湖：西側寬闊的不規則藍綠湖泊。 */
export const BEPPU_KINRIN_LAKE = {
  x: -5.4,
  z: 1.5,
  /** 湖面基準半徑（實際湖形為不規則弧形）。 */
  radius: 2.75,
  /** 含岸邊淺灘的最大半徑：碰撞箱與楓樹環都以此為準。 */
  shoreRadius: 3.15,
} as const;

/** 湖中偏岸的深灰色石造鳥居（柱腳浸在水中）。 */
export const BEPPU_KINRIN_TORII = { x: -4.8, z: 0.9, scale: 0.9 } as const;

/** 別府・海地獄：西北側的乳白蒂芬妮藍火山岩泉池。 */
export const BEPPU_POOL = { x: -3.8, z: -5.9, radius: 2.3 } as const;

/** 九重夢大吊橋：跨越深藍溪谷，兩端各接一座緩坡小山丘。 */
export const BEPPU_BRIDGE = {
  x: 5.4,
  z: -2.0,
  /** 橋面總長（X 向）。 */
  length: 4.4,
  /** 橋面淨寬（Z 向）：角色肩寬約 0.56，淨寬 1.9 為其 3.4 倍。 */
  deckWidth: 1.9,
  /** 橋面兩端離地高度：同時是兩端山丘的丘頂高度。 */
  endLift: 0.85,
  /** 橋面中央拱高（相對兩端）。 */
  arch: 0.5,
  plankThickness: 0.08,
  /** 橋塔總高（相對島面）。 */
  towerHeight: 2.6,
  /** 橋頭山丘的緩坡半徑。 */
  hillRadius: 1.6,
} as const;

/** 橋下深藍溪流帶：沿 Z 軸貫穿兩座橋頭山丘之間。 */
export const BEPPU_STREAM = {
  x: BEPPU_BRIDGE.x,
  halfWidth: 0.9,
  startZ: 2.4,
  endZ: -5.8,
} as const;

/** 九重夢大吊橋橋面中心線高度（相對島面，t=0／1 為兩端）。 */
export function beppuBridgeDeckY(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return BEPPU_BRIDGE.endLift + Math.sin(Math.PI * clamped) * BEPPU_BRIDGE.arch;
}

/** 橋頭山丘的緩坡高度：丘頂與橋面端點等高，向外以餘弦曲線降回島面。 */
export function beppuBridgeHillHeight(distance: number): number {
  const { hillRadius, endLift, plankThickness } = BEPPU_BRIDGE;
  if (distance >= hillRadius) return ISLAND_SURFACE_Y;
  const ratio = Math.max(0, distance) / hillRadius;
  const top = ISLAND_SURFACE_Y + endLift + plankThickness / 2;
  return ISLAND_SURFACE_Y + (top - ISLAND_SURFACE_Y) * 0.5 * (1 + Math.cos(Math.PI * ratio));
}

/** 金鱗湖岸的楓樹環：以湖心為圓心的極座標，東側留出湖畔觀景入口。 */
export const BEPPU_KINRIN_MAPLES = [0.85, 1.45, 2.05, 2.65, 3.25, 3.85, 4.45, 5.05, 5.5].map((angle, index) => {
  const distance = BEPPU_KINRIN_LAKE.shoreRadius + (index % 2 ? 0.32 : 0.62);
  return {
    x: BEPPU_KINRIN_LAKE.x + Math.cos(angle) * distance,
    z: BEPPU_KINRIN_LAKE.z + Math.sin(angle) * distance,
    scale: 0.92 + (index % 3) * 0.14,
  };
});

/** 吊橋兩端山丘上的楓樹與松樹：樹根高度由 getBeppuTerrainHeight 決定。 */
export const BEPPU_BRIDGE_TREES = (() => {
  const halfLength = BEPPU_BRIDGE.length / 2;
  const tree = (side: -1 | 1, dx: number, dz: number, kind: 'maple' | 'pine', scale: number) => ({
    x: BEPPU_BRIDGE.x + side * halfLength + dx,
    z: BEPPU_BRIDGE.z + dz,
    kind,
    scale,
  });
  return [
    // 西側橋頭：楓樹與松樹落在山丘西坡，中央步道保持淨空。
    tree(-1, -0.5, 0.8, 'maple', 1.04),
    tree(-1, -0.9, -0.3, 'pine', 0.94),
    tree(-1, -0.35, -1.0, 'maple', 0.86),
    // 東側橋頭：同樣沿山坡錯落，讓吊橋兩端都被秋色包圍。
    tree(1, 0.5, 0.8, 'maple', 1.0),
    tree(1, 0.9, -0.3, 'pine', 0.92),
    tree(1, 0.35, -1.0, 'maple', 0.84),
  ] as const;
})();

/** 三大景點的打卡觀景點：都在水面外的可站立地面上，吊橋則取橋面中央。 */
export const BEPPU_KINRIN_SPOT: [number, number] = [-1.95, 0.53];
export const BEPPU_POOL_SPOT: [number, number] = [-2.1, -3.25];
export const BEPPU_BRIDGE_SPOT: [number, number] = [BEPPU_BRIDGE.x, BEPPU_BRIDGE.z];

/** 特產店改站入口廣場右側的乾地，避開橋下溪流與溫泉池。 */
export const BEPPU_SHOP_POSITION: [number, number] = [6.4, 4.6];

export const BEPPU_OBSTACLES = [
  // 泉池與湖泊皆不可踏入，碰撞半徑略大於水面。
  { x: BEPPU_POOL.x, z: BEPPU_POOL.z, radius: BEPPU_POOL.radius + 0.25 },
  { x: BEPPU_KINRIN_LAKE.x, z: BEPPU_KINRIN_LAKE.z, radius: BEPPU_KINRIN_LAKE.shoreRadius },
  // 吊橋只阻擋四根橋塔立柱，橋面全程保持淨空可通行。
  ...[-1, 1].flatMap((side) => [-1, 1].map((lane) => ({
    x: BEPPU_BRIDGE.x + (side * BEPPU_BRIDGE.length) / 2,
    z: BEPPU_BRIDGE.z + lane * (BEPPU_BRIDGE.deckWidth / 2 + 0.06),
    radius: 0.16,
  }))),
  // 湖畔楓樹與橋頭樹木不可穿越。
  ...BEPPU_KINRIN_MAPLES.map((tree) => ({ x: tree.x, z: tree.z, radius: 0.26 })),
  ...BEPPU_BRIDGE_TREES.map((tree) => ({ x: tree.x, z: tree.z, radius: 0.26 })),
];

/** 溫泉島站立高度：吊橋橋面與兩端緩坡山丘皆與場景幾何完全同源。 */
export function getBeppuTerrainHeight(x: number, z: number): number {
  const { x: cx, z: cz, length, deckWidth, plankThickness } = BEPPU_BRIDGE;
  const halfLength = length / 2;
  if (Math.abs(x - cx) <= halfLength && Math.abs(z - cz) <= deckWidth / 2) {
    const t = (x - (cx - halfLength)) / length;
    return ISLAND_SURFACE_Y + beppuBridgeDeckY(t) + plankThickness / 2;
  }
  for (const side of [-1, 1]) {
    const distance = Math.hypot(x - (cx + side * halfLength), z - cz);
    if (distance < BEPPU_BRIDGE.hillRadius) return beppuBridgeHillHeight(distance);
  }
  return ISLAND_SURFACE_Y;
}

/* ------------------------------------------------------------------ *
 * 東京・台場（推測與傳聞島）：御台場海濱公園、自由女神與彩虹大橋。
 * 左半區是海濱公園木棧道觀景台與東京灣沙灘，右半區是跨海彩虹大橋，
 * 正後方保留富士電視台球體展望室；站立高度與碰撞箱共用此區常數。
 * ------------------------------------------------------------------ */
export const ODAIBA_BAY = { x: -8.5, z: -0.8, sandRadius: 3.3, waterRadius: 2.75 } as const;

/** 御台場海濱公園木棧道：抬高 0.44 的觀景平台，前方斜坡銜接入口廣場。 */
export const ODAIBA_BOARDWALK = {
  x: -6.0,
  z: 0.8,
  halfWidth: 2.35,
  halfDepth: 1.9,
  y: ISLAND_SURFACE_Y + 0.44,
  stairHalfWidth: 1.25,
  stairStartZ: 3.85,
  stairEndZ: 2.7,
} as const;

/** 自由女神像基座中心（站在木棧道甲板上，面向入口廣場）；尺寸表與石座包圍盒同源。 */
export { ODAIBA_LIBERTY };

/**
 * 彩虹大橋：引道斜坡、橋面、兩座 H 型主塔與錨碇端。
 *
 * 整座橋連同橋下的湾岸水池一起往前（＋Z、更靠近入口灰色圓形廣場前緣）、
 * 往右（＋X）平移：橋面中心線移到 z=1.6，北側護欄離廣場前緣仍有 0.6m 淨距；
 * 引道起點右移到 rampStartX=3.0，錨碇端收在 modelEndX=8.6，
 * 與後方富士電視台（z=-4.6）拉開 6.2m，橋墩與錨碇端都穩穩落在島面上。
 */
export const ODAIBA_BRIDGE = {
  /** 橋面中心線（Z 向）。 */
  z: 1.6,
  halfWidth: 0.95,
  /** 引道斜坡起訖（X 向）：從中央廣場走上橋面。 */
  rampStartX: 3,
  rampEndX: 4.3,
  /** 橋體幾何延伸到島內的錨碇端（不再頂到島緣）。 */
  modelEndX: 8.6,
  deckY: ISLAND_SURFACE_Y + 0.94,
  /** 主塔塔頂：低於富士電視台球體（球心 4.32、下緣 3.46）。 */
  towerTopY: 3.9,
  towers: [4.65, 7.15] as const,
} as const;

/**
 * 彩虹大橋錨碇端旁的灣岸小海灣：沙環與水面都留在島台之內，
 * 中心跟著錨碇端一起往前、往右平移，橋墩不會落在水裡。
 */
export const ODAIBA_COVE = {
  x: 7.9,
  z: -1.9,
  sandRadius: 1.75,
  waterRadius: 1.4,
} as const;

/** 台場站立高度：海濱木棧道、彩虹大橋引道與橋面皆與場景幾何完全同源。 */
export function getOdaibaTerrainHeight(x: number, z: number): number {
  const deck = ODAIBA_BOARDWALK;
  if (Math.abs(x - deck.x) <= deck.stairHalfWidth && z >= deck.stairEndZ && z <= deck.stairStartZ) {
    const t = (deck.stairStartZ - z) / (deck.stairStartZ - deck.stairEndZ);
    return ISLAND_SURFACE_Y + (deck.y - ISLAND_SURFACE_Y) * Math.min(1, Math.max(0, t));
  }
  if (Math.abs(x - deck.x) <= deck.halfWidth && z >= deck.z - deck.halfDepth && z <= deck.z + deck.halfDepth) return deck.y;
  const bridge = ODAIBA_BRIDGE;
  if (Math.abs(z - bridge.z) <= bridge.halfWidth && x >= bridge.rampStartX && x <= bridge.modelEndX) {
    if (x <= bridge.rampEndX) {
      const t = (x - bridge.rampStartX) / (bridge.rampEndX - bridge.rampStartX);
      return ISLAND_SURFACE_Y + (bridge.deckY - ISLAND_SURFACE_Y) * Math.min(1, Math.max(0, t));
    }
    return bridge.deckY;
  }
  return ISLAND_SURFACE_Y;
}

/** 彩虹大橋主纜高度：橋塔處最高、跨中下垂、錨碇端回到橋面（拋物線近似）。 */
export function odaibaBridgeCableY(x: number): number {
  const bridge = ODAIBA_BRIDGE;
  const [towerA, towerB] = bridge.towers;
  const mid = (towerA + towerB) / 2;
  const sag = bridge.deckY + 0.46;
  const anchor = bridge.deckY + 0.16;
  const curve = (t: number) => Math.pow(Math.min(1, Math.max(0, t)), 1.7);
  if (x <= towerA) return anchor + (bridge.towerTopY - anchor) * curve((x - bridge.rampStartX) / (towerA - bridge.rampStartX));
  if (x <= mid) return sag + (bridge.towerTopY - sag) * curve((mid - x) / (mid - towerA));
  if (x <= towerB) return sag + (bridge.towerTopY - sag) * curve((x - mid) / (towerB - mid));
  return anchor + (bridge.towerTopY - anchor) * curve((bridge.modelEndX - x) / (bridge.modelEndX - towerB));
}

/** 沿線段配置護欄立柱的碰撞圓（入口與引道保持淨空）。 */
function railingObstacles(from: [number, number], to: [number, number], radius = 0.12): IslandObstacle[] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const steps = Math.max(1, Math.ceil(length / 0.75));
  return Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    return { x: from[0] + (to[0] - from[0]) * t, z: from[1] + (to[1] - from[1]) * t, radius };
  });
}

/**
 * 台場碰撞：富士電視台本體、自由女神基座、灣岸水面，
 * 木棧道海側護欄與彩虹大橋兩側護欄（角色只能由中央引道走上橋面）。
 */
function odaibaObstacles(): IslandObstacle[] {
  const deck = ODAIBA_BOARDWALK;
  const bridge = ODAIBA_BRIDGE;
  const left = deck.x - deck.halfWidth;
  const right = deck.x + deck.halfWidth;
  const back = deck.z - deck.halfDepth;
  const front = deck.z + deck.halfDepth;
  const gap = deck.stairHalfWidth;
  const obstacles: IslandObstacle[] = [
    // 富士電視台台階廣場的外接圓：整座大樓（含三階）都不能被穿過。
    { x: FUJI_TV.x, z: FUJI_TV.z, radius: Math.hypot(FUJI_TV.podium.halfWidth, FUJI_TV.podium.halfDepth) },
    { x: ODAIBA_LIBERTY.x, z: ODAIBA_LIBERTY.z, radius: 0.66 },
    // 露出於木棧道後方的灣岸水面，避免角色走進海裡。
    { x: ODAIBA_BAY.x - 0.2, z: ODAIBA_BAY.z - 1.8, radius: 1.3 },
  ];
  obstacles.push(...railingObstacles([left, back], [left, front], 0.22));
  obstacles.push(...railingObstacles([left, back], [right, back], 0.22));
  obstacles.push(...railingObstacles([left, front], [deck.x - gap, front], 0.22));
  obstacles.push(...railingObstacles([deck.x + gap, front], [right, front], 0.22));
  // 橋面護欄加厚：0.28 的碰撞圓讓角色無法從側面「翻」上 0.94 高的橋面，只能走中央引道。
  obstacles.push(...railingObstacles([bridge.rampStartX, bridge.z - bridge.halfWidth], [bridge.modelEndX, bridge.z - bridge.halfWidth], 0.28));
  obstacles.push(...railingObstacles([bridge.rampStartX, bridge.z + bridge.halfWidth], [bridge.modelEndX, bridge.z + bridge.halfWidth], 0.28));
  obstacles.push(...railingObstacles([bridge.modelEndX - 0.06, bridge.z - bridge.halfWidth], [bridge.modelEndX - 0.06, bridge.z + bridge.halfWidth], 0.28));
  for (const towerX of bridge.towers) {
    for (const side of [-1, 1]) obstacles.push({ x: towerX, z: bridge.z + side * (bridge.halfWidth - 0.16), radius: 0.16 });
  }
  return obstacles;
}

/* ------------------------------------------------------------------ *
 * 靜岡・富士山島（N1～N5 綜合試煉神殿）：
 * 中央是雲霧環繞的富士山，左前方是富士山本宮淺間大社（朱紅本殿、明神大鳥居、
 * 石燈籠參道與湧玉池），右前方是白絲瀑布的弧形熔岩峭壁與翡翠碧潭，
 * 左後方是三保松原的松林與駿河灣海岸線。場景幾何（WorldScene）與碰撞箱共用此區常數。
 * ------------------------------------------------------------------ */

/** 富士山山體與山腰雲帶：雲霧以多團半透明浮雲取代原本的實體白色圓環。 */
export const FUJI_VOLCANO = {
  radius: 3.05,
  height: 7.1,
  /** 山腰雲帶的中心高度、環繞半徑與雲團數量。 */
  cloudY: 3.4,
  cloudRadius: 2.45,
  cloudCount: 11,
} as const;

/**
 * 富士山本宮淺間大社：本地 +Z 朝向入口廣場，玩家登島後即可看見明神大鳥居、
 * 石燈籠參道與本殿正面；穿過鳥居後停在本殿前的賽錢箱。
 */
export const FUJI_ASAMA_SHRINE = {
  x: -8.25,
  z: 6.3,
  yaw: 0,
  /** 明神大鳥居：總高 3.55，約為角色身高（1.45）的 2.4 倍。 */
  torii: { localZ: 3.45, halfWidth: 1.55, height: 3.55 },
  /** 本殿基壇中心與屋身半寬／半深（面寬 3.2、進深 2.2）。 */
  hall: { localZ: -0.95, halfWidth: 1.6, halfDepth: 1.1 },
  /** 石燈籠參道：三對燈籠沿本殿正前方等距排列。 */
  lanternZ: [2.45, 1.45, 0.45],
  lanternX: 1.42,
  /** 湧玉池：本殿左側的雪融靈泉與紅色和風小拱橋。 */
  pond: { localX: -2.55, localZ: 0.75, radius: 1.35 },
} as const;

/** 淺間大社本地座標（+Z 朝島心）轉世界座標：場景群組與碰撞箱共用同一組旋轉公式。 */
export function fujiShrinePoint(localX: number, localZ: number): { x: number; z: number } {
  const { x, z, yaw } = FUJI_ASAMA_SHRINE;
  return {
    x: x + localX * Math.cos(yaw) + localZ * Math.sin(yaw),
    z: z - localX * Math.sin(yaw) + localZ * Math.cos(yaw),
  };
}

/**
 * 白絲瀑布：半圓弧熔岩峭壁在本地 +Z 側，開口朝西南迎向入口廣場與島心，
 * 十餘道絲絹水簾沿著岩壁內側落入翡翠碧潭。岩壁再以 X／Z 不等比放大成寬闊的弧面。
 */
export const FUJI_SHIRAITO_FALLS = {
  x: 8.25,
  z: 6.3,
  yaw: (3 * Math.PI) / 4,
  /** 岩壁底／頂半徑與高度：上窄下寬，形成微微前傾的熔岩崖面。 */
  cliffRadius: 2.8,
  cliffTopRadius: 2.5,
  cliffHeight: 2.5,
  /** 弧壁總張角（弧度）與水簾數量、懸掛半徑。 */
  cliffSpan: 3.6,
  streams: 14,
  streamRadius: 2.5,
  /** 岩壁與碧潭的橢圓比例：讓弧形崖面比深度更寬，氣勢更接近真實白絲瀑布。 */
  cliffScaleX: 1.24,
  cliffScaleZ: 0.92,
  /** 翡翠碧潭：圓心略往岩壁方向偏移，潭面前緣正對打卡點。 */
  pool: { localZ: 0.85, radius: 2.15 },
} as const;

/** 白絲瀑布本地座標轉世界座標（本地 +Z 朝島外）。 */
export function fujiFallsPoint(localX: number, localZ: number): { x: number; z: number } {
  const { x, z, yaw } = FUJI_SHIRAITO_FALLS;
  return {
    x: x + localX * Math.cos(yaw) + localZ * Math.sin(yaw),
    z: z - localX * Math.sin(yaw) + localZ * Math.cos(yaw),
  };
}

/** 富士山山頂奧宮：位於山體後方，與 challenge-spot-1 打卡點共用座標。 */
export const FUJI_SUMMIT_OKUMIYA = { x: 0, z: -9, radius: 0.95 } as const;

/** 三保松原：左後方的松林、砂濱與駿河灣海岸線，正對富士山遠景。 */
export const FUJI_MIHO_MATSUBARA = {
  /** 砂濱與海岸線的環形帶（以島心為圓心的極座標角度）。 */
  beach: { innerRadius: 11.3, outerRadius: 14.4, thetaStart: Math.PI * 0.52, thetaLength: Math.PI * 0.44 },
  surf: { innerRadius: 14.2, outerRadius: 15.1 },
  /** 九棵黑松沿著砂濱內緣排成一列，樹高錯落。 */
  pines: Array.from({ length: 9 }, (_, index) => {
    const angle = Math.PI * (0.56 + index * 0.045);
    const distance = 10.7 + (index % 3) * 1.05;
    return {
      x: Math.cos(angle) * distance,
      z: -Math.sin(angle) * distance,
      scale: 0.86 + (index % 4) * 0.13,
      lean: Math.sin(index * 2.1) * 0.12,
    };
  }),
  /** 環島樹木的排除區：砂濱與海面上不再長出通用環島樹種。 */
  treeAvoid: Array.from({ length: 3 }, (_, index) => {
    const angle = Math.PI * (0.56 + index * 0.18);
    return { x: Math.cos(angle) * 13, z: -Math.sin(angle) * 13, radius: 3.6 };
  }),
} as const;

/**
 * 富士山島碰撞：富士山本體、淺間大社本殿與大鳥居雙柱、石燈籠、湧玉池、
 * 白絲瀑布弧形岩壁與碧潭、山頂奧宮，以及三保松原的松樹。
 * 參道、砂濱與潭畔觀景處全程可步行。
 */
function fujiIslandObstacles(): IslandObstacle[] {
  // 山麓石階前緣仍可站立：碰撞半徑略小於圓錐在地面高度的實際半徑。
  const obstacles: IslandObstacle[] = [{ x: 0, z: 0, radius: FUJI_VOLCANO.radius - 0.3 }];

  const shrine = FUJI_ASAMA_SHRINE;
  for (const localX of [-0.78, 0.78]) {
    const point = fujiShrinePoint(localX, shrine.hall.localZ);
    obstacles.push({ x: point.x, z: point.z, radius: 1.08 });
  }
  for (const side of [-1, 1]) {
    const point = fujiShrinePoint(side * shrine.torii.halfWidth, shrine.torii.localZ);
    obstacles.push({ x: point.x, z: point.z, radius: 0.3 });
  }
  for (const localZ of shrine.lanternZ) {
    for (const side of [-1, 1]) {
      const point = fujiShrinePoint(side * shrine.lanternX, localZ);
      obstacles.push({ x: point.x, z: point.z, radius: 0.2 });
    }
  }
  const pond = fujiShrinePoint(shrine.pond.localX, shrine.pond.localZ);
  obstacles.push({ x: pond.x, z: pond.z, radius: shrine.pond.radius + 0.12 });

  const falls = FUJI_SHIRAITO_FALLS;
  const wallSteps = 12;
  for (let index = 0; index <= wallSteps; index += 1) {
    const theta = -falls.cliffSpan / 2 + (falls.cliffSpan * index) / wallSteps;
    const radius = falls.cliffRadius - 0.18;
    const local = { x: Math.sin(theta) * radius * falls.cliffScaleX, z: Math.cos(theta) * radius * falls.cliffScaleZ };
    const point = fujiFallsPoint(local.x, local.z);
    obstacles.push({ x: point.x, z: point.z, radius: 0.46 });
  }
  const pool = fujiFallsPoint(0, falls.pool.localZ);
  obstacles.push({ x: pool.x, z: pool.z, radius: falls.pool.radius * falls.cliffScaleZ });

  obstacles.push({ x: FUJI_SUMMIT_OKUMIYA.x, z: FUJI_SUMMIT_OKUMIYA.z, radius: FUJI_SUMMIT_OKUMIYA.radius });
  for (const pine of FUJI_MIHO_MATSUBARA.pines) obstacles.push({ x: pine.x, z: pine.z, radius: 0.34 });
  return obstacles;
}

/**
 * 廣島宮島・彌山：山體、正面石階與山頂木造瞭望台共用同一組幾何常數。
 * 場景網格（WorldScene 的 MiyajimaMountain）與角色／NPC 的站立高度都由此產生，
 * 因此山腳一定貼齊地面、每一階都與山頂平台嚴密接合。
 */
export const MIYAJIMA_OFFSET: [number, number] = [-5.2, 3.7];
/** 山腳半徑：比原本低面數小山丘（1.3）大約 1.7 倍，同時不壓到環島的淡藍色邊界線。 */
export const MIYAJIMA_BASE_RADIUS = 2.25;
export const MIYAJIMA_SUMMIT_RADIUS = 1.05;
/** 山頂平台表面高度（島嶼本地座標）。 */
export const MIYAJIMA_SUMMIT_Y = ISLAND_SURFACE_Y + 2.15;
export const MIYAJIMA_LOOKOUT_RADIUS = 0.92;
/** 正面石階的階數與寬度（+Z 面，正對島嶼入口）。 */
export const MIYAJIMA_STAIR_STEPS = 9;
export const MIYAJIMA_STAIR_HALF_WIDTH = 0.7;
/**
 * 石階走廊整體沿 +Z 外推的距離。外推後每一階的踏面都完全落在山體多邊形之外，
 * 山壁不會再從石階中間穿出來，同時階高仍與 getMiyajimaTerrainHeight 完全一致。
 */
export const MIYAJIMA_STAIR_OUTSET = 0.32;

/**
 * 彌山站立高度：山頂平台為平面、正面石階為逐階台階、其餘山腰為連續斜坡。
 * 三種地形共用同一份高度資料，角色沿斜坡或石階上山都不會穿模或浮空。
 */
export function getMiyajimaTerrainHeight(x: number, z: number): number {
  const dx = x - MIYAJIMA_OFFSET[0];
  const dz = z - MIYAJIMA_OFFSET[1];
  const distance = Math.hypot(dx, dz);
  const rise = MIYAJIMA_SUMMIT_Y - ISLAND_SURFACE_Y;
  const stairOuter = MIYAJIMA_BASE_RADIUS + MIYAJIMA_STAIR_OUTSET;
  const stairInner = MIYAJIMA_SUMMIT_RADIUS + MIYAJIMA_STAIR_OUTSET;
  if (Math.abs(dx) <= MIYAJIMA_STAIR_HALF_WIDTH && dz > 0) {
    if (dz >= stairOuter) return ISLAND_SURFACE_Y;
    // 石階口到山頂之間是與山頂同高的平台，角色不會在最後一階與山頂之間掉下去。
    if (dz <= stairInner) return MIYAJIMA_SUMMIT_Y;
    const t = (stairOuter - dz) / (stairOuter - stairInner);
    const step = Math.min(MIYAJIMA_STAIR_STEPS - 1, Math.floor(t * MIYAJIMA_STAIR_STEPS));
    return ISLAND_SURFACE_Y + rise * ((step + 1) / MIYAJIMA_STAIR_STEPS);
  }
  if (distance >= MIYAJIMA_BASE_RADIUS) return ISLAND_SURFACE_Y;
  if (distance <= MIYAJIMA_SUMMIT_RADIUS) return MIYAJIMA_SUMMIT_Y;
  const t = (MIYAJIMA_BASE_RADIUS - distance) / (MIYAJIMA_BASE_RADIUS - MIYAJIMA_SUMMIT_RADIUS);
  return ISLAND_SURFACE_Y + rise * t;
}

/**
 * 京都島內「二年坂・三年坂」地標旁的傳送光圈位置（島嶼本地座標）：
 * 位於西南町家老街的入口前方，與老街、八坂塔步道保持安全距離。
 */
export const KYOTO_SLOPE_PORTAL_OFFSET: [number, number] = [-7.6, 4.5];

/**
 * 京都二年坂・三年坂：整座島化為由前（+Z）向後（-Z）階梯式抬升的東山町家坡道。
 * 幾何與角色物理共用同一份 KYOTO_TERRAIN_SEGMENTS，避免踏板高度與碰撞高度不一致。
 */
export const KYOTO_TERRAIN_FRONT_Z = 9.4;
export const KYOTO_TERRAIN_BACK_Z = -9.4;
export const KYOTO_STAIR_START_Z = 6.4;
export const KYOTO_STEP_DEPTH = 0.7;
export const KYOTO_STEP_RISE = 0.15;
export const KYOTO_STREET_HALF_WIDTH = 2.0;
export const KYOTO_BUILDING_FRONT_X = 2.6;
/** 町家石垣必須向下延伸到此高度，從任何視角都不會看到懸空的地基。 */
export const KYOTO_FOUNDATION_BOTTOM_Y = -1.0;
export const KYOTO_LANDING_1_TOP_Y = 1.61;
export const KYOTO_LANDING_2_TOP_Y = 2.51;
export const KYOTO_TOP_PLATEAU_Y = 3.11;
/** 島緣保留 0.2 的安全距離，角色不會走到沒有地形支撐的邊緣。 */
export const KYOTO_WALK_MIN_Z = -9.2;
export const KYOTO_WALK_MAX_Z = 9.2;

export type KyotoTerrainSegment = {
  zStart: number;
  zEnd: number;
  topY: number;
  kind: 'plaza' | 'step' | 'landing' | 'plateau';
};

const KYOTO_FLIGHTS = [
  { startZ: KYOTO_STAIR_START_Z, steps: 7, baseY: ISLAND_SURFACE_Y },
  { startZ: 0.3, steps: 6, baseY: KYOTO_LANDING_1_TOP_Y },
  { startZ: -5.1, steps: 4, baseY: KYOTO_LANDING_2_TOP_Y },
] as const;

function buildKyotoTerrainSegments(): KyotoTerrainSegment[] {
  const segments: KyotoTerrainSegment[] = [
    { zStart: KYOTO_TERRAIN_FRONT_Z, zEnd: KYOTO_STAIR_START_Z, topY: ISLAND_SURFACE_Y, kind: 'plaza' },
  ];
  const addFlight = (flight: (typeof KYOTO_FLIGHTS)[number]) => {
    for (let index = 0; index < flight.steps; index += 1) {
      const zStart = flight.startZ - index * KYOTO_STEP_DEPTH;
      segments.push({
        zStart,
        zEnd: zStart - KYOTO_STEP_DEPTH,
        topY: flight.baseY + (index + 1) * KYOTO_STEP_RISE,
        kind: 'step',
      });
    }
  };
  addFlight(KYOTO_FLIGHTS[0]);
  segments.push({ zStart: 1.5, zEnd: 0.3, topY: KYOTO_LANDING_1_TOP_Y, kind: 'landing' });
  addFlight(KYOTO_FLIGHTS[1]);
  segments.push({ zStart: -3.9, zEnd: -5.1, topY: KYOTO_LANDING_2_TOP_Y, kind: 'landing' });
  addFlight(KYOTO_FLIGHTS[2]);
  segments.push({ zStart: -7.9, zEnd: KYOTO_TERRAIN_BACK_Z, topY: KYOTO_TOP_PLATEAU_Y, kind: 'plateau' });
  return segments;
}

/** 由前低到後高的完整階梯剖面；場景幾何與 getKyotoSlopeHeight 都由此產生。 */
export const KYOTO_TERRAIN_SEGMENTS = buildKyotoTerrainSegments();

/**
 * 京都坡道統一高度函式：前方入口廣場最低，沿 -Z 方向經三段石階與兩處平台抵達山頂。
 * 所有角色、NPC、樹木、街燈與建築地基都必須用此函式取得站立高度。
 */
export function getKyotoSlopeHeight(x: number, z: number): number {
  for (const segment of KYOTO_TERRAIN_SEGMENTS) {
    if (z <= segment.zStart && z >= segment.zEnd) return segment.topY;
  }
  return z > KYOTO_TERRAIN_FRONT_Z ? ISLAND_SURFACE_Y : KYOTO_TOP_PLATEAU_Y;
}

export type KyotoMachiyaPalette = 'red' | 'indigo' | 'cream' | 'dark';

export type KyotoMachiya = {
  id: string;
  side: -1 | 1;
  z: number;
  width: number;
  depth: number;
  floors: 2 | 3;
  palette: KyotoMachiyaPalette;
  /** 店門口是否擺放三把並排和傘 */
  wagasa?: boolean;
};

/** 沿坡道兩側錯落排列的十棟町家（x 由深度與街道前緣推算）。 */
export const KYOTO_MACHIYA: KyotoMachiya[] = [
  { id: 'kyoto-left-1', side: -1, z: 6.1, width: 3.0, depth: 2.4, floors: 2, palette: 'red', wagasa: true },
  { id: 'kyoto-left-2', side: -1, z: 2.6, width: 3.2, depth: 2.6, floors: 2, palette: 'indigo' },
  { id: 'kyoto-left-3', side: -1, z: -0.9, width: 2.8, depth: 2.4, floors: 3, palette: 'dark' },
  { id: 'kyoto-left-4', side: -1, z: -4.3, width: 3.2, depth: 2.6, floors: 2, palette: 'cream', wagasa: true },
  { id: 'kyoto-left-5', side: -1, z: -7.7, width: 2.6, depth: 2.4, floors: 2, palette: 'red' },
  { id: 'kyoto-right-1', side: 1, z: 4.7, width: 3.0, depth: 2.4, floors: 2, palette: 'cream' },
  { id: 'kyoto-right-2', side: 1, z: 1.2, width: 3.2, depth: 2.6, floors: 2, palette: 'red', wagasa: true },
  { id: 'kyoto-right-3', side: 1, z: -2.3, width: 2.8, depth: 2.4, floors: 3, palette: 'indigo' },
  { id: 'kyoto-right-4', side: 1, z: -5.7, width: 3.2, depth: 2.6, floors: 2, palette: 'dark' },
  { id: 'kyoto-right-5', side: 1, z: -8.3, width: 2.2, depth: 2.2, floors: 2, palette: 'cream' },
];

export function kyotoMachiyaX(machiya: KyotoMachiya): number {
  return machiya.side * (KYOTO_BUILDING_FRONT_X + machiya.depth / 2);
}

/** 坡道中段與山頂的垂枝櫻花樹（樹根高度由 getKyotoSlopeHeight 決定）。 */
export const KYOTO_CHERRY_TREES = [
  { x: -3.3, z: 0.9, scale: 0.95 },
  { x: 3.3, z: -0.6, scale: 1.0 },
  { x: -2.4, z: -9.0, scale: 1.1 },
  { x: 2.4, z: -9.0, scale: 1.1 },
];

/** 山頂小型神社與鳥居：角色可走到鳥居前，拜殿本體不可穿越。 */
export const KYOTO_SHRINE_POSITION = { x: 0, z: -8.6, radius: 1.15 } as const;

/** 入口石燈籠一對，與街燈共同框住坡道起點。 */
export const KYOTO_STONE_LANTERNS = [
  { x: -2.2, z: 6.7 },
  { x: 2.2, z: 6.7 },
];

/** 沿街暖黃復古街燈（x 落在街道邊緣，不擋住中央動線）。 */
export const KYOTO_STREET_LAMPS = [
  { x: -2.35, z: 5.4 },
  { x: 2.35, z: 3.2 },
  { x: -2.35, z: -0.2 },
  { x: 2.35, z: -3.4 },
  { x: -2.35, z: -6.6 },
  { x: 2.35, z: -7.7 },
];

/* ------------------------------------------------------------------ *
 * 京都島（五十音初心島）：三大景點分區
 * 場景網格（WorldScene 的 KanaIslandScenery）、NPC 動線與碰撞都共用此區常數，
 * 因此鳥居柱、町家牆面、五重塔與步道永遠對齊，不會互相穿模。
 * ------------------------------------------------------------------ */

/** 島中央石板圓環：步道由此放射到三大景點，並以 +Z 入口廣場為起點。 */
export const KANA_CENTER_PLAZA_RADIUS = 1.9;

/** 東北區：伏見稻荷大社・千本鳥居的參道隧道。 */
export const KANA_TORII_TUNNEL = {
  start: [3.2, 4.6] as [number, number],
  end: [6, -3.2] as [number, number],
  count: 10,
  /** 兩側柱子內側淨寬，遠大於角色碰撞直徑（0.56）。 */
  opening: 1.8,
  /** 參道石板半寬。 */
  pathHalfWidth: 1.15,
} as const;

/** 鳥居構件尺寸：總高 1.98，約為登島角色身高的 2.1 倍。 */
export const KANA_TORII = {
  pillarHeight: 1.78,
  pillarWidth: 0.16,
  pillarOffset: KANA_TORII_TUNNEL.opening / 2 + 0.08,
  kasagiHeight: 0.2,
  kasagiDepth: 0.4,
  kasagiOverhang: 0.22,
  nukiY: 1.32,
  nukiHeight: 0.12,
} as const;

export type KanaToriiPlacement = { x: number; z: number; yaw: number };

/** 沿參道等距排列的鳥居（場景與碰撞共用同一份座標）。 */
export function kanaToriiPlacements(): KanaToriiPlacement[] {
  const [startX, startZ] = KANA_TORII_TUNNEL.start;
  const [endX, endZ] = KANA_TORII_TUNNEL.end;
  const yaw = Math.atan2(endX - startX, endZ - startZ);
  return Array.from({ length: KANA_TORII_TUNNEL.count }, (_, index) => {
    const t = index / (KANA_TORII_TUNNEL.count - 1);
    return { x: startX + (endX - startX) * t, z: startZ + (endZ - startZ) * t, yaw };
  });
}

/** 第一座鳥居前的石板前庭：串接中央步道與參道。 */
export const KANA_TORII_FORECOURT_RADIUS = 1.7;

/** 參道沿線座標：t=0 為第一座鳥居、t=1 為最後一座，lateral 為右手法向量位移。 */
export function kanaTunnelPoint(t: number, lateral = 0): { x: number; z: number } {
  const [startX, startZ] = KANA_TORII_TUNNEL.start;
  const [endX, endZ] = KANA_TORII_TUNNEL.end;
  const dx = endX - startX;
  const dz = endZ - startZ;
  const length = Math.hypot(dx, dz);
  return {
    x: startX + dx * t + (dz / length) * lateral,
    z: startZ + dz * t - (dx / length) * lateral,
  };
}

const KANA_TUNNEL_YAW = Math.atan2(
  KANA_TORII_TUNNEL.end[0] - KANA_TORII_TUNNEL.start[0],
  KANA_TORII_TUNNEL.end[1] - KANA_TORII_TUNNEL.start[1],
);

/** 參道終點打卡空地的左右一對狐狸石像（面向打卡光圈）。 */
const KANA_COURTYARD_T = 1.115;
export const KANA_FOX_STATUES: { x: number; z: number; yaw: number }[] = [1.35, -1.35].map((lateral) => ({
  ...kanaTunnelPoint(KANA_COURTYARD_T, lateral),
  yaw: lateral > 0 ? KANA_TUNNEL_YAW - Math.PI / 2 : KANA_TUNNEL_YAW + Math.PI / 2,
}));

/** 東北區：參道終點的拜殿本體（不可穿越）。 */
export const KANA_SHRINE_HALL = { x: 3.3, z: -5.3, width: 2.0, depth: 1.4, yaw: 0.91 } as const;

/** 西北區：八坂塔（法觀寺）五重塔。 */
export const KANA_PAGODA = { x: -5, z: -5.4, baseHalfWidth: 1.1 } as const;

/** 西南區：白牆黑瓦的町家老街，正面朝 +X 面向中央步道。 */
export const KANA_MACHIYA = [
  { x: -7.9, z: 2.55, halfWidth: 0.68, halfDepth: 0.7, palette: 'cream' },
  { x: -7.9, z: 0.85, halfWidth: 0.68, halfDepth: 0.7, palette: 'indigo' },
  { x: -7.9, z: -0.85, halfWidth: 0.68, halfDepth: 0.7, palette: 'red' },
  { x: -7.9, z: -2.55, halfWidth: 0.68, halfDepth: 0.7, palette: 'cream' },
] as const;

/** 八坂塔周圍的櫻花樹。 */
export const KANA_CHERRY_TREES = [
  { x: -7.9, z: -4.9, scale: 1.05 },
  { x: -2.6, z: -6.6, scale: 0.95 },
];

/** 步道與八坂塔前的石燈籠（全部落在步道外側，不擋通行）。 */
export const KANA_STONE_LANTERNS = [
  { ...kanaTunnelPoint(0.14, -1.9) },
  { ...kanaTunnelPoint(0.62, -1.9) },
  { x: -3.2, z: -3.4 },
  { x: -6.4, z: -3.6 },
];

/** 三大景點之間的石板步道（由中央圓環放射）。 */
export const KANA_PATHS = [
  { from: [0, 0], to: [0, 6.2], width: 1.1 },
  { from: [0, 0], to: [1.8, 5.4], width: 0.9 },
  { from: [0, 0], to: [-5.4, 1.6], width: 1 },
  { from: [0, 0], to: [-4.4, -2.6], width: 1 },
] as const;

/** 觀光客 NPC 的導覽動線：入口廣場 → 町家老街 → 八坂塔 → 千本鳥居隧道。 */
export const KANA_TOURIST_ROUTE: [number, number][] = [
  [0, 6],
  [0, 1.2],
  [-4.6, 1.8],
  [-4.2, -2.2],
  [0, -0.4],
  [3.2, 4.4],
  [5.6, -2.2],
  [0.2, 0.6],
];

/** 特產店與導覽巫女的站位（皆在步道旁的空地）。 */
export const KANA_SHOP = { x: 7.6, z: 3 } as const;
export const KANA_GUIDE = { x: -1.2, z: 5.2 } as const;

/** 三大打卡點座標：鳥居隧道終點、町家老街入口、八坂塔前。 */
export const KANA_SPOT_OFFSETS: Record<string, [number, number]> = {
  'kana-spot-1': [6.2, -4.1],
  'kana-spot-2': [-5.4, 1.6],
  'kana-spot-3': [-4.4, -2.6],
};

/** 福井／大分兩島的打卡點改用島上唯一實體景點的座標，與碰撞箱、地形高度共用同一份資料。 */
const THEMED_SPOT_OFFSETS: Record<string, Record<string, [number, number]>> = {
  'reason-island': {
    'reason-spot-1': FUKUI_MUSEUM_SPOT,
    'reason-spot-2': FUKUI_TOJINBO_POSITION,
    'reason-spot-3': FUKUI_EIHEIJI_POSITION,
  },
  'voice-island': {
    'voice-spot-1': BEPPU_POOL_SPOT,
    'voice-spot-2': BEPPU_KINRIN_SPOT,
    'voice-spot-3': BEPPU_BRIDGE_SPOT,
  },
  // 金澤：三大打卡點分據左前方兼六園、右後方東茶屋街與左後方 21 世紀美術館。
  'keigo-island': {
    'keigo-spot-1': [-2.95, 2.35],
    'keigo-spot-2': [4.9, 2.5],
    'keigo-spot-3': [KANAZAWA_21C.colourHouse.x, KANAZAWA_21C.colourHouse.z],
  },
  // 台場：富士電視台、海濱公園自由女神與彩虹大橋展望台。
  'conjecture-island': {
    'conjecture-spot-1': [0, -1.9],
    'conjecture-spot-2': [-6.1, 2.1],
    'conjecture-spot-3': [ODAIBA_BRIDGE.towers[1] - 0.35, ODAIBA_BRIDGE.z],
  },
  // 職人島：三座打卡點各自站在所屬工坊門前石階外的草地，與石基壇位置一致。
  'traditional-crafts': {
    'craft-spot-1': [-6.1, 6.5],
    'craft-spot-2': [0, 0.4],
    'craft-spot-3': [6.1, 6.5],
  },
  // 知識之島：樓門前、主殿前與太鼓橋橋面，與 3D 實景和碰撞箱共用座標。
  'knowledge-island': KNOWLEDGE_SPOT_OFFSETS,
  // 富良野島：花丘山頂展望台、森林精靈露台與風景牧場，與花海／青池／山稜共用座標。
  'adjective-island': FURANO_SPOT_OFFSETS,
};

/** 京都島與福井／大分兩島的打卡點改用島上實際景點座標；其餘島嶼直接回傳原始資料。 */
export function resolveIslandSpots(island: Island): IslandSpot[] {
  if (island.id !== 'kana-island') {
    const offsets = THEMED_SPOT_OFFSETS[island.id];
    if (!offsets) return island.spots;
    return island.spots.map((spot) => {
      const offset = offsets[spot.id];
      return offset ? { ...spot, offset: [offset[0], offset[1]] as [number, number] } : spot;
    });
  }
  return island.spots.map((spot) => {
    const offset = KANA_SPOT_OFFSETS[spot.id];
    return offset ? { ...spot, offset: [offset[0], offset[1]] as [number, number] } : spot;
  });
}

/** 川越島冰川神社前的江戶風鈴迴廊與鯛魚籤箱（島嶼本地座標）。 */
export const KAWAGOE_CORRIDOR = {
  x: 5.9,
  z: 1.45,
  length: 7.2,
  halfWidth: 1.05,
  bays: 6,
} as const;
export const KAWAGOE_TAI_BOXES = [
  { x: 4.35, z: 2.95, rotation: -0.22 },
  { x: 7.25, z: 2.95, rotation: 0.22 },
] as const;

/** 風鈴迴廊柱位（場景與碰撞共用）。 */
export function kawagoeCorridorPosts(): { x: number; z: number }[] {
  const { x, z, length, halfWidth, bays } = KAWAGOE_CORRIDOR;
  return Array.from({ length: bays + 1 }, (_, index) => {
    const postX = x - length / 2 + (length / bays) * index;
    return [{ x: postX, z: z - halfWidth }, { x: postX, z: z + halfWidth }];
  }).flat();
}

/* ------------------------------------------------------------------ *
 * 四季彩・網美運河長島：加寬河道、雙層河堤與親水石階梯
 * 場景網格、地形高度與碰撞共用同一份常數，確保上層四季樹林大道、
 * 草坡堤防、下層親水步道、石階梯與跨河木橋永遠對齊。
 * ------------------------------------------------------------------ */

/** 運河島尺寸（寬 36、長 120）與四角圓弧半徑。 */
export const CANAL_HALF_WIDTH = 18;
export const CANAL_HALF_LENGTH = 52;
export const CANAL_CORNER_RADIUS = 9;

/** 水面、下層親水步道與上層大道的共用高度。 */
export const CANAL_WATER_Y = 1.56;
export const CANAL_LOWER_Y = 1.86;
export const CANAL_UPPER_Y = 2.3;

/** 河面半寬（12.8 公尺寬河道）、下層步道、草坡堤防與上層大道的外緣。 */
export const CANAL_WATER_HALF = 6.4;
export const CANAL_LOWER_OUTER = 9.8;
export const CANAL_SLOPE_OUTER = 12.6;
export const CANAL_UPPER_OUTER = 16.8;

/** 角色與水岸保持的安全距離。 */
export const CANAL_WATER_EDGE = CANAL_WATER_HALF + 0.45;

export type CanalStair = { side: 1 | -1; z: number; halfWidth: number };

/** 兩岸六處石階梯：由上層大道沿草坡下降到下層親水步道。 */
export const CANAL_STAIRS: readonly CanalStair[] = [
  { side: 1, z: 24, halfWidth: 1.5 },
  { side: -1, z: 18, halfWidth: 1.5 },
  { side: 1, z: -12, halfWidth: 1.5 },
  { side: -1, z: -26, halfWidth: 1.5 },
  { side: 1, z: -44, halfWidth: 1.4 },
  { side: -1, z: 41.5, halfWidth: 1.4 },
] as const;

/** 石階梯級數（地形高度與實際石階共用）。 */
export const CANAL_STAIR_STEPS = 8;

export type CanalBridge = { z: number; halfWidth: number; span: number };

/** 全河道僅保留三座跨河木橋。 */
export const CANAL_BRIDGES: readonly CanalBridge[] = [
  { z: -34, halfWidth: 1.35, span: CANAL_LOWER_OUTER },
  { z: 0, halfWidth: 1.35, span: CANAL_LOWER_OUTER },
  { z: 34, halfWidth: 1.35, span: CANAL_LOWER_OUTER },
] as const;

/** 木橋中央微拱高度與橋面抬升量。 */
export const CANAL_BRIDGE_RISE = 0.46;
export const CANAL_BRIDGE_LIFT = 0.14;

/** 夏・水燈川床的親水木平台（跨在下層步道與水面上）。 */
export const CANAL_KAWADOKO = {
  x: -7.9,
  z: 12,
  halfWidth: 1.6,
  halfDepth: 2.1,
  deckY: CANAL_LOWER_Y + 0.12,
} as const;

/** 回傳座標所在的木橋（含橋面寬度）。 */
export function canalNearBridge(z: number): CanalBridge | null {
  for (const bridge of CANAL_BRIDGES) {
    if (Math.abs(z - bridge.z) <= bridge.halfWidth) return bridge;
  }
  return null;
}

/** 木橋橋面高度：中央微拱，兩端貼齊下層親水步道。 */
export function canalBridgeDeckY(x: number, bridge: CanalBridge = CANAL_BRIDGES[1]): number {
  const t = Math.min(1, Math.abs(x) / bridge.span);
  return CANAL_LOWER_Y + CANAL_BRIDGE_LIFT + CANAL_BRIDGE_RISE * (1 - t * t);
}

export function canalOnKawadoko(x: number, z: number): boolean {
  return Math.abs(x - CANAL_KAWADOKO.x) <= CANAL_KAWADOKO.halfWidth
    && Math.abs(z - CANAL_KAWADOKO.z) <= CANAL_KAWADOKO.halfDepth;
}

export function canalStairAt(x: number, z: number): CanalStair | null {
  const side = Math.sign(x);
  for (const stair of CANAL_STAIRS) {
    if (stair.side === side && Math.abs(z - stair.z) <= stair.halfWidth) return stair;
  }
  return null;
}

/**
 * 運河兩岸地形高度：水面 → 下層親水步道 → 草坡堤防 → 上層大道。
 * 石階梯所在區段改為階梯式高度，讓角色的腳步正好踩在石階踏面上。
 */
export function getCanalTerrainHeight(x: number, z: number): number {
  if (canalOnKawadoko(x, z)) return CANAL_KAWADOKO.deckY;
  const ax = Math.abs(x);
  if (ax <= CANAL_WATER_HALF) return CANAL_WATER_Y;
  if (ax <= CANAL_LOWER_OUTER) return CANAL_LOWER_Y;
  if (ax >= CANAL_SLOPE_OUTER) return CANAL_UPPER_Y;
  const t = (ax - CANAL_LOWER_OUTER) / (CANAL_SLOPE_OUTER - CANAL_LOWER_OUTER);
  if (canalStairAt(x, z)) {
    const stepped = Math.min(1, Math.ceil(t * CANAL_STAIR_STEPS) / CANAL_STAIR_STEPS);
    return CANAL_LOWER_Y + (CANAL_UPPER_Y - CANAL_LOWER_Y) * stepped;
  }
  return CANAL_LOWER_Y + (CANAL_UPPER_Y - CANAL_LOWER_Y) * t;
}

export type CanalWalkPoint = { x: number; z: number; y: number; onBridge: boolean };

/**
 * 運河島可站立位置：上層大道、草坡堤防、石階梯、下層親水步道與木橋皆可步行，
 * 水面不可踏入；木橋與川床平台允許跨越水面。
 * 傳入 previous 時，站在橋面中央的移動會被限制在橋寬內，不會從橋側掉進水裡。
 */
export function resolveCanalWalkPosition(
  x: number,
  z: number,
  previous?: { x: number; z: number },
): CanalWalkPoint {
  const clampedZ = Math.min(CANAL_HALF_LENGTH - 1.6, Math.max(-CANAL_HALF_LENGTH + 1.6, z));
  let nextX = Math.min(CANAL_HALF_WIDTH - 1.2, Math.max(-CANAL_HALF_WIDTH + 1.2, x));
  const over = Math.abs(clampedZ) - (CANAL_HALF_LENGTH - CANAL_CORNER_RADIUS);
  if (over > 0) {
    const maxX = CANAL_HALF_WIDTH - CANAL_CORNER_RADIUS
      + Math.sqrt(Math.max(0, CANAL_CORNER_RADIUS * CANAL_CORNER_RADIUS - over * over));
    nextX = Math.min(maxX, Math.max(-maxX, nextX));
  }
  const bridge = canalNearBridge(clampedZ);
  if (bridge && Math.abs(nextX) <= bridge.span) {
    return { x: nextX, z: clampedZ, y: canalBridgeDeckY(nextX, bridge), onBridge: true };
  }
  if (previous) {
    const previousBridge = canalNearBridge(previous.z);
    if (previousBridge
      && Math.abs(previous.x) < CANAL_WATER_EDGE
      && Math.abs(nextX) < CANAL_WATER_EDGE) {
      const railZ = Math.min(previousBridge.z + previousBridge.halfWidth, Math.max(previousBridge.z - previousBridge.halfWidth, clampedZ));
      return { x: nextX, z: railZ, y: canalBridgeDeckY(nextX, previousBridge), onBridge: true };
    }
  }
  if (!canalOnKawadoko(nextX, clampedZ) && Math.abs(nextX) < CANAL_WATER_EDGE) {
    nextX = nextX >= 0 ? CANAL_WATER_EDGE : -CANAL_WATER_EDGE;
  }
  return { x: nextX, z: clampedZ, y: getCanalTerrainHeight(nextX, clampedZ), onBridge: false };
}

/** 玩家實際站立高度（世界座標需再乘上觀光場景的 SCALE）。 */
export function islandGroundHeight(island: Island, x: number, z: number): number {
  // 京都島在大世界與登島漫遊維持平整的圓形造景；二年坂・三年坂的階梯地形只存在於獨立沙盒。
  // 沖繩旅行島在觀光漫遊時會踩上瀨長島白色階梯；高度與沙盒共用同一組 SENAGA_TERRACE 尺寸。
  if (isOkinawaIslandId(island.id)) return ISLAND_SURFACE_Y + okinawaWalkTerraceHeightAt(x, z);
  if (island.id === 'particle-island') return getMiyajimaTerrainHeight(x, z);
  if (island.id === 'reason-island') return getFukuiTerrainHeight(x, z);
  if (island.id === 'voice-island') return getBeppuTerrainHeight(x, z);
  if (island.id === 'conjecture-island') return getOdaibaTerrainHeight(x, z);
  if (island.landmarkType === 'shrine-goshuin') return getShrineTerrainHeight(x, z);
  if (island.landmarkType === 'craft-workshops') return getCraftsTerrainHeight(x, z);
  if (island.landmarkType === 'knowledge-island') return getKnowledgeTerrainHeight(x, z, ISLAND_SURFACE_Y);
  // 古剎島縮圖的雙層高台：草地 → 下層庭院 → 上層主殿平台，兩段正面石階是斜坡。
  if (island.landmarkType === 'temple-joya') return templeJoyaWalkHeightAt(x, z);
  // 姬路島：草地 → 朱紅木橋緩坡 → 石垣基座頂（護城河水面不列入走面）。
  if (island.landmarkType === 'himeji-castle') return himejiTerrainHeightAt(x, z);
  // 富良野島：草地 → 拼布之路彩虹花丘緩坡 → 森林精靈露台的架高木棧道。
  if (island.id === 'adjective-island') return furanoTerrainHeight(x, z);
  return ISLAND_SURFACE_Y;
}

/**
 * 景點地標群組的基準高度：會自繪登頂階梯的景點（沖繩瀨長島白色露台）
 * 一律貼齊島面，角色踩上階梯後的高度改由 `islandGroundHeight` 回報。
 */
export function islandLandmarkBaseY(island: Island, spot: IslandSpot): number {
  if (isOkinawaIslandId(island.id) && spot.id === 'okinawa-spot-8') return ISLAND_SURFACE_Y;
  // 富良野島的街區自己畫架高木棧橋：群組高度只能取地表高度，
  // 否則整組木棧橋會被抬高一層（木屋浮空、玩家踩上橋反而陷進木板）。
  if (island.id === 'adjective-island') return furanoSpotGroundY(spot.id);
  return islandGroundHeight(island, spot.offset[0], spot.offset[1]);
}

/** 環島樹木配置（+Z 方向保留為入口廣場，不種樹） */
export function treeLayout(radius: number, spots: { offset: [number, number] }[] = []) {
  return Array.from({ length: 8 }, (_, index) => {
    const angle = index * Math.PI / 4 + Math.PI / 8;
    const r = radius * 0.93;
    return { index, angle, x: Math.cos(angle) * r, z: Math.sin(angle) * r };
  }).filter((tree) => {
    const offset = Math.atan2(Math.sin(tree.angle - Math.PI / 2), Math.cos(tree.angle - Math.PI / 2));
    if (Math.abs(offset) <= 0.42) return false;
    return spots.every((spot) => Math.hypot(tree.x - spot.offset[0], tree.z - spot.offset[1]) > 3.2);
  });
}

export function islandShopPosition(radius: number, island?: Island): [number, number] {
  if (island?.id === 'kana-island') return [KANA_SHOP.x, KANA_SHOP.z];
  // 福井島的博物館退到正後方後，特產店改站入口廣場右側，避免壓到暴龍與博物館平台。
  if (island?.id === 'reason-island') return [FUKUI_SHOP_POSITION[0], FUKUI_SHOP_POSITION[1]];
  // 金澤島右後方是 21 世紀美術館，特產店改站左前方的空地。
  if (island?.id === 'keigo-island') return [KANAZAWA_SHOP_POSITION[0], KANAZAWA_SHOP_POSITION[1]];
  // 別府島右後方是九重夢吊橋的溪谷，特產店改站入口廣場右側。
  if (island?.id === 'voice-island') return [BEPPU_SHOP_POSITION[0], BEPPU_SHOP_POSITION[1]];
  // 富良野島右後方是風景牧場、右前方是白金青池，特產店改站入口廣場右側的草地。
  if (island?.id === 'adjective-island') return [FURANO_SHOP_POSITION[0], FURANO_SHOP_POSITION[1]];
  return [radius * 0.52, -radius * 0.5];
}

export function islandNpcPosition(radius: number, island?: Island): [number, number] {
  if (island?.id === 'kana-island') return [KANA_GUIDE.x, KANA_GUIDE.z];
  if (island?.id === 'reason-island') return [FUKUI_GUIDE_POSITION[0], FUKUI_GUIDE_POSITION[1]];
  // 金澤島的導覽巫女站到鼓門左側，不擋住中央迎賓通道。
  if (island?.id === 'keigo-island') return [KANAZAWA_GUIDE_POSITION[0], KANAZAWA_GUIDE_POSITION[1]];
  if (island?.landmarkType === 'knowledge-island') return [KNOWLEDGE_NPC_POSITION[0], KNOWLEDGE_NPC_POSITION[1]];
  // 富良野島的導覽人偶站在入口廣場與花丘之間的碎石路上，正前方是彩虹花海。
  if (island?.id === 'adjective-island') return [FURANO_GUIDE_POSITION[0], FURANO_GUIDE_POSITION[1]];
  // 姬路島的導覽人偶站到入口廣場右側：正前方是護城河朱紅木橋的橋頭，不能站人。
  if (island?.landmarkType === 'himeji-castle') return [3.4, 5.6];
  return [0, radius * 0.5];
}

/** 入口廣場：位於 +Z 方向、遠離中央地標與環島樹木的開闊空地 */
export function islandSpawnPoint(radius: number): [number, number] {
  return [0, radius * 0.62];
}

export type IslandObstacle = { x: number; z: number; radius: number };

/**
 * 京都島三大景點分區的實體碰撞：鳥居左右柱、町家牆面、五重塔、拜殿、狐狸石像與石燈籠。
 * 鳥居隧道中央完全淨空，角色可從第一座走到最後一座。
 */
function kanaIslandObstacles(island: Island, includeSpots: boolean): IslandObstacle[] {
  const radius = island.radius ?? 3.5;
  const obstacles: IslandObstacle[] = [];
  for (const torii of kanaToriiPlacements()) {
    const offsetX = Math.cos(torii.yaw) * KANA_TORII.pillarOffset;
    const offsetZ = -Math.sin(torii.yaw) * KANA_TORII.pillarOffset;
    obstacles.push({ x: torii.x + offsetX, z: torii.z + offsetZ, radius: 0.12 });
    obstacles.push({ x: torii.x - offsetX, z: torii.z - offsetZ, radius: 0.12 });
  }
  for (const fox of KANA_FOX_STATUES) obstacles.push({ x: fox.x, z: fox.z, radius: 0.34 });
  obstacles.push({ x: KANA_SHRINE_HALL.x, z: KANA_SHRINE_HALL.z, radius: 1.15 });
  obstacles.push({ x: KANA_PAGODA.x, z: KANA_PAGODA.z, radius: 1.5 });
  for (const house of KANA_MACHIYA) {
    // 每棟町家用兩顆碰撞圓覆蓋牆體，角色可貼近店門口但不會走進屋內。
    for (const offset of [-house.halfWidth * 0.55, house.halfWidth * 0.55]) {
      obstacles.push({ x: house.x, z: house.z + offset, radius: house.halfDepth + 0.05 });
    }
  }
  for (const tree of KANA_CHERRY_TREES) obstacles.push({ x: tree.x, z: tree.z, radius: 0.3 });
  for (const lantern of KANA_STONE_LANTERNS) obstacles.push({ x: lantern.x, z: lantern.z, radius: 0.22 });
  for (const tree of treeLayout(radius, resolveIslandSpots(island))) obstacles.push({ x: tree.x, z: tree.z, radius: 0.26 });
  const [shopX, shopZ] = islandShopPosition(radius, island);
  obstacles.push({ x: shopX, z: shopZ, radius: 0.45 });
  if (includeSpots) {
    for (const spot of resolveIslandSpots(island)) obstacles.push({ x: spot.offset[0], z: spot.offset[1], radius: 0.8 });
  }
  return obstacles;
}

/**
 * 島上不可穿越的物件（中央地標、樹木、特產店，必要時含景點街區）。
 * 碰撞半徑刻意收得很小，只阻擋實體牆面，避免小人被卡在島中央。
 */
export function islandObstacles(island: Island, includeSpots = false, walkMode = false): IslandObstacle[] {
  const radius = island.radius ?? 3.5;
  const obstacles: IslandObstacle[] = [];
  if (island.id === 'kana-island') {
    // 二年坂・三年坂獨立沙盒沿用坡道町家的碰撞（沙盒幾何來自 KYOTO_MACHIYA）。
    if (walkMode) {
      for (const machiya of KYOTO_MACHIYA) {
        const x = kyotoMachiyaX(machiya);
        for (const offset of [-machiya.width * 0.28, machiya.width * 0.28]) {
          obstacles.push({ x, z: machiya.z + offset, radius: machiya.depth * 0.52 });
        }
      }
      for (const tree of KYOTO_CHERRY_TREES) obstacles.push({ x: tree.x, z: tree.z, radius: 0.3 });
      for (const lamp of KYOTO_STREET_LAMPS) obstacles.push({ x: lamp.x, z: lamp.z, radius: 0.12 });
      for (const lantern of KYOTO_STONE_LANTERNS) obstacles.push({ x: lantern.x, z: lantern.z, radius: 0.22 });
      obstacles.push({ x: KYOTO_SHRINE_POSITION.x, z: KYOTO_SHRINE_POSITION.z, radius: KYOTO_SHRINE_POSITION.radius });
      return obstacles;
    }
    // 大世界與登島漫遊：三大景點分區的實體碰撞。
    return kanaIslandObstacles(island, includeSpots);
  }
  const [shopX, shopZ] = islandShopPosition(radius, island);
  // 知識之島沒有特產店，不留下看不見的店鋪碰撞。
  if (island.landmarkType !== 'knowledge-island') obstacles.push({ x: shopX, z: shopZ, radius: 0.42 });
  for (const tree of treeLayout(radius, resolveIslandSpots(island))) obstacles.push({ x: tree.x, z: tree.z, radius: 0.26 });
  if (island.landmarkType === 'shrine-goshuin') {
    // 中央改為可步行的石階山丘；只阻擋山頂拜殿本體，讓角色能走到賽錢箱前參拜。
    obstacles.push({ x: 0, z: SHRINE_MOUND_Z, radius: 1.75 });
    // 外部 3D 島嶼的繪馬掛所與籤詩亭本體不可穿越，光圈仍留在外圍可踩。
    obstacles.push({ x: SHRINE_EMA_RACK_POSITION[0], z: SHRINE_EMA_RACK_POSITION[1], radius: 0.7 });
    obstacles.push({ x: SHRINE_OMIKUJI_POSITION[0], z: SHRINE_OMIKUJI_POSITION[1], radius: 0.8 });
    obstacles.push({ x: SHRINE_SHAMUSHO_POSITION[0], z: SHRINE_SHAMUSHO_POSITION[1], radius: 0.75 });
  } else if (island.landmarkType === 'japan-map') {
    // 大型全像投影底座：角色可沿底座外圍仰望懸浮列島。
    obstacles.push({ x: 0, z: 0, radius: 3.2 });
  } else if (island.landmarkType === 'craft-workshops') {
    // 石階與基壇保持可步行，只阻擋三棟工坊本體，讓角色能走到店門口。
    for (const workshop of CRAFTS_WORKSHOP_OBSTACLES) obstacles.push(workshop);
  } else if (island.landmarkType === 'knowledge-island') {
    // 樓門中央通道、紫藤花架與太鼓橋橋面保持可步行，只阻擋柱列、主殿與池水。
    for (const obstacle of knowledgeIslandObstacles()) obstacles.push(obstacle);
  } else if (island.id === 'reason-island') {
    // 博物館巨蛋、暴龍雕像與東尋坊岩柱各自獨立，平台與斜坡保持可步行。
    for (const obstacle of FUKUI_OBSTACLES) obstacles.push(obstacle);
  } else if (island.id === 'voice-island') {
    // 海地獄池與金鱗湖不可踏入；吊橋只阻擋兩座橋塔，池畔觀景台保持可步行。
    for (const obstacle of BEPPU_OBSTACLES) obstacles.push(obstacle);
  } else if (island.id === 'conjecture-island') {
    // 富士電視台、自由女神基座、木棧道護欄與彩虹大橋橋塔各自獨立，橋面與甲板保持可步行。
    for (const obstacle of odaibaObstacles()) obstacles.push(obstacle);
  } else if (island.id === 'keigo-island') {
    // 鼓門、兼六園、東茶屋街與 21 世紀美術館各自獨立；中央十字步道保持開闊可步行。
    for (const obstacle of kanazawaObstacles()) obstacles.push(obstacle);
  } else if (island.landmarkType === 'fuji-shrine') {
    // 富士山、淺間大社本殿與明神大鳥居、湧玉池、白絲瀑布弧形岩壁與碧潭、三保松原松樹各自獨立；
    // 石燈籠參道、砂濱與潭畔觀景處保持可步行。
    for (const obstacle of fujiIslandObstacles()) obstacles.push(obstacle);
  } else if (island.id === 'adjective-island') {
    // 十勝岳山腳、白金青池水體、針葉樹幹、四間小木屋、棧道護欄、紅頂穀倉、
    // 牛舍、牧草捲、乳牛、圍欄與山頂展望台各自獨立；花丘緩坡與石板路保持可步行。
    for (const obstacle of furanoIslandObstacles()) obstacles.push(obstacle);
  } else if (island.landmarkType === 'temple-joya') {
    // 古剎島縮圖的量體全是矩形碰撞箱（雷門、仲見世、寶藏門、常香爐、大本堂、鐘樓、五重塔）
    // 與高台邊緣，圓形障礙表達不了；`resolveIslandPosition` 會直接轉呼叫
    // `features/world/engine/templeJoyaWalk` 的矩形碰撞，這裡不再留中央圓形障礙。
  } else if (island.landmarkType === 'himeji-castle') {
    // 姬路城：天守本體與木橋扶手是圓形量體；護城河的水帶是環形判定，
    // 由 `resolveIslandPosition` 另外推開。好古園的池水、茶室與圍牆、
    // 書寫山圓教寺的山門／懸空舞台／杉木也一併掛上。
    for (const obstacle of himejiCastleObstacles()) obstacles.push(obstacle);
    for (const obstacle of kokoGardenObstacles()) obstacles.push(obstacle);
    for (const obstacle of engyojiObstacles()) obstacles.push(obstacle);
  } else {
    obstacles.push({ x: 0, z: 0, radius: Math.max(1.05, radius * 0.15) });
  }
  if (isOkinawaIslandId(island.id)) {
    // 白色露台的石階兩側與平台女兒牆：單島箱庭只能從正面石階登頂。
    obstacles.push(...OKINAWA_WALK_TERRACE_RAIL_OBSTACLES);
  }
  if (island.landmarkType === 'kawagoe-clock') {
    // 風鈴迴廊立柱與鯛魚籤箱不可穿越；廊下通道保持暢通。
    for (const post of kawagoeCorridorPosts()) obstacles.push({ x: post.x, z: post.z, radius: 0.14 });
    for (const box of KAWAGOE_TAI_BOXES) obstacles.push({ x: box.x, z: box.z, radius: 0.5 });
  }
  if (island.id === 'particle-island') {
    // 彌山山腰斜坡與正面石階全程可步行，只阻擋山頂瞭望台的小屋本體。
    obstacles.push({ x: MIYAJIMA_OFFSET[0], z: MIYAJIMA_OFFSET[1] - 0.55, radius: 0.5 });
  }
  if (includeSpots) {
    for (const spot of resolveIslandSpots(island)) {
      // 別府島的打卡點都在湖畔／泉池畔的觀景處與吊橋橋面，實體地標已有碰撞，
      // 不再額外阻擋，讓角色能走到岸邊完成打卡。
      if (island.id === 'voice-island') continue;
      // 台場與金澤的打卡點位於木棧道、橋面與池畔，實體地標已有碰撞，不再額外阻擋通行動線。
      if (island.id === 'conjecture-island' || island.id === 'keigo-island') continue;
      // 沖繩瀨長島白色露台是可登頂的階梯，阻擋圓圈會正好卡在階梯入口，改由地形高度帶角色登頂。
      if (isOkinawaIslandId(island.id) && spot.id === 'okinawa-spot-8') continue;
      // 好古園：池水、茶室與圍牆已由 `kokoGardenObstacles` 逐項掛上，
      // 不再用一顆 1.05m 的大圓把整座庭園封死。
      if (island.landmarkType === 'himeji-castle' && spot.id === 'verb-spot-2') continue;
      // 書寫山圓教寺：山門、懸空舞台與杉木已由 `engyojiObstacles` 逐項掛上，
      // 中央若再留一顆 1.05m 大圓，玩家就走不進山門門洞。
      if (island.landmarkType === 'himeji-castle' && spot.id === 'verb-spot-3') continue;
      obstacles.push({ x: spot.offset[0], z: spot.offset[1], radius: 1.05 });
    }
  }
  return obstacles;
}

/**
 * 防卡死滑動推開：若目標點落在障礙物內，沿徑向推到表面（可自然沿牆滑行），
 * 並將座標夾在島緣之內。永遠回傳一個合法可站立的位置。
 * 傳入 move（本幀移動方向）時，正面撞牆會改為沿障礙物切線滑動，避免頂死在建築正前方。
 */
export function resolveIslandPosition(
  island: Island,
  x: number,
  z: number,
  { includeSpots = false, clampToShore = true, move, walkMode = false }: { includeSpots?: boolean; clampToShore?: boolean; move?: { x: number; z: number }; walkMode?: boolean } = {},
) {
  const radius = island.radius ?? 3.5;
  // 古剎島縮圖：建築量體與高台邊緣是矩形碰撞箱，直接走專用走面與推開規則。
  if (island.landmarkType === 'temple-joya') {
    return resolveTempleJoyaWalk(x, z, { clampToShore });
  }
  const step = move ? Math.hypot(move.x, move.z) : 0;
  let px = x;
  let pz = z;
  for (const obstacle of islandObstacles(island, includeSpots, walkMode)) {
    const dx = px - obstacle.x;
    const dz = pz - obstacle.z;
    const min = obstacle.radius + ACTOR_RADIUS;
    const distance = Math.hypot(dx, dz);
    if (distance >= min) continue;
    const nx = distance > 1e-4 ? dx / distance : 0;
    const nz = distance > 1e-4 ? dz / distance : 1;
    let tx = -nz;
    let tz = nx;
    if (move) {
      const along = move.x * tx + move.z * tz;
      if (Math.abs(along) > 1e-3) {
        if (along < 0) { tx = -tx; tz = -tz; }
      } else if (tx < 0 || (Math.abs(tx) < 1e-6 && tz < 0)) {
        // 正面頂住：固定往同一側繞行，下一幀就會自然沿著弧線滑開
        tx = -tx;
        tz = -tz;
      }
      px = obstacle.x + nx * min + tx * step;
      pz = obstacle.z + nz * min + tz * step;
    } else {
      px = obstacle.x + nx * min;
      pz = obstacle.z + nz * min;
    }
  }
  if (clampToShore) {
    const distance = Math.hypot(px, pz);
    const limit = radius * 0.92;
    if (distance > limit) {
      px = (px / distance) * limit;
      pz = (pz / distance) * limit;
    }
  }
  // 姬路島的護城河不是圓形障礙：水帶整圈封閉，只有正面朱紅木橋能跨過去，
  // 落水一律推回最近的岸（石垣基座頂或外圍石堤外皮）。
  if (island.landmarkType === 'himeji-castle') {
    const moat = resolveHimejiMoat(px, pz);
    px = moat.x;
    pz = moat.z;
  }
  if (island.id === 'kana-island' && walkMode) {
    pz = Math.max(KYOTO_WALK_MIN_Z, Math.min(KYOTO_WALK_MAX_Z, pz));
  }
  return { x: px, z: pz };
}
