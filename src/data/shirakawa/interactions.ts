/**
 * 白川鄉四大分區的可互動熱點（純資料）。
 *
 * 熱點座標刻意貼近 3D 道具，但必須落在雪道或平台的可站立空地，
 * 讓玩家點擊站牌、候車亭、大門與點燈開關時不會誤觸建築內部。
 */
import type { ShirakawaZoneId } from './zones';

export type ShirakawaInteractionKind = 'bus' | 'climb' | 'door' | 'illumination' | 'photo';

export interface ShirakawaInteraction {
  id: string;
  zoneId: ShirakawaZoneId;
  kind: ShirakawaInteractionKind;
  x: number;
  z: number;
  /** 感應半徑（公尺）。 */
  radius: number;
  labelJa: string;
  labelZh: string;
  labelEn: string;
}

export const SHIRAKAWA_INTERACTIONS: readonly ShirakawaInteraction[] = [
  {
    id: 'a-bus-sign',
    zoneId: 'bus_observatory',
    kind: 'bus',
    x: -2.95,
    z: 7.6,
    radius: 2.6,
    labelJa: '白川郷バスターミナル',
    labelZh: '搭乘白川鄉接駁巴士',
    labelEn: 'Board the Shirakawa-go shuttle bus',
  },
  {
    id: 'a-climb',
    zoneId: 'bus_observatory',
    kind: 'climb',
    // 熱點壓在展望台正面的階梯腳，玩家從巴士站往前走就會看到階梯與金色光圈。
    x: 0,
    z: -6.4,
    radius: 2.4,
    labelJa: '展望台へ上がる',
    labelZh: '沿木棧雪階走上城跡展望台',
    labelEn: 'Climb the snow steps to the observatory',
  },
  {
    id: 'a-binoculars',
    zoneId: 'bus_observatory',
    kind: 'photo',
    x: 0,
    z: -16.2,
    radius: 1.8,
    labelJa: '望遠鏡を覗く',
    labelZh: '投幣雙筒望遠鏡俯瞰山谷',
    labelEn: 'Look through the coin binoculars',
  },
  {
    id: 'b-bus-sign',
    zoneId: 'wada_village',
    kind: 'bus',
    x: 3.2,
    z: 11.4,
    radius: 2.6,
    labelJa: '白川郷バス停',
    labelZh: '搭乘白川鄉接駁巴士',
    labelEn: 'Board the Shirakawa-go shuttle bus',
  },
  {
    id: 'b-wada-door',
    zoneId: 'wada_village',
    kind: 'door',
    x: -3.3,
    z: -4,
    radius: 2.2,
    labelJa: '和田家に入る',
    labelZh: '進入和田家圍爐裏座敷',
    labelEn: 'Step inside the Wada House irori room',
  },
  {
    id: 'b-pavilion',
    zoneId: 'wada_village',
    kind: 'photo',
    x: -6.5,
    z: -8.8,
    radius: 2.0,
    labelJa: '村長の小屋',
    labelZh: '木造小亭（村長挑戰攤位預定地）',
    labelEn: 'Timber pavilion (village chief challenge spot)',
  },
  {
    id: 'c-bus-sign',
    zoneId: 'shrine_three_houses',
    kind: 'bus',
    x: 3.4,
    z: 11.4,
    radius: 2.6,
    labelJa: '白川郷バス停',
    labelZh: '搭乘白川鄉接駁巴士',
    labelEn: 'Board the Shirakawa-go shuttle bus',
  },
  {
    id: 'c-photo-spot',
    zoneId: 'shrine_three_houses',
    kind: 'photo',
    x: 5.4,
    z: 8,
    radius: 2.2,
    labelJa: '撮影スポット',
    labelZh: '三小屋拍照點',
    labelEn: 'Three Houses photo spot',
  },
  {
    id: 'c-ema-wall',
    zoneId: 'shrine_three_houses',
    kind: 'photo',
    x: -8.4,
    z: 6.6,
    radius: 2.0,
    labelJa: '絵馬を掛ける',
    labelZh: '在繪馬牆掛上五角木繪馬',
    labelEn: 'Hang a pentagon ema plaque',
  },
  {
    id: 'd-bus-sign',
    zoneId: 'deai_bridge',
    kind: 'bus',
    x: 4.4,
    z: 11.8,
    radius: 2.6,
    labelJa: '白川郷バス停',
    labelZh: '搭乘白川鄉接駁巴士',
    labelEn: 'Board the Shirakawa-go shuttle bus',
  },
  {
    id: 'd-illumination',
    zoneId: 'deai_bridge',
    kind: 'illumination',
    x: 2.4,
    z: 6.2,
    radius: 2.0,
    labelJa: 'ライトアップ',
    labelZh: '全村點燈',
    labelEn: 'Light up the whole village',
  },
];

export function shirakawaInteractionsForZone(zoneId: ShirakawaZoneId): ShirakawaInteraction[] {
  return SHIRAKAWA_INTERACTIONS.filter((interaction) => interaction.zoneId === zoneId);
}
