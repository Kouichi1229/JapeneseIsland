import { EMA_MOTIF_IDS } from "@/data/culture/emaWishes";
import { isOmikujiFortuneId } from "@/data/culture/omikuji";
import type { EmaMotif, EmaWish, OmikujiTie } from "./types";

/**
 * 神社島紀念品（御守、繪馬）的純資料正規化。
 *
 * 這些收藏與既有 `jli-progress` 共用同一個存檔，舊存檔缺欄位時回退空陣列，
 * 壞資料逐筆剔除而不整包丟棄；本檔不得匯入 React 或瀏覽器 API。
 */

export const EMA_WISH_MAX_LENGTH = 80;
export const EMA_WISH_LIMIT = 24;
export const OMIKUJI_TIE_LIMIT = 24;
export const OMAMORI_LIMIT = 32;

const EMA_MOTIF_SET = new Set<string>(EMA_MOTIF_IDS);

export function isEmaMotif(value: unknown): value is EmaMotif {
  return typeof value === "string" && EMA_MOTIF_SET.has(value);
}

/** 正規化單筆繪馬願望；空白、過長、未知圖案或壞日期一律視為無效。 */
export function normalizeEmaWish(value: unknown): EmaWish | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<EmaWish>;
  if (typeof record.id !== "string" || !record.id.trim()) return null;
  if (!isEmaMotif(record.motif)) return null;
  if (typeof record.text !== "string") return null;
  const text = record.text.replace(/\s+/g, " ").trim();
  const length = Array.from(text).length;
  if (length === 0 || length > EMA_WISH_MAX_LENGTH) return null;
  if (typeof record.createdAtISO !== "string" || Number.isNaN(Date.parse(record.createdAtISO))) return null;
  return {
    id: record.id.trim().slice(0, 64),
    motif: record.motif,
    text,
    createdAtISO: record.createdAtISO,
  };
}

/** 去重、剔除無效資料並限制數量（預設 24 塊）。 */
export function sanitizeEmaWishes(value: unknown, limit = EMA_WISH_LIMIT): EmaWish[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const wishes: EmaWish[] = [];
  for (const entry of value) {
    const wish = normalizeEmaWish(entry);
    if (!wish || seen.has(wish.id)) continue;
    seen.add(wish.id);
    wishes.push(wish);
    if (wishes.length >= limit) break;
  }
  return wishes;
}

/** 只保留白名單內的御守 ID，去重並限制數量。 */
export function sanitizeOmamoriIds(
  value: unknown,
  validIds: readonly string[],
  limit = OMAMORI_LIMIT,
): string[] {
  if (!Array.isArray(value)) return [];
  const valid = new Set(validIds);
  const ids: string[] = [];
  for (const entry of value) {
    if (typeof entry !== "string" || !valid.has(entry) || ids.includes(entry)) continue;
    ids.push(entry);
    if (ids.length >= limit) break;
  }
  return ids;
}

/** 正規化單筆綁籤紀錄；未知運勢或壞日期一律視為無效。 */
export function normalizeOmikujiTie(value: unknown): OmikujiTie | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<OmikujiTie>;
  if (typeof record.id !== "string" || !record.id.trim()) return null;
  if (!isOmikujiFortuneId(record.fortune)) return null;
  if (typeof record.createdAtISO !== "string" || Number.isNaN(Date.parse(record.createdAtISO))) return null;
  return {
    id: record.id.trim().slice(0, 64),
    fortune: record.fortune,
    createdAtISO: record.createdAtISO,
  };
}

/** 去重、剔除無效綁籤並限制數量（預設 24 張）。 */
export function sanitizeOmikujiTies(value: unknown, limit = OMIKUJI_TIE_LIMIT): OmikujiTie[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const ties: OmikujiTie[] = [];
  for (const entry of value) {
    const tie = normalizeOmikujiTie(entry);
    if (!tie || seen.has(tie.id)) continue;
    seen.add(tie.id);
    ties.push(tie);
    if (ties.length >= limit) break;
  }
  return ties;
}

/** 只接受 YYYY-MM-DD 格式的每日免費抽籤日期。 */
export function sanitizeOmikujiDate(value: unknown): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

/** 由 UI 產生繪馬前的統一入口，確保寫入的資料一定通過正規化。 */
export function createEmaWish(input: { id: string; motif: EmaMotif; text: string; createdAtISO: string }): EmaWish | null {
  return normalizeEmaWish(input);
}
