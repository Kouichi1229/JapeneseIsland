/**
 * 白川鄉冬夜四大分區的 7 位 NPC（純資料）。
 *
 * 身高、站位、面向、造型配色與寒暄文案集中在這裡；3D 元件只讀資料，
 * 碰撞排除區、接觸陰影與懸浮箭頭的高度也由同一份座標換算。
 * 本檔不得引入 React、瀏覽器 API 或 Three.js。
 */
import type { ShirakawaZoneId } from './zones';

/** 身體微動作：待機呼吸、鞠躬、點頭、驚訝後退、歪頭困惑。 */
export type ShirakawaNpcAction = 'idle' | 'bow' | 'nod' | 'stepBack' | 'tiltHead';

export type ShirakawaNpcSilhouette = 'adult' | 'elder' | 'chibi';
export type ShirakawaNpcHat = 'cap' | 'knit' | 'beanie' | 'none';
export type ShirakawaNpcSpace = 'zone' | 'interior';
export type ShirakawaNpcProp = 'baton' | 'cane' | 'tray' | 'folded' | 'camera' | 'ema' | 'cups';

export interface ShirakawaNpcLook {
  /** 大衣／和服主色。 */
  coat: string;
  /** 領口、鈕扣與鑲邊。 */
  trim: string;
  trousers: string;
  boots: string;
  skin: string;
  hair: string;
  hat: ShirakawaNpcHat;
  hatColor: string;
  /** 圍巾顏色；沒有圍巾就不填。 */
  scarf?: string;
  /** 白色割烹著（日式包袖圍裙）。 */
  apron?: string;
  /** 緋紅色行燈袴。 */
  hakama?: string;
  /** 祭典法被上的白色花紋。 */
  happiPattern?: string;
  /** 及腰長髮與低馬尾。 */
  longHair?: boolean;
}

export interface ShirakawaNpc {
  id: string;
  zoneId: ShirakawaZoneId;
  space: ShirakawaNpcSpace;
  /** 主線站點順序（1～6）；null 代表自由互動的 NPC。 */
  station: number | null;
  /** 分區 B 村長進階挑戰的攤主。 */
  challenge?: boolean;
  silhouette: ShirakawaNpcSilhouette;
  /** 身高（公尺）：成人 1.65、老爺爺與村長微駝背 1.58。 */
  height: number;
  x: number;
  z: number;
  /** 面向（弧度，0 面向 +z）。 */
  facing: number;
  /** 腳底接觸陰影半徑（公尺）。 */
  shadowRadius: number;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  roleZh: string;
  roleEn: string;
  /** 頭頂懸浮的日文提示氣泡。 */
  hintJa: string;
  greetingJa: string;
  greetingZh: string;
  greetingEn: string;
  /** 被搭話時播放的微動作。 */
  motion: ShirakawaNpcAction;
  prop: ShirakawaNpcProp;
  look: ShirakawaNpcLook;
  /** 刻意站在量體內部（村長攤位、橋面）時排除該道具的穿模判定。 */
  hostPropId?: string;
}

