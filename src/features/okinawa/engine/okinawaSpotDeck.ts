/**
 * 沖繩景點說明卡片的唯讀文字（純資料組裝）。
 *
 * 每張卡片同時提供日文標題、繁體中文與英文介紹；英文模式只渲染
 * `titleEn`／`bodyEn`，中文模式的 `titleZh`／`bodyZh` 不得夾帶英文段落
 * （守門測試會檢查 A–Z／a–z 字母）。本檔禁止引入 three／React／瀏覽器 API。
 */
import { SHURI_CASTLE_PLAQUES } from '../../../data/okinawa/shuriCastle';

export interface OkinawaSpotCard {
  id: string;
  titleJa: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
}

export const OKINAWA_SPOT_CARDS: readonly OkinawaSpotCard[] = SHURI_CASTLE_PLAQUES.map((plaque) => ({
  id: plaque.id,
  titleJa: plaque.titleJa,
  titleZh: plaque.titleZh,
  titleEn: plaque.titleEn,
  bodyZh: plaque.bodyZh,
  bodyEn: plaque.bodyEn,
}));

export const OKINAWA_SPOT_CARD_BY_ID = new Map(OKINAWA_SPOT_CARDS.map((card) => [card.id, card]));

export function okinawaSpotCardFor(id: string | null): OkinawaSpotCard | null {
  if (!id) return null;
  return OKINAWA_SPOT_CARD_BY_ID.get(id) ?? null;
}

const LATIN_LETTER_PATTERN = /[A-Za-z]/;

/** 是否夾帶英文段落（純中文＋日文假名／漢字為合法內容）。 */
export function containsEnglishText(text: string): boolean {
  return LATIN_LETTER_PATTERN.test(text);
}
