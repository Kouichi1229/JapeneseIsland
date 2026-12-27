/**
 * 路人／隨機觀光客的「靠近自動問候」感應與多語系字串（純計算）。
 *
 * 玩家水平距離 ≤ 3.8m 時頭頂自動浮現日文＋當地語言的小氣泡；
 * 走遠到 > 4.5m 才淡出，中間 0.7m 是防止站在邊界反覆閃爍的滯留帶。
 * 進入正式對話視窗時 (`talking`) 一律隱藏，避免和對話面板搶畫面。
 * 本檔禁止引入 three／React／瀏覽器 API。
 */
import type { ActiveLocale } from '../../../i18n/types';
import { OKINAWA_CASUAL_NPCS } from '../../../data/okinawa/travelCasualChats';
import { SENAGA_PLAZA_TOURISTS } from '../../../data/okinawa/senagaPlaza';
import {
  OKINAWA_CASUAL_GREETINGS,
  OKINAWA_PLAZA_BUSKER_GREETING_ID,
  OKINAWA_PLAZA_GREETINGS,
  type OkinawaPasserbyGreeting,
} from '../../../data/okinawa/passerbyGreetings';

/** 進入問候氣泡的感應半徑。 */
export const OKINAWA_GREETING_NEAR_RADIUS = 3.8;
/** 淡出問候氣泡的距離；與感應半徑之間是滯留帶。 */
export const OKINAWA_GREETING_FAR_RADIUS = 4.5;

export interface OkinawaGreetingBubble {
  /** 氣泡主人，供 3D 元件比對是否換人。 */
  id: string;
  /** 日文原文。 */
  ja: string;
  /** 依當前語系挑選的繁中或英文。 */
  text: string;
}

/** 所有會出現靠近問候的路人 ID：12 位自由對話 NPC＋3 位廣場遊客＋街頭藝人。 */
export const OKINAWA_PASSERBY_GREETING_IDS: readonly string[] = [
  ...OKINAWA_CASUAL_NPCS.map((npc) => npc.id),
  ...SENAGA_PLAZA_TOURISTS.map((tourist) => tourist.id),
  OKINAWA_PLAZA_BUSKER_GREETING_ID,
];

export function passerbyGreetingById(id: string): OkinawaPasserbyGreeting | undefined {
  return OKINAWA_CASUAL_GREETINGS[id as keyof typeof OKINAWA_CASUAL_GREETINGS]
    ?? OKINAWA_PLAZA_GREETINGS[id];
}

/** 尚未補上問候台詞的路人；空陣列代表全員都有。 */
export function missingOkinawaGreetings(): string[] {
  return OKINAWA_PASSERBY_GREETING_IDS.filter((id) => !passerbyGreetingById(id));
}

/** 依語系挑出問候文字：中文模式給繁中，英文模式給英文。 */
export function okinawaGreetingLine(
  greeting: OkinawaPasserbyGreeting,
  locale: ActiveLocale,
): { ja: string; text: string } {
  return { ja: greeting.ja, text: locale === 'en' ? greeting.en : greeting.zh };
}

/** 感應狀態機：進 3.8m 亮起、超過 4.5m 熄滅，滯留帶維持原狀態。 */
export function nextOkinawaGreetingVisible(visible: boolean, distance: number): boolean {
  if (distance <= OKINAWA_GREETING_NEAR_RADIUS) return true;
  if (distance > OKINAWA_GREETING_FAR_RADIUS) return false;
  return visible;
}

/** 這一幀應該顯示的問候氣泡；不顯示時回傳 null。 */
export function resolveOkinawaGreeting({
  id,
  visible,
  locale,
  talking = false,
}: {
  id: string;
  visible: boolean;
  locale: ActiveLocale;
  talking?: boolean;
}): OkinawaGreetingBubble | null {
  if (!visible || talking) return null;
  const greeting = passerbyGreetingById(id);
  if (!greeting) return null;
  const line = okinawaGreetingLine(greeting, locale);
  return { id, ja: line.ja, text: line.text };
}
