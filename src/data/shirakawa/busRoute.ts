/**
 * 白川鄉接駁巴士的路線、站牌與車內廣播文案（純資料）。
 *
 * 本單暫不串接語音（施工單 2/3、3/3 才接 `public/audio/shirakawa/`），
 * 轉場只播 3.4 秒的雪夜車內動畫，字幕沿用這裡的日文廣播稿。
 */
import type { ShirakawaZoneId } from './zones';

export interface ShirakawaBusStop {
  zoneId: ShirakawaZoneId;
  /** 站牌上的日文站名（語言學習內容，中英文介面都保留）。 */
  nameJa: string;
  nameZh: string;
  nameEn: string;
  /** 車內廣播稿；轉場字幕同步顯示。 */
  announcementJa: string;
  announcementZh: string;
  announcementEn: string;
  /** 月台／站牌在地圖上的位置。 */
  sign: { x: number; z: number };
}

export const SHIRAKAWA_BUS_STOPS: readonly ShirakawaBusStop[] = [
  {
    zoneId: 'bus_observatory',
    nameJa: '白川郷バスターミナル',
    nameZh: '白川鄉巴士總站',
    nameEn: 'Shirakawa-go Bus Terminal',
    announcementJa: '次は、白川郷バスターミナルです。城跡展望台への階段は、降りて右手にございます。',
    announcementZh: '下一站，白川鄉巴士總站。往城跡展望台的雪階，下車後在右手邊。',
    announcementEn: 'Next stop: Shirakawa-go Bus Terminal. The snow steps to the castle ruins observatory are on your right after you get off.',
    sign: { x: -2.95, z: 6.6 },
  },
  {
    zoneId: 'wada_village',
    nameJa: '和田家前',
    nameZh: '和田家前',
    nameEn: 'Wada House',
    announcementJa: '次は、和田家前です。国指定重要文化財の合掌造りで、いろりを囲む座敷をご覧いただけます。',
    announcementZh: '下一站，和田家前。國家指定重要文化財的合掌造，可以進屋參觀圍爐裏座敷。',
    announcementEn: 'Next stop: Wada House. This nationally designated gassho house opens its irori room to visitors.',
    sign: { x: 3.2, z: 10.5 },
  },
  {
    zoneId: 'shrine_three_houses',
    nameJa: '八幡神社前',
    nameZh: '八幡神社前',
    nameEn: 'Hachiman Shrine',
    announcementJa: '次は、八幡神社前です。白川八幡神社の鳥居と、忠兵衛の三小屋をご案内します。',
    announcementZh: '下一站，八幡神社前。帶您參觀白川八幡神社的鳥居與忠兵衛三小屋。',
    announcementEn: 'Next stop: Hachiman Shrine. Visit the Shirakawa Hachiman torii and the three houses of Chubei.',
    sign: { x: -3.2, z: -8 },
  },
  {
    zoneId: 'deai_bridge',
    nameJa: 'であい橋',
    nameZh: '相逢橋',
    nameEn: 'Deai Bridge',
    announcementJa: '次は、であい橋です。庄川に架かる木の吊り橋から、合掌集落の灯りをお楽しみください。',
    announcementZh: '下一站，相逢橋。從橫跨莊川的木造吊橋欣賞合掌聚落的燈火。',
    announcementEn: 'Next stop: Deai Bridge. Enjoy the village lights from the timber suspension bridge over the Shokawa river.',
    sign: { x: 4.4, z: 11 },
  },
];

export const SHIRAKAWA_BUS_STOP_BY_ZONE = new Map(
  SHIRAKAWA_BUS_STOPS.map((stop) => [stop.zoneId, stop]),
);

export function shirakawaBusStop(zoneId: ShirakawaZoneId): ShirakawaBusStop {
  return SHIRAKAWA_BUS_STOP_BY_ZONE.get(zoneId) ?? SHIRAKAWA_BUS_STOPS[0];
}