export const SHIRAKAWA_NPCS: readonly ShirakawaNpc[] = [
  {
    id: 'a-bus-attendant',
    zoneId: 'bus_observatory',
    space: 'zone',
    station: 1,
    silhouette: 'adult',
    height: 1.65,
    x: -2.35,
    z: 4.2,
    facing: Math.PI / 2,
    shadowRadius: 0.34,
    nameJa: 'バス案内係',
    nameZh: '巴士站站員',
    nameEn: 'Bus Station Attendant',
    roleZh: '山腳雪夜巴士站・候車亭旁',
    roleEn: 'Snowy bus terminal · beside the waiting shelter',
    hintJa: 'きっぷはこちら',
    greetingJa: 'バスターミナルへようこそ。切符はこちらでどうぞ。',
    greetingZh: '歡迎來到巴士總站，車票請在這裡購買。',
    greetingEn: 'Welcome to the bus terminal. Tickets are right here.',
    motion: 'bow',
    prop: 'baton',
    look: {
      coat: '#1B2B44',
      trim: '#D9B45A',
      trousers: '#16233A',
      boots: '#191A1F',
      skin: '#F6D9C0',
      hair: '#2C2A28',
      hat: 'cap',
      hatColor: '#16233A',
    },
  },
  {
    id: 'a-observatory-elder',
    zoneId: 'bus_observatory',
    space: 'zone',
    station: 2,
    silhouette: 'elder',
    height: 1.58,
    x: 1.5,
    z: -17,
    facing: Math.PI,
    shadowRadius: 0.34,
    nameJa: '展望台のおじいさん',
    nameZh: '展望台老爺爺',
    nameEn: 'Observatory Grandfather',
    roleZh: '荻町城跡展望台・木柵欄望遠鏡旁',
    roleEn: 'Castle ruins observatory · by the timber fence and binoculars',
    hintJa: 'いい景色じゃろう',
    greetingJa: 'この景色は、雪の日がいちばんきれいじゃ。',
    greetingZh: '這片景色，下雪的日子最美了。',
    greetingEn: 'This view is at its best on a snowy day.',
    motion: 'nod',
    prop: 'cane',
    look: {
      coat: '#594232',
      trim: '#7A5A40',
      trousers: '#3E3229',
      boots: '#2B2118',
      skin: '#EFD3B8',
      hair: '#DCD8D0',
      hat: 'knit',
      hatColor: '#8E4A3E',
      scarf: '#7B2A2E',
    },
  },
  {
    id: 'b-wada-hostess',
    zoneId: 'wada_village',
    space: 'interior',
    station: 3,
    silhouette: 'adult',
    height: 1.65,
    x: 1.75,
    z: -0.2,
    // 站在圍爐裏另一側（與土間門口相對），正面迎接從門口走進來的玩家。
    facing: -2.4584,
    shadowRadius: 0.34,
    nameJa: '和田家のおかみさん',
    nameZh: '和田家女將',
    nameEn: 'Wada House Hostess',
    roleZh: '和田家室內・圍爐裏對側榻榻米，正面迎接進門的玩家',
    roleEn: 'Wada House irori room · tatami across the hearth, greeting you at the door',
    hintJa: 'いろりであったまって',
    greetingJa: 'いろりの火で、どうぞ温まっていってください。',
    greetingZh: '請在圍爐裏的火邊暖暖身子。',
    greetingEn: 'Please warm yourself by the irori fire.',
    motion: 'bow',
    prop: 'tray',
    look: {
      coat: '#28384D',
      trim: '#8C2F2F',
      trousers: '#28384D',
      boots: '#2A2422',
      skin: '#F8DFC8',
      hair: '#241F1D',
      hat: 'none',
      hatColor: '#241F1D',
      apron: '#F4F1E8',
    },
  },
  {
    id: 'b-village-chief',
    zoneId: 'wada_village',
    space: 'zone',
    station: null,
    challenge: true,
    silhouette: 'elder',
    height: 1.58,
    x: -6.5,
    z: -11.9,
    facing: 0,
    shadowRadius: 0.36,
    nameJa: '白川郷の村長',
    nameZh: '白川鄉村長',
    nameEn: 'Shirakawa-go Village Chief',
    roleZh: '和田家外雪道・分區 B「假設達人」木亭挑戰攤位',
    roleEn: 'Snow lane outside the Wada House · District B timber challenge stall',
    hintJa: '挑戦してみるかい',
    greetingJa: 'よく来たね。仮定の達人、挑戦してみるかい？',
    greetingZh: '來得好。假設達人，要不要挑戰看看？',
    greetingEn: 'Good to see you. Care to take the hypothetical-master challenge?',
    motion: 'bow',
    prop: 'folded',
    look: {
      coat: '#1E3554',
      trim: '#E8E4D8',
      trousers: '#2B3242',
      boots: '#23252A',
      skin: '#EBD0B4',
      hair: '#E6E3DC',
      hat: 'none',
      hatColor: '#E6E3DC',
      happiPattern: '#E8E4D8',
    },
    hostPropId: 'b-pavilion',
  },
  {
    id: 'c-photographer',
    zoneId: 'shrine_three_houses',
    space: 'zone',
    station: 4,
    silhouette: 'adult',
    height: 1.65,
    x: 7,
    z: 8.6,
    facing: 3,
    shadowRadius: 0.34,
    nameJa: 'カメラマンのおじさん',
    nameZh: '攝影師大叔',
    nameEn: 'Photographer Uncle',
    roleZh: '三小屋雪田前・拍照點木牌旁',
    roleEn: 'Three Houses snow field · beside the photo spot sign',
    hintJa: 'はい、チーズ',
    greetingJa: 'はい、こちらを向いて。雪がいい感じだよ。',
    greetingZh: '來，看這邊。雪景正漂亮呢。',
    greetingEn: 'Right, look this way. The snow looks perfect.',
    motion: 'nod',
    prop: 'camera',
    look: {
      coat: '#4A543B',
      trim: '#6B7355',
      trousers: '#333A2E',
      boots: '#2A2A2A',
      skin: '#F0D2B4',
      hair: '#3A3028',
      hat: 'beanie',
      hatColor: '#3B4235',
    },
  },
  {
    id: 'c-shrine-miko',
    zoneId: 'shrine_three_houses',
    space: 'zone',
    station: 5,
    silhouette: 'adult',
    height: 1.65,
    x: -8.4,
    z: 6.2,
    facing: Math.PI / 2,
    shadowRadius: 0.34,
    nameJa: '神社の巫女さん',
    nameZh: '神社巫女',
    nameEn: 'Shrine Maiden',
    roleZh: '白川八幡神社・繪馬牆前方',
    roleEn: 'Shirakawa Hachiman Shrine · in front of the ema wall',
    hintJa: '願いをかけて',
    greetingJa: '絵馬に願いを書いて、こちらにお掛けください。',
    greetingZh: '請在繪馬寫下心願，掛到這裡。',
    greetingEn: 'Write your wish on an ema and hang it here.',
    motion: 'bow',
    prop: 'ema',
    look: {
      coat: '#F4F2ED',
      trim: '#D8C7B0',
      trousers: '#A82828',
      boots: '#2A2422',
      skin: '#FAE2CE',
      hair: '#1E1A18',
      hat: 'none',
      hatColor: '#1E1A18',
      hakama: '#A82828',
      longHair: true,
    },
  },
  {
    id: 'd-bridge-friend',
    zoneId: 'deai_bridge',
    space: 'zone',
    station: 6,
    silhouette: 'chibi',
    height: 1.45,
    x: 1.1,
    z: 0,
    facing: -Math.PI / 2,
    shadowRadius: 0.28,
    nameJa: '橋のほとりの友だち',
    nameZh: '橋邊朋友',
    nameEn: 'Bridge Friend',
    roleZh: '相逢橋中央・木欄杆旁',
    roleEn: 'Deai Bridge centre · beside the timber railing',
    hintJa: 'あったかいよ',
    greetingJa: 'あったかいの、ふたつ持ってきたよ。一緒に飲もう。',
    greetingZh: '我帶了兩杯熱飲，一起喝吧。',
    greetingEn: 'I brought two warm drinks. Let us share them.',
    motion: 'tiltHead',
    prop: 'cups',
    look: {
      coat: '#C85A32',
      trim: '#E8DCC4',
      trousers: '#2F2A26',
      boots: '#4A3525',
      skin: '#FBE3D2',
      hair: '#5C3A28',
      hat: 'knit',
      hatColor: '#F4F1E8',
      scarf: '#E8DCC4',
    },
    hostPropId: 'd-bridge',
  },
];

export const SHIRAKAWA_NPC_BY_ID = new Map(SHIRAKAWA_NPCS.map((npc) => [npc.id, npc]));

/** 主線站點總數：第一站巴士站 → 第六站相逢橋。 */
export const SHIRAKAWA_NPC_STATION_COUNT = SHIRAKAWA_NPCS.filter((npc) => npc.station !== null).length;

/** 分區 B 的村長挑戰攤主。 */
export const SHIRAKAWA_CHIEF_NPC_ID = 'b-village-chief';

export function shirakawaNpc(id: string): ShirakawaNpc | undefined {
  return SHIRAKAWA_NPC_BY_ID.get(id);
}
