/**
 * 戀愛心動島（ときめき恋の島）的純資料定義。
 *
 * 島嶼本體 140m × 110m，五個區塊的座標皆以沙盒原點 (0, 0) 為中心；
 * 場景幾何、高度與碰撞計算放在 components/world/love/loveLayout.ts。
 */
import type { Island } from '../../types';
import { WORLD_ISLAND_POSITIONS } from '../worldArchipelagoLayout';

export const LOVE_ISLAND_ID = 'love-island';

export type LoveZoneId = 'dock' | 'coast' | 'shrine' | 'market' | 'stage';

/**
 * 觀光手冊打卡點與五大區塊一對一：玩家走進區塊（`loveZoneAt`）即完成該景點打卡。
 * 兩邊 id 必須成對維護，手冊格子才會跟著亮起。
 */
export const LOVE_SPOT_ID_BY_ZONE: Record<LoveZoneId, string> = {
  dock: 'love-spot-dock',
  coast: 'love-spot-coast',
  shrine: 'love-spot-shrine',
  market: 'love-spot-market',
  stage: 'love-spot-stage',
};

export type LoveZone = {
  id: LoveZoneId;
  name: string;
  eyebrow: string;
  center: [number, number];
  size: [number, number];
  baseY: number;
  tint: string;
};

export const LOVE_ZONES: LoveZone[] = [
  { id: 'dock', name: '登島碼頭＆心動廣場', eyebrow: '中央起點', center: [0, 35], size: [44, 44], baseY: 0, tint: '#f3d9c3' },
  { id: 'coast', name: '海風木棧道＆露天咖啡廳', eyebrow: '左翼海岸', center: [-42, 15], size: [40, 45], baseY: 0, tint: '#e8d3b6' },
  { id: 'shrine', name: '櫻花階梯＆結緣神社', eyebrow: '中央北側高地', center: [0, -32], size: [48, 38], baseY: 6, tint: '#f3c6d2' },
  { id: 'market', name: '運河商店街＆祭典燈籠廣場', eyebrow: '右翼市集', center: [42, 12], size: [42, 48], baseY: 0, tint: '#e7b7a0' },
  { id: 'stage', name: '夜海星光舞台', eyebrow: '東南角海灣', center: [38, -28], size: [30, 28], baseY: 0.5, tint: '#b9c6e6' },
];

export const LOVE_ZONE_BY_ID = new Map(LOVE_ZONES.map((zone) => [zone.id, zone]));

/** 主要走道至少 5m：中央十字大道與環狀外環的參考寬度。 */
export const LOVE_WALKWAY_WIDTH = 5;
/** 中央廣場半徑（登島碼頭＆心動廣場）。 */
export const LOVE_PLAZA_RADIUS = 22;
/** 木棧道碼頭由廣場北端延伸到 Z:52。 */
export const LOVE_DOCK_END_Z = 52;
/** 連結廣場與神社高地的石階：18 階、寬 6m、總升高 6m。 */
export const LOVE_STAIR = { halfWidth: 3, startZ: -13, endZ: -23, steps: 18, height: 6 } as const;

/** 神社高地的可站立範圍；外圈由山壁碰撞阻擋，只能從中央石階或東南側木階梯上下。 */
export const LOVE_HIGHLAND = { minX: -24, maxX: 24, minZ: -51, maxZ: -13 } as const;
/** 高地外圈山壁碰撞帶寬（公尺）：足以擋住一幀位移，避免玩家直接彈上高台。 */
export const LOVE_HIGHLAND_WALL_THICKNESS = 1.2;
/** 東南角海灣鋪面（夜海星光舞台所在），頂面高度 0.5m。 */
export const LOVE_STAGE = { minX: 23, maxX: 53, minZ: -42, maxZ: -14, y: 0.5 } as const;

/**
 * 星光舞台旁通往神社高地的木質登山小階梯。
 *
 * 走道沿 -Z 方向爬升：舞台鋪面 0.5m → 高地 6.0m，頂端接一小段平台，
 * 讓玩家能從舞台側順暢走上神社，不必繞回中央石階。
 * 高度與碰撞分別由 loveTerrainRules 的 `loveStageStairHeight` 與 loveLayout 的扶手碰撞體負責。
 */
export const LOVE_STAGE_STAIR = {
  minX: 24.2,
  maxX: 27.4,
  bottomZ: -14.6,
  topZ: -26.8,
  bottomY: LOVE_STAGE.y,
  topY: 6,
  steps: 16,
  landingMinZ: -29.2,
  landingMaxZ: -26.8,
} as const;

/** 紅結神社拜殿後方草坪：頂面與高地草皮同高（6.02m），外圍以木柵欄擋住斷崖。 */
export const LOVE_SHRINE_LAWN = { minX: -19, maxX: 19, minZ: -50.4, maxZ: -43.9, y: 6.02 } as const;

