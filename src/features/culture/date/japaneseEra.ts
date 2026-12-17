import { CULTURE_TIME_ZONE, REIWA_START_DATE_ISO } from "../constants";

const KANJI_DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** 1–99 轉漢數字（令和年號標示用）。 */
export function toKanji(n: number): string {
  if (!Number.isInteger(n) || n <= 0 || n >= 100) throw new RangeError("Unsupported number");
  if (n < 10) return KANJI_DIGITS[n];
  if (n === 10) return "十";
  if (n < 20) return `十${KANJI_DIGITS[n % 10]}`;
  return `${KANJI_DIGITS[Math.floor(n / 10)]}十${n % 10 ? KANJI_DIGITS[n % 10] : ""}`;
}

/** 以 Asia/Tokyo 取得年月日；使用 formatToParts，不依賴 locale 輸出順序。 */
export function getTokyoDateParts(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CULTURE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value;
  return { year: Number(get("year")), month: Number(get("month")), day: Number(get("day")) };
}

/**
 * 西元轉令和日期標籤（例：令和八年十二月十七日）。
 * 2019-04-30（含）以前丟出 RangeError，不得硬轉令和。
 */
export function toReiwaLabel(date: Date): string {
  const { year, month, day } = getTokyoDateParts(date);
  const [startYear, startMonth, startDay] = REIWA_START_DATE_ISO.split("-").map(Number);
  const valid = year > startYear
    || (year === startYear && (month > startMonth || (month === startMonth && day >= startDay)));
  if (!valid) throw new RangeError("Date is before Reiwa era.");
  const reiwaYear = year - 2018;
  const yearText = reiwaYear === 1 ? "元年" : `${toKanji(reiwaYear)}年`;
  return `令和${yearText}${toKanji(month)}月${toKanji(day)}日`;
}

export function isReiwaDate(date: Date): boolean {
  try {
    toReiwaLabel(date);
    return true;
  } catch {
    return false;
  }
}
