import type { OkinawaTourZoneId } from '../tourZones';

/**
 * 12 位非任務型「自由對話 NPC」的識別碼。
 * 這些角色不綁定八大關卡進度，只提供沖繩旅遊日常對話。
 */
export type OkinawaCasualNpcId =
  | 'airport-ground-staff'
  | 'arriving-tourist'
  | 'soba-stall-owner'
  | 'bingata-clerk'
  | 'konbini-clerk'
  | 'pokago-grandma'
  | 'tsuboya-potter'
  | 'shuri-grandma'
  | 'minshuku-helper'
  | 'senaga-cafe-clerk'
  | 'sunset-photographer'
  | 'taketomi-guide';

/** `grandma` 走專屬 3D 外觀與《ポカポカGO》彩蛋，其餘使用一般島民模型。 */
export type OkinawaCasualNpcKind = 'villager' | 'grandma';

export interface OkinawaCasualChatLine {
  /** 日文原文；關鍵詞以「漢字(かな)」標註假名。 */
  jp: string;
  /** 全句平假名讀音，供朗讀與無障礙使用。 */
  kana: string;
  zh: string;
  en: string;
  /** 可展開的旅遊小知識／句型筆記。 */
  noteZh: string;
  noteEn: string;
}

export interface OkinawaCasualNpc {
  id: OkinawaCasualNpcId;
  zoneId: OkinawaTourZoneId;
  nameJa: string;
  nameZh: string;
  nameEn: string;
  roleZh: string;
  roleEn: string;
  /** 場景座標（x, z）；慢步老奶奶這欄是巡邏步道的參考點。 */
  position: [number, number];
  /** 雙腳要離地面多高（公尺）；站在高起的木地板／平台上時等於板面高度。 */
  standY?: number;
  /** 站定時的面向（local +z 為 0）。 */
  facing: number;
  /** 對話觸發半徑（公尺）；未設定時用 `OKINAWA_CASUAL_NEAR_RADIUS`。 */
  nearRadius?: number;
  accent: string;
  kind: OkinawaCasualNpcKind;
  /** 每人固定 5 句，依「換個話題」輪替。 */
  lines: OkinawaCasualChatLine[];
}