/**
 * 全島地形基準平面的頂面高度（LoveTerrain 最底層的地面 mesh）。
 * 任何加蓋在基準平面上的地表（沙灘、木棧道、舞台鋪面）都必須高於這個值，
 * 否則會被基準平面蓋住，出現「看得到的地表比碰撞高度還高」的陷腳穿模。
 */
export const LOVE_TERRAIN_PLANE_Y = -0.04;
/**
 * 左翼海岸沙灘平面頂面高度（LoveTerrain 的沙灘 mesh y）。
 * 與 `getLoveGroundHeight` 回傳的沙灘高度是同一個常數，且高於基準平面，
 * 玩家、跟隨寵物與 NPC 的鞋底才會完整踩在沙面上，不會陷進沙裡。
 */
export const LOVE_SAND_SURFACE_Y = 0;
/** 海岸木棧道木板的頂面高度（box 中心 0.24、厚 0.12）。 */
export const LOVE_BOARDWALK_SURFACE_Y = 0.3;
/** 海岸木棧道與沙灘的分界：甲板內外緣座標（與 LoveTerrain 的甲板幾何一致）。 */
export const LOVE_COAST = {
  boardwalkInnerX: -33.9,
  boardwalkOuterX: -40.1,
  beachOuterX: -58,
  minZ: -8,
  maxZ: 38,
} as const;
/** 左翼沙灘海岸線：再往西就是海域，禁止角色走出沙灘穿模入海。 */
export const LOVE_BEACH_SHORELINE_X = -54.6;
/** 右翼運河：寬 6m，彎曲穿過商店街。 */
export const LOVE_CANAL = { width: 6, halfWidth: 3 } as const;

/**
 * 運河各層的高度與縱向壓扁係數。
 *
 * 河床中心線、木岸、內緣、水體、水光與波紋以往靠彼此相差 0.002～0.03 的
 * 平面堆疊，水面與木岸頂端幾乎同高而閃爍。這裡把每一層拉開：
 * 水體明顯低於木岸，水光只浮在水面之上，波紋再高 9mm，任何兩層都不共面。
 */
export const LOVE_CANAL_LAYERS = {
  bedCenterY: -0.36,
  bankCenterY: 0.02,
  bankFlatten: 0.014,
  trimCenterY: 0.055,
  trimFlatten: 0.012,
  waterCenterY: 0.012,
  waterFlatten: 0.01,
  sheenCenterY: 0.046,
  sheenFlatten: 0.003,
  rippleY: 0.064,
} as const;
/**
 * 東南角「夜海星光舞台」的圓弧木質台面與外圈階梯。
 * `y` 是可直接站立的木地板表面高度，供 loveLayout 的 getLoveGroundHeight 回傳。
 * 舞台只鋪在觀眾側的 +Z 半圓（見 lovePropsStage.tsx 的 StarStage），
 * 半徑與高度必須與該元件的幾何一致。
 */
export const LOVE_STAGE_PLATFORM = { x: 38, z: -28, radius: 6.4, y: 0.87 } as const;
export const LOVE_STAGE_STEP = { x: 38, z: -28, radius: 7.2, y: 0.74 } as const;
/**
 * 立式搖滾麥克風架與歌姬站位（世界座標）。
 * 麥克風是 lovePropsStage.tsx `RockMicStand` 相對舞台中心的偏移 [-0.85, 2.0]；
 * 歌姬站在麥克風後半步、面向 +Z 觀眾側演唱。
 */
export const LOVE_STAGE_MIC = { x: LOVE_STAGE_PLATFORM.x - 0.85, z: LOVE_STAGE_PLATFORM.z + 2.0 } as const;
export const LOVE_STAGE_SINGER = { x: LOVE_STAGE_MIC.x, z: LOVE_STAGE_MIC.z - 0.35 } as const;
export const LOVE_CANAL_PATH: [number, number][] = [
  [30, 34], [35, 26], [33, 18], [37, 10], [34, 2], [39, -6], [37, -14],
];
/** 兩座紅色太鼓小拱橋的運河參數位置（0～1）。 */
export const LOVE_BRIDGES = [0.3, 0.72] as const;

/**
 * 左翼海岸五個發光「語錄漂流瓶」互動錨點。
 * 每瓶一首浪漫日文短句，附中英對照與文化防翻車吐槽（避免直譯鬧笑話）。
 */
export type LoveBottleQuote = {
  id: string;
  x: number;
  z: number;
  ja: string;
  kana: string;
  zh: string;
  en: string;
  cultureNoteZh: string;
  cultureNoteEn: string;
};

