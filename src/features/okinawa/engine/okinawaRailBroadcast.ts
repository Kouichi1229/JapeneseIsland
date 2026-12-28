/**
 * ゆいレール 車內廣播對應表（純資料＋純函式）。
 *
 * 四個目的地各自對應一段由 AivisSpeech 預先合成的真實站員 MP3（檔案由開發者放入
 * `public/audio/okinawa/`）；本專案**不使用**瀏覽器 `speechSynthesis` 機械合成音。
 * 同時提供 LED 跑馬燈與中日雙語廣播台詞，讓列車、字幕與音檔共用同一份資料。
 * 禁止引入 three／React／瀏覽器 API。
 */
import {
  MAKISHI_STATION,
  NAHA_AIRPORT_STATION,
  SHURI_STATION,
  type OkinawaRailStation,
  type OkinawaRailStationId,
} from '../../../data/okinawa/railStations';

/** 三個車站目的地＋瀬長島接駁路線。 */
export type OkinawaRailBroadcastId = OkinawaRailStationId | 'senagajima';

export interface OkinawaRailBroadcast {
  id: OkinawaRailBroadcastId;
  /** 相對 `public/` 的 AivisSpeech MP3 路徑。 */
  audioSrc: string;
  /** 車門上方 LED 跑馬燈（日文＋英文）。 */
  ledJa: string;
  ledEn: string;
  /** 車內廣播台詞（日文原文＋繁體中文／英文翻譯）。 */
  lineJa: string;
  lineZh: string;
  lineEn: string;
}

export const OKINAWA_RAIL_AUDIO_PATHS: Record<OkinawaRailBroadcastId, string> = {
  naha_airport: 'audio/okinawa/yui-rail-naha-airport.mp3',
  makishi: 'audio/okinawa/yui-rail-makishi.mp3',
  shuri: 'audio/okinawa/yui-rail-shuri.mp3',
  senagajima: 'audio/okinawa/yui-rail-senagajima.mp3',
};

/**
 * 各段站員廣播 MP3 的實測長度（秒）。
 *
 * 這是乘車動畫的長度來源：廣播講完才進站停穩（見 `okinawaRailTimeline.ts`）。
 * 由 `npm run audio:measure-broadcast` 量測；`okinawaBroadcastTiming.test.ts`
 * 會重新解析 `public/` 的音檔比對，換了音檔卻沒更新這張表就會失敗。
 */
export const OKINAWA_RAIL_BROADCAST_AUDIO_SECONDS: Record<OkinawaRailBroadcastId, number> = {
  naha_airport: 15.96,
  makishi: 12.64,
  shuri: 11.78,
  senagajima: 13.82,
};

function fromStation(station: OkinawaRailStation): OkinawaRailBroadcast {
  return {
    id: station.id,
    audioSrc: OKINAWA_RAIL_AUDIO_PATHS[station.id],
    ledJa: `次 は ${station.nameJa.replace('駅', '')} / Next: ${station.nameEn}`,
    ledEn: `Next: ${station.nameEn}`,
    lineJa: station.announcementJa,
    lineZh: station.announcementZh,
    lineEn: station.announcementEn,
  };
}

/** 瀬長島接駁路線廣播（AivisSpeech 音檔由開發者後續放入 `public/`）。 */
export const SENAGAJIMA_RAIL_BROADCAST: OkinawaRailBroadcast = {
  id: 'senagajima',
  audioSrc: OKINAWA_RAIL_AUDIO_PATHS.senagajima,
  ledJa: 'まもなく 瀬長島 / Next: Senagajima',
  ledEn: 'Next: Senagajima',
  lineJa: 'まもなく、瀬長島、ウミカジテラスです。海風の白い階段をお楽しみください。',
  lineZh: '即將抵達瀬長島海景露台，請慢慢享受海風與白色階梯。',
  lineEn: 'We are arriving at Senagajima Umikaji Terrace. Please enjoy the sea breeze and the white stairs.',
};

export const OKINAWA_RAIL_BROADCASTS: Record<OkinawaRailBroadcastId, OkinawaRailBroadcast> = {
  naha_airport: fromStation(NAHA_AIRPORT_STATION),
  makishi: fromStation(MAKISHI_STATION),
  shuri: fromStation(SHURI_STATION),
  senagajima: SENAGAJIMA_RAIL_BROADCAST,
};

export const OKINAWA_RAIL_BROADCAST_IDS: OkinawaRailBroadcastId[] = [
  'naha_airport',
  'makishi',
  'shuri',
  'senagajima',
];

export function isOkinawaRailBroadcastId(value: string): value is OkinawaRailBroadcastId {
  return (OKINAWA_RAIL_BROADCAST_IDS as string[]).includes(value);
}

export function okinawaRailBroadcast(id: OkinawaRailBroadcastId): OkinawaRailBroadcast {
  return OKINAWA_RAIL_BROADCASTS[id];
}