export const LOVE_BOTTLE_QUOTES: LoveBottleQuote[] = [
  {
    id: 'bottle-1',
    x: -48,
    z: 6,
    ja: '月が綺麗ですね。',
    kana: 'つきが きれいですね。',
    zh: '今晚的月色真美。',
    en: 'The moon is beautiful tonight.',
    cultureNoteZh: '夏目漱石著名的「含蓄告白」傳說。但現代日本人聽到這句，很可能真的回你「明天會下雨吧」——把它當成氣象播報。想告白還是要補一句「あなたと見たい」才不會翻車。',
    cultureNoteEn: 'A famous “subtle confession” attributed to Natsume Soseki. In modern Japan, though, the listener may genuinely answer “It might rain tomorrow” — hearing it as weather talk. Add “I want to see it with you” if you mean it.',
  },
  {
    id: 'bottle-2',
    x: -52,
    z: 16,
    ja: 'あなたと一緒なら、どんな景色も特別です。',
    kana: 'あなたと いっしょなら、どんな けしきも とくべつです。',
    zh: '只要和你一起，任何景色都變得特別。',
    en: 'With you, any scenery becomes special.',
    cultureNoteZh: '「一緒に」偏向「一起行動」，「一緒だね」才比較有「我們是同伴」的親密感。想表達關係更近，用「あなたとなら」會比直譯自然。',
    cultureNoteEn: '「一緒に」 leans toward “doing something together”; 「一緒だね」 sounds more like “we are a pair”. 「あなたとなら」 sounds more natural when you mean “if it is with you”.',
  },
  {
    id: 'bottle-3',
    x: -45,
    z: 27,
    ja: '会いたいな、なんて言ったら重いかな。',
    kana: 'あいたいな、なんて いったら おもいかな。',
    zh: '如果說「想見你」，會不會太沉重？',
    en: 'If I said “I miss you”, would that be too much?',
    cultureNoteZh: '「会いたい」在日文是很直接的想念，對不熟的人說容易讓人嚇到；加一句「ひまなときでいいから」能把壓力降下來。',
    cultureNoteEn: '「会いたい」 is a direct expression of missing someone and can startle a new acquaintance. Adding 「ひまなときでいいから」 (“whenever you are free”) lowers the pressure.',
  },
  {
    id: 'bottle-4',
    x: -55,
    z: 31,
    ja: '好きって言ってもいいですか。',
    kana: 'すきって いっても いいですか。',
    zh: '我可以說「我喜歡你」嗎？',
    en: 'May I say that I like you?',
    cultureNoteZh: '「好きです」是告白、不是「喜歡這家店」。把告白說成「好きです、この店のラテが」會變成搞笑句；記得停頓的位置要對。',
    cultureNoteEn: '「好きです」 is a confession, not “I like this shop”. Say 「好きです、この店のラテが」 and you have made a comedy line — mind where you pause.',
  },
  {
    id: 'bottle-5',
    x: -38,
    z: 34,
    ja: 'また明日、ここで会える？',
    kana: 'また あした、ここで あえる？',
    zh: '明天，還能在這裡見到你嗎？',
    en: 'Can we meet here again tomorrow?',
    cultureNoteZh: '「さようなら」帶有「可能不再見」的沉重感；日常道別用「また明日」「じゃあね」才自然，這句還順便留下了明天的約定。',
    cultureNoteEn: '「さようなら」 carries a heavy “maybe never again” nuance. For everyday partings, 「また明日」 or 「じゃあね」 is natural — and this line leaves tomorrow’s promise open.',
  },
];

export const LOVE_ISLAND: Island = {
  id: LOVE_ISLAND_ID,
  name: '戀愛心動島',
  region: 'culture',
  subtitle: 'ときめき恋の島・大型環狀箱庭',
  description:
    '奶茶米晴日與夜海燈籠交錯的心動環狀沙盒：登島碼頭、海風咖啡廳、結緣神社、運河祭典街與星光舞台，沿著 5m 主走道一路心動到底。',
  themeColor: '#f2a9bd',
  radius: 12,
  position: WORLD_ISLAND_POSITIONS['love-island'],
  landmarkType: 'love-island',
  landmarkName: 'ときめき恋の島・心動灣',
  season: 'spring',
  prefecture: '戀之島・心動灣',
  spots: [
    { id: 'love-spot-dock', name: '登島碼頭＆心動廣場', description: '木棧道碼頭、雙層噴水池與戀愛公告欄，是整座島的起點。', offset: [0, 35], kind: 'market' },
    { id: 'love-spot-coast', name: '海風木棧道＆露天咖啡廳', description: '奶茶色復古咖啡餐車、條紋陽傘與心型貝殼拱門的拍照海岸。', offset: [-42, 15], kind: 'lake' },
    { id: 'love-spot-shrine', name: '櫻花階梯＆結緣神社', description: '18 階紅欄杆石階通往三連鳥居、繪馬牆與櫻花神木茶席。', offset: [0, -32], kind: 'shrine' },
    { id: 'love-spot-market', name: '運河商店街＆祭典燈籠廣場', description: '彎曲小運河、紅色太鼓橋、四座屋台與紅白燈籠天幕。', offset: [42, 12], kind: 'market' },
    { id: 'love-spot-stage', name: '夜海星光舞台', description: '面向海灣的半圓木舞台、串燈背景牆與三層觀眾長椅。', offset: [38, -28], kind: 'tower' },
  ],
};
